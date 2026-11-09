import type { Env } from "../types";
import { descifrarContacto } from "../core/contact";
import { sendWhatsAppTemplate } from "../whatsapp/client";

interface ReminderRow {
  id: string;
  referencia: string;
  inicio: string;
  contacto_cifrado: string;
  servicio_nombre: string;
}

function formatDateTime(iso: string): { date: string; time: string } {
  const date = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date),
  };
}

export async function enviarRecordatorios(env: Env, now: Date): Promise<number> {
  const lower = new Date(now.getTime() + (24 * 60 - 15) * 60 * 1000).toISOString();
  const upper = new Date(now.getTime() + (24 * 60 + 15) * 60 * 1000).toISOString();
  const { results } = await env.APPTS_DB
    .prepare(
      `SELECT r.id, r.referencia, r.inicio, r.contacto_cifrado,
              s.nombre AS servicio_nombre
       FROM reservas r
       JOIN servicios s ON s.id = r.servicio_id
       WHERE r.estado = 'CONFIRMADA'
         AND r.inicio >= ? AND r.inicio <= ?
         AND r.contacto_cifrado IS NOT NULL
         AND r.recordatorio_enviado_en IS NULL`
    )
    .bind(lower, upper)
    .all<ReminderRow>();

  let sent = 0;
  for (const reservation of results) {
    const claimed = await env.APPTS_DB
      .prepare(
        `UPDATE reservas
         SET recordatorio_enviado_en = ?
         WHERE id = ? AND recordatorio_enviado_en IS NULL`
      )
      .bind(now.toISOString(), reservation.id)
      .run();
    if (claimed.meta.changes !== 1) continue;

    const phone = await descifrarContacto(
      reservation.contacto_cifrado,
      env.CONTACT_ENCRYPTION_KEY
    );
    const formatted = formatDateTime(reservation.inicio);
    await sendWhatsAppTemplate(env, phone, env.WHATSAPP_REMINDER_TEMPLATE, [
      reservation.servicio_nombre,
      formatted.date,
      formatted.time,
      reservation.referencia,
    ]);
    sent += 1;
  }
  return sent;
}

async function purgeExpiredKv(env: Env, now: Date): Promise<void> {
  const prefixes = ["session:", "handoff:", "dedupe:whatsapp:"];
  const nowSeconds = Math.floor(now.getTime() / 1000);
  for (const prefix of prefixes) {
    const listed = await env.APPTS_KV.list({ prefix });
    for (const key of listed.keys) {
      if (key.expiration !== undefined && key.expiration <= nowSeconds) {
        await env.APPTS_KV.delete(key.name);
      }
    }
  }
}

export async function purgarReservas(env: Env, now: Date): Promise<number> {
  const { results } = await env.APPTS_DB
    .prepare(
      `SELECT id FROM reservas
       WHERE estado IN ('CONFIRMADA', 'CANCELADA') AND purgar_en <= ?`
    )
    .bind(now.toISOString())
    .all<{ id: string }>();

  let purged = 0;
  for (const reservation of results) {
    const result = await env.APPTS_DB
      .prepare(
        `UPDATE reservas SET
          acudiente_nombre = NULL,
          menor_nombre = NULL,
          contacto_hmac = NULL,
          contacto_cifrado = NULL,
          contacto_expira_en = NULL,
          tipo_cifrado = NULL,
          edad_cifrada = NULL
         WHERE id = ? AND estado IN ('CONFIRMADA', 'CANCELADA') AND purgar_en <= ?`
      )
      .bind(reservation.id, now.toISOString())
      .run();
    purged += result.meta.changes;
  }

  await purgeExpiredKv(env, now);
  return purged;
}
