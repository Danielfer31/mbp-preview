import type { Env } from "../types";
import { calcularHmacContacto, protegerContacto } from "../core/contact";

export interface IncomingWhatsAppMessage {
  id: string;
  type: string;
  text?: string;
}

export interface OutboundMessage {
  to: string;
  text: string;
}

function phoneForContact(waId: string): string {
  return waId.startsWith("+") ? waId : `+${waId}`;
}

function reply(to: string, text: string): OutboundMessage[] {
  return [{ to, text }];
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function linkReservation(
  env: Env,
  waId: string,
  token: string
): Promise<OutboundMessage[]> {
  const tokenHash = await sha256(token);
  const reservationId = await env.APPTS_KV.get(`handoff:${tokenHash}`);
  if (!reservationId) return reply(waId, "El enlace de vinculación expiró. Solicita uno nuevo desde el sitio.");

  const expiration = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const protectedContact = await protegerContacto(
    phoneForContact(waId),
    env.CONTACT_HMAC_KEY,
    env.CONTACT_ENCRYPTION_KEY,
    expiration
  );
  const result = await env.APPTS_DB
    .prepare(
      `UPDATE reservas
       SET contacto_hmac = ?, contacto_cifrado = ?, contacto_expira_en = ?
       WHERE id = ? AND estado = 'CONFIRMADA'`
    )
    .bind(
      protectedContact.hmac,
      protectedContact.ciphertext,
      protectedContact.expiraEn,
      reservationId
    )
    .run();
  await env.APPTS_KV.delete(`handoff:${tokenHash}`);
  if (!result.success || result.meta.changes !== 1) {
    return reply(waId, "No pudimos vincular esa reserva. Solicita ayuda administrativa.");
  }
  return reply(waId, "Reserva vinculada. Puedes escribir MIS_CITAS, CANCELAR o REPROGRAMAR.");
}

export async function procesarMensaje(
  env: Env,
  waId: string,
  message: IncomingWhatsAppMessage
): Promise<OutboundMessage[]> {
  if (message.type !== "text" || !message.text) {
    return reply(waId, "Este canal solo gestiona agenda. Una persona te ayudará con cualquier consulta clínica.");
  }

  const text = message.text.trim();
  const upper = text.toUpperCase();
  if (upper.startsWith("VINCULAR:")) {
    const token = text.slice("VINCULAR:".length).trim();
    return token ? linkReservation(env, waId, token) : reply(waId, "El enlace de vinculación no es válido.");
  }
  if (upper === "AGENDAR") {
    return reply(waId, "Para agendar, elige el servicio y horario en el sitio oficial.");
  }
  if (upper === "MIS_CITAS") {
    const hmac = await calcularHmacContacto(phoneForContact(waId), env.CONTACT_HMAC_KEY);
    const { results } = await env.APPTS_DB
      .prepare(
        `SELECT referencia, inicio FROM reservas
         WHERE contacto_hmac = ? AND estado = 'CONFIRMADA'
         ORDER BY inicio`
      )
      .bind(hmac)
      .all<{ referencia: string; inicio: string }>();
    if (results.length === 0) return reply(waId, "No encontramos citas activas vinculadas a este número.");
    return reply(
      waId,
      `Tus citas activas: ${results.map((row) => `${row.referencia} (${row.inicio})`).join(", ")}.`
    );
  }
  if (upper === "REPROGRAMAR") {
    return reply(waId, "Para reprogramar, responde con la referencia de tu cita y espera confirmación administrativa.");
  }
  if (upper.startsWith("CANCELAR")) {
    const reference = text.slice("CANCELAR".length).trim().toUpperCase();
    const hmac = await calcularHmacContacto(phoneForContact(waId), env.CONTACT_HMAC_KEY);
    const reservation = await env.APPTS_DB
      .prepare(
        `SELECT id FROM reservas
         WHERE referencia = ? AND contacto_hmac = ? AND estado = 'CONFIRMADA'`
      )
      .bind(reference, hmac)
      .first<{ id: string }>();
    if (!reservation) return reply(waId, "No encontramos esa cita activa vinculada a este número.");
    return reply(waId, `Recibimos la solicitud para cancelar ${reference}. Responde CONFIRMAR para continuar.`);
  }

  return reply(waId, "No puedo procesar información clínica por este canal. Una persona te ayudará.");
}
