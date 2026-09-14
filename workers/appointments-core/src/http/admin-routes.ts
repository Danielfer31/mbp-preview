import type { Env } from "../types";
import * as calendar from "../calendar/client";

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
  const reservation = await env.APPTS_DB
    .prepare("SELECT id, estado, gcal_event_id FROM reservas WHERE id = ?")
    .bind(id)
    .first<{ id: string; estado: string; gcal_event_id: string | null }>();
  if (!reservation) return json({ error: "NOT_FOUND" }, 404);
  if (reservation.estado === "CANCELADA") return json({ ok: true, estado: "CANCELADA" }, 200);
  if (reservation.gcal_event_id) {
    try {
      await calendar.deleteEvent(env, env.GOOGLE_CALENDAR_ID, reservation.gcal_event_id);
    } catch {
      return json({ error: "CALENDAR_UNAVAILABLE" }, 503);
    }
  }
  await env.APPTS_DB
    .prepare("UPDATE reservas SET estado = 'CANCELADA' WHERE id = ? AND estado = 'CONFIRMADA'")
    .bind(id)
    .run();
  return json({ ok: true, estado: "CANCELADA" }, 200);
}

export async function handleAdminRequest(request: Request, env: Env): Promise<Response> {
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!assertion || !(await verifyAccessJwt(assertion, env))) return json({ error: "UNAUTHORIZED" }, 401);

  const url = new URL(request.url);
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

  return json({ error: "NOT_FOUND" }, 404);
}
