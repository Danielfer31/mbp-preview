import type { Env } from "../types";
import { cancelarReserva, reprogramarReserva } from "../core/reservas";
import { ConflictoError, ReservaError } from "../types";

interface AccessIdentity {
  email: string;
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface JwtClaims {
  iss?: string;
  aud?: string | string[];
  email?: string;
  exp?: number;
  nbf?: number;
}

interface AccessJwk extends JsonWebKey {
  kid?: string;
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function decodeJson<T>(value: string): T | undefined {
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlDecode(value))) as T;
  } catch {
    return undefined;
  }
}

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function issuerFor(env: Env): string {
  return `https://${env.ACCESS_TEAM_DOMAIN.replace(/\/$/, "")}/`;
}

function audienceMatches(aud: string | string[] | undefined, expected: string): boolean {
  return Array.isArray(aud) ? aud.includes(expected) : aud === expected;
}

async function verifyAccessJwt(assertion: string, env: Env): Promise<AccessIdentity | undefined> {
  const parts = assertion.split(".");
  if (parts.length !== 3) return undefined;
  const header = decodeJson<JwtHeader>(parts[0]);
  const claims = decodeJson<JwtClaims>(parts[1]);
  if (!header || !claims || header.alg !== "RS256" || !header.kid || !claims.email) return undefined;
  if (claims.iss !== issuerFor(env) || !audienceMatches(claims.aud, env.ACCESS_AUDIENCE)) return undefined;
  const now = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== "number" || claims.exp <= now) return undefined;
  if (typeof claims.nbf === "number" && claims.nbf > now) return undefined;
  const allowlist = env.ADMIN_EMAIL_ALLOWLIST.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!allowlist.includes(claims.email.toLowerCase())) return undefined;

  let keyData: { keys?: AccessJwk[] };
  try {
    const response = await fetch(`${issuerFor(env)}cdn-cgi/access/certs`);
    if (!response.ok) return undefined;
    keyData = (await response.json()) as { keys?: AccessJwk[] };
  } catch {
    return undefined;
  }
  const jwk = keyData.keys?.find((candidate) => candidate.kid === header.kid);
  if (!jwk) return undefined;

  try {
    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      base64UrlDecode(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
    );
    return valid ? { email: claims.email } : undefined;
  } catch {
    return undefined;
  }
}

async function cancelReservation(request: Request, env: Env, id: string): Promise<Response> {
  try {
    const reservation = await cancelarReserva(env, id);
    return json({ ok: true, estado: reservation.estado }, 200);
  } catch (error) {
    if (error instanceof ReservaError && error.code === "CALENDAR_UNAVAILABLE") {
      return json({ error: error.code }, 503);
    }
    if (error instanceof ReservaError && error.code === "RESERVATION_NOT_CANCELLABLE") {
      return json({ error: error.code }, 409);
    }
    if (error instanceof Error && error.message === "RESERVATION_NOT_FOUND") {
      return json({ error: "NOT_FOUND" }, 404);
    }
    throw error;
  }
}

async function reprogramReservation(request: Request, env: Env, id: string): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "INVALID_JSON" }, 400);
  }
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    typeof (body as { inicio?: unknown }).inicio !== "string"
  ) {
    return json({ error: "START_REQUIRED" }, 400);
  }

  try {
    const reserva = await reprogramarReserva(env, id, (body as { inicio: string }).inicio);
    return json({ reserva }, 200);
  } catch (error) {
    if (error instanceof ConflictoError) return json({ error: "SLOT_UNAVAILABLE" }, 409);
    if (error instanceof ReservaError) {
      if (error.code === "CALENDAR_UNAVAILABLE") return json({ error: error.code }, 503);
      if (error.code === "RESERVATION_NOT_REPROGRAMMABLE") return json({ error: error.code }, 409);
    }
    if (error instanceof Error && error.message === "RESERVATION_NOT_FOUND") {
      return json({ error: "NOT_FOUND" }, 404);
    }
    if (error instanceof Error && error.message === "INVALID_RESERVATION_START") {
      return json({ error: "INVALID_START" }, 400);
    }
    throw error;
  }
}

export async function handleAdminRequest(request: Request, env: Env): Promise<Response> {
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!assertion || !(await verifyAccessJwt(assertion, env))) return json({ error: "UNAUTHORIZED" }, 401);

  const url = new URL(request.url);
  if (request.method === "GET" && url.pathname === "/admin/reservas/canceladas-por-sync") {
    const { results } = await env.APPTS_DB
      .prepare(
        `SELECT r.id, r.referencia, r.inicio, r.fin, r.estado,
                r.acudiente_nombre AS acudienteNombre,
                r.menor_nombre AS menorNombre,
                s.nombre AS servicio
         FROM reservas r
         JOIN servicios s ON s.id = r.servicio_id
         WHERE r.cancelada_por_sync = 1 AND r.purgar_en > ?
         ORDER BY r.inicio DESC`
      )
      .bind(new Date().toISOString())
      .all();
    return json({ reservas: results }, 200);
  }

  if (request.method === "GET" && url.pathname === "/admin/reservas") {
    const { results } = await env.APPTS_DB
      .prepare(
        `SELECT r.id, r.referencia, r.inicio, r.fin, r.estado,
                r.acudiente_nombre AS acudienteNombre,
                r.menor_nombre AS menorNombre,
                s.nombre AS servicio
         FROM reservas r
         JOIN servicios s ON s.id = r.servicio_id
         WHERE r.estado IN ('CONFIRMADA', 'PENDIENTE')
         ORDER BY r.inicio`
      )
      .all();
    return json({ reservas: results }, 200);
  }

  const cancelMatch = url.pathname.match(/^\/admin\/reservas\/([^/]+)\/cancelar$/);
  if (request.method === "POST" && cancelMatch) {
    return cancelReservation(request, env, cancelMatch[1]);
  }

  const reprogramMatch = url.pathname.match(/^\/admin\/reservas\/([^/]+)\/reprogramar$/);
  if (request.method === "POST" && reprogramMatch) {
    return reprogramReservation(request, env, reprogramMatch[1]);
  }

  return json({ error: "NOT_FOUND" }, 404);
}
