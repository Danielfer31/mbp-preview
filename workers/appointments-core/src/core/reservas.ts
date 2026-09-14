import type {
  CanalReserva,
  CrearReservaInput,
  Env,
  Reserva,
  EstadoReserva,
} from "../types";
import { ConflictoError, ReservaError } from "../types";
import * as calendar from "../calendar/client";
import { protegerContacto } from "./contact";
import { TIMEZONE } from "./schedule-config";

const RETENCION_DIAS = 7;

interface ReservaRow {
  id: string;
  referencia: string;
  profesional_id: number;
  servicio_id: number;
  inicio: string;
  fin: string;
  estado: EstadoReserva;
  acudiente_nombre: string | null;
  menor_nombre: string | null;
  contacto_hmac: string | null;
  contacto_cifrado: string | null;
  contacto_expira_en: string | null;
  recordatorio_enviado_en: string | null;
  purgar_en: string;
  gcal_event_id: string | null;
  canal: CanalReserva;
  creada_en: string;
}

function rowToReserva(row: ReservaRow): Reserva {
  return {
    id: row.id,
    referencia: row.referencia,
    profesionalId: row.profesional_id,
    servicioId: row.servicio_id,
    inicio: row.inicio,
    fin: row.fin,
    estado: row.estado,
    acudienteNombre: row.acudiente_nombre,
    menorNombre: row.menor_nombre,
    contactoHmac: row.contacto_hmac,
    contactoCifrado: row.contacto_cifrado,
    contactoExpiraEn: row.contacto_expira_en,
    recordatorioEnviadoEn: row.recordatorio_enviado_en,
    purgarEn: row.purgar_en,
    gcalEventId: row.gcal_event_id,
    canal: row.canal,
    creadaEn: row.creada_en,
  };
}

function isUniqueConstraint(error: unknown): boolean {
  const message = String(error).toLowerCase();
  return message.includes("unique") || message.includes("constraint");
}

function retentionDeadline(fin: string): string {
  return new Date(new Date(fin).getTime() + RETENCION_DIAS * 24 * 60 * 60 * 1000).toISOString();
}

function reference(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
}

export async function crearReserva(
  env: Env,
  input: CrearReservaInput,
  canal: CanalReserva
): Promise<Reserva> {
  const now = new Date().toISOString();
  const purgarEn = retentionDeadline(input.fin);
  const reservaId = crypto.randomUUID();
  const reservaReferencia = reference();
  const contacto = input.contacto
    ? await protegerContacto(
        input.contacto,
        env.CONTACT_HMAC_KEY,
        env.CONTACT_ENCRYPTION_KEY,
        purgarEn
      )
    : null;

  try {
    await env.APPTS_DB
      .prepare(
        `INSERT INTO reservas (
          id, referencia, profesional_id, servicio_id, inicio, fin, estado,
          acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
          contacto_expira_en, purgar_en, canal, creada_en
        ) VALUES (?, ?, ?, ?, ?, ?, 'PENDIENTE', ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        reservaId,
        reservaReferencia,
        input.profesionalId,
        input.servicioId,
        input.inicio,
        input.fin,
        input.acudienteNombre,
        input.menorNombre,
        contacto?.hmac ?? null,
        contacto?.ciphertext ?? null,
        contacto?.expiraEn ?? null,
        purgarEn,
        canal,
        now
      )
      .run();
  } catch (error) {
    if (isUniqueConstraint(error)) throw new ConflictoError();
    throw error;
  }

  const servicio = await env.APPTS_DB
    .prepare("SELECT nombre FROM servicios WHERE id = ? AND activo = 1")
    .bind(input.servicioId)
    .first<{ nombre: string }>();
  if (!servicio) {
    await env.APPTS_DB
      .prepare("UPDATE reservas SET estado = 'CANCELADA' WHERE id = ?")
      .bind(reservaId)
      .run();
    throw new ReservaError("SERVICE_NOT_FOUND", "Servicio no encontrado");
  }

  let event: { id: string };
  try {
    event = await calendar.createEvent(env, env.GOOGLE_CALENDAR_ID, {
      summary: `${servicio.nombre} ${reservaReferencia}`,
      startISO: input.inicio,
      endISO: input.fin,
      timeZone: TIMEZONE,
    });
  } catch {
    await env.APPTS_DB
      .prepare("UPDATE reservas SET estado = 'PENDIENTE' WHERE id = ?")
      .bind(reservaId)
      .run();
    throw new ReservaError("CALENDAR_UNAVAILABLE", "Calendar no disponible");
  }

  await env.APPTS_DB
    .prepare("UPDATE reservas SET estado = 'CONFIRMADA', gcal_event_id = ? WHERE id = ?")
    .bind(event.id, reservaId)
    .run();

  const row = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE id = ?")
    .bind(reservaId)
    .first<ReservaRow>();
  if (!row) throw new Error("RESERVATION_NOT_FOUND_AFTER_CONFIRMATION");
  return rowToReserva(row);
}

export { rowToReserva };
