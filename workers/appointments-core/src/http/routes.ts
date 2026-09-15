import type { CrearReservaInput, Env } from "../types";
import { ConflictoError, ReservaError } from "../types";
import { disponibilidad } from "../core/appointments-core";
import { crearReserva } from "../core/reservas";
import { webhook } from "../whatsapp/webhook";
import { handleAdminRequest } from "./admin-routes";

const OFFICIAL_SITE_ORIGIN = "https://doctora-maria-bernarda.pages.dev";
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_SECONDS = 60;
const HANDOFF_SECONDS = 15 * 60;

interface JsonRecord {
  [key: string]: unknown;
}

function corsHeaders(origin: string | null): HeadersInit {
  if (origin !== OFFICIAL_SITE_ORIGIN) return {};
  return {
    "Access-Control-Allow-Origin": OFFICIAL_SITE_ORIGIN,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(
  data: JsonRecord,
  status: number,
  origin: string | null = null
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}

function isOfficialOrigin(request: Request): boolean {
  return request.headers.get("Origin") === OFFICIAL_SITE_ORIGIN;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function enforceRateLimit(request: Request, env: Env): Promise<boolean> {
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const key = `rate:web:${await sha256(ip)}`;
  if (await env.APPTS_KV.get(key)) return false;
  await env.APPTS_KV.put(key, "1", { expirationTtl: RATE_LIMIT_SECONDS });
  return true;
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseReservationInput(value: unknown):
  | {
      ok: true;
      input: Pick<CrearReservaInput, "servicioId" | "inicio" | "acudienteNombre" | "menorNombre">;
    }
  | { ok: false } {
  if (!isRecord(value)) return { ok: false };
  const allowed = new Set([
    "servicioId",
    "inicio",
    "acudienteNombre",
    "menorNombre",
    "consentimiento",
  ]);
  if (Object.keys(value).some((key) => !allowed.has(key))) return { ok: false };

  const { servicioId, inicio, acudienteNombre, menorNombre, consentimiento } = value;
  if (
    typeof servicioId !== "number" ||
    !Number.isInteger(servicioId) ||
    servicioId <= 0 ||
    typeof inicio !== "string" ||
    !Number.isFinite(Date.parse(inicio)) ||
    typeof acudienteNombre !== "string" ||
    acudienteNombre.trim().length === 0 ||
    acudienteNombre.length > 120 ||
    typeof menorNombre !== "string" ||
    menorNombre.trim().length === 0 ||
    menorNombre.length > 120 ||
    consentimiento !== true
  ) {
    return { ok: false };
  }

  return {
    ok: true,
    input: {
      servicioId,
      inicio: new Date(inicio).toISOString(),
      acudienteNombre: acudienteNombre.trim(),
      menorNombre: menorNombre.trim(),
    },
  };
}

async function readJson(request: Request): Promise<unknown> {
  const contentType = request.headers.get("Content-Type")?.split(";", 1)[0].trim();
  if (contentType !== "application/json") throw new Error("UNSUPPORTED_MEDIA_TYPE");
  const declaredLength = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new Error("BODY_TOO_LARGE");
  }
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
    throw new Error("BODY_TOO_LARGE");
  }
  return JSON.parse(body) as unknown;
}

async function getServices(env: Env, origin: string | null): Promise<Response> {
  const { results } = await env.APPTS_DB
    .prepare("SELECT id, nombre, duracion_min AS duracionMin FROM servicios WHERE activo = 1 ORDER BY id")
    .all<{ id: number; nombre: string; duracionMin: number }>();
  return json({ servicios: results }, 200, origin);
}

async function getAvailability(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const servicioId = Number(url.searchParams.get("servicioId"));
  const desde = url.searchParams.get("desde");
  const hasta = url.searchParams.get("hasta");
  if (!Number.isInteger(servicioId) || !desde || !hasta) {
    return json({ error: "INVALID_QUERY" }, 400, request.headers.get("Origin"));
  }
  const slots = await disponibilidad(env, servicioId, 1, { desde, hasta });
  return json({ slots }, 200, request.headers.get("Origin"));
}

async function createWebReservation(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (!(await enforceRateLimit(request, env))) return json({ error: "RATE_LIMITED" }, 429, origin);

  let parsed: unknown;
  try {
    parsed = await readJson(request);
  } catch (error) {
    const code = error instanceof Error ? error.message : "INVALID_BODY";
    const status = code === "BODY_TOO_LARGE" ? 413 : code === "UNSUPPORTED_MEDIA_TYPE" ? 415 : 400;
    return json({ error: code === "BODY_TOO_LARGE" || code === "UNSUPPORTED_MEDIA_TYPE" ? code : "INVALID_JSON" }, status, origin);
  }

  const input = parseReservationInput(parsed);
  if (!input.ok) return json({ error: "CONSENT_AND_ADMIN_DATA_REQUIRED" }, 400, origin);

  const service = await env.APPTS_DB
    .prepare("SELECT duracion_min FROM servicios WHERE id = ? AND activo = 1")
    .bind(input.input.servicioId)
    .first<{ duracion_min: number }>();
  if (!service) return json({ error: "SERVICE_NOT_FOUND" }, 400, origin);

  const end = new Date(
    Date.parse(input.input.inicio) + service.duracion_min * 60 * 1000
  ).toISOString();

  try {
    const reserva = await crearReserva(
      env,
      { ...input.input, fin: end, profesionalId: 1 },
      "web"
    );
    const token = crypto.randomUUID();
    const tokenHash = await sha256(token);
    await env.APPTS_KV.put(`handoff:${tokenHash}`, reserva.id, {
      expirationTtl: HANDOFF_SECONDS,
    });
    const whatsappHandoffUrl = `https://wa.me/?text=${encodeURIComponent(`VINCULAR:${token}`)}`;
    return json({ reserva, whatsappHandoffUrl }, 201, origin);
  } catch (error) {
    if (error instanceof ConflictoError) return json({ error: "SLOT_UNAVAILABLE" }, 409, origin);
    if (error instanceof ReservaError && error.code === "SLOT_UNAVAILABLE") {
      return json({ error: "SLOT_UNAVAILABLE" }, 409, origin);
    }
    if (error instanceof ReservaError && error.code === "CALENDAR_UNAVAILABLE") {
      return json({ error: "CALENDAR_UNAVAILABLE" }, 503, origin);
    }
    throw error;
  }
}

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  const url = new URL(request.url);
  if (url.pathname === "/webhook/whatsapp") {
    if (request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token");
      const challenge = url.searchParams.get("hub.challenge");
      if (mode === "subscribe" && token === env.WHATSAPP_VERIFY_TOKEN && challenge) {
        return new Response(challenge, { status: 200 });
      }
      return new Response(null, { status: 403 });
    }
    return webhook(request, env);
  }
  if (url.pathname.startsWith("/admin/")) return handleAdminRequest(request, env);
  if (!isOfficialOrigin(request)) return new Response(null, { status: 403 });

  if (request.method === "GET" && url.pathname === "/servicios") {
    return getServices(env, origin);
  }
  if (request.method === "GET" && url.pathname === "/disponibilidad") {
    return getAvailability(request, env);
  }
  if (request.method === "POST" && url.pathname === "/reservas") {
    return createWebReservation(request, env);
  }
  return json({ error: "NOT_FOUND" }, 404, origin);
}
