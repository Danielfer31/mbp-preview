import type {
  CanalReserva,
  CrearReservaInput,
  Env,
  Reserva,
  EstadoReserva,
} from "../types";
import { ConflictoError, ReservaError } from "../types";
import * as calendar from "../calendar/client";
import * as email from "../email/client";
import { disponibilidad } from "./appointments-core";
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
  cancelada_por_sync: number;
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
    canceladaPorSync: row.cancelada_por_sync === 1,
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

function bogotaDate(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export async function crearReserva(
  env: Env,
  input: CrearReservaInput,
  canal: CanalReserva
): Promise<Reserva> {
  const inicioMs = Date.parse(input.inicio);
  const finMs = Date.parse(input.fin);
  if (!Number.isFinite(inicioMs) || !Number.isFinite(finMs) || finMs <= inicioMs) {
    throw new ReservaError("SLOT_UNAVAILABLE", "El horario solicitado no es valido");
  }

  const inicioISO = new Date(inicioMs).toISOString();
  const finISO = new Date(finMs).toISOString();
  const servicio = await env.APPTS_DB
    .prepare("SELECT nombre FROM servicios WHERE id = ? AND activo = 1")
    .bind(input.servicioId)
    .first<{ nombre: string }>();
  if (!servicio) {
    throw new ReservaError("SERVICE_NOT_FOUND", "Servicio no encontrado");
  }

  const slots = await disponibilidad(env, input.servicioId, input.profesionalId, {
    desde: bogotaDate(inicioISO),
    hasta: bogotaDate(inicioISO),
  });
  if (!slots.some((slot) => slot.inicio === inicioISO && slot.fin === finISO)) {
    throw new ReservaError("SLOT_UNAVAILABLE", "El horario solicitado no esta disponible");
  }

  const now = new Date().toISOString();
  const purgarEn = retentionDeadline(finISO);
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
        inicioISO,
        finISO,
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

  let event: { id: string };
  try {
    event = await calendar.createEvent(env, env.GOOGLE_CALENDAR_ID, {
      summary: `${servicio.nombre} ${reservaReferencia}`,
      startISO: inicioISO,
      endISO: finISO,
      timeZone: TIMEZONE,
      // NO agregar attendeeEmail aqui: Google rechaza con 403
      // "forbiddenForServiceAccounts" cualquier intento de una cuenta de servicio de
      // invitar asistentes sin Domain-Wide Delegation (requiere Google Workspace; esta
      // cuenta es Gmail personal). Verificado 2026-12-04 -- causo CALENDAR_UNAVAILABLE
      // en produccion. La notificacion por correo depende del ajuste de Calendar
      // "Otras notificaciones > Nuevos eventos" del calendario de la doctora, no del codigo.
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

  try {
    // El correo es una notificacion de cortesia, no el registro de la reserva (que ya quedo
    // CONFIRMADA en D1 y en Calendar): una falla aqui no debe hacer fallar la reserva. Se usa
    // GOOGLE_CALENDAR_ID como destinatario porque en esta practica unipersonal es el mismo
    // correo de la doctora, y es ademas el unico destino que el plan gratuito de Resend permite
    // sin verificar un dominio propio.
    await email.sendBookingConfirmation(env, {
      to: env.GOOGLE_CALENDAR_ID,
      servicioNombre: servicio.nombre,
      referencia: reservaReferencia,
      acudienteNombre: input.acudienteNombre,
      menorNombre: input.menorNombre,
      inicioISO,
      finISO,
      timeZone: TIMEZONE,
    });
  } catch (error) {
    console.error(
      `No se pudo enviar el correo de confirmacion para la reserva ${reservaReferencia}: ${JSON.stringify(
        error instanceof Error ? error.message : String(error)
      )}`
    );
  }

  const row = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE id = ?")
    .bind(reservaId)
    .first<ReservaRow>();
  if (!row) throw new Error("RESERVATION_NOT_FOUND_AFTER_CONFIRMATION");
  return rowToReserva(row);
}

export async function reprogramarReserva(
  env: Env,
  reservaId: string,
  nuevoInicio: string
): Promise<Reserva> {
  const inicioMs = Date.parse(nuevoInicio);
  if (!Number.isFinite(inicioMs)) throw new Error("INVALID_RESERVATION_START");

  const current = await env.APPTS_DB
    .prepare(
      `SELECT r.*, s.nombre AS servicio_nombre, s.duracion_min
       FROM reservas r
       JOIN servicios s ON s.id = r.servicio_id
       WHERE r.id = ?`
    )
    .bind(reservaId)
    .first<ReservaRow & { servicio_nombre: string; duracion_min: number }>();
  if (!current) throw new Error("RESERVATION_NOT_FOUND");
  if (current.estado !== "CONFIRMADA" || !current.gcal_event_id) {
    throw new ReservaError(
      "RESERVATION_NOT_REPROGRAMMABLE",
      "Solo se pueden reprogramar reservas confirmadas"
    );
  }

  const nuevoFin = new Date(inicioMs + current.duracion_min * 60_000).toISOString();
  const destination = await env.APPTS_DB
    .prepare(
      `SELECT id FROM reservas
       WHERE profesional_id = ? AND inicio = ? AND estado IN ('CONFIRMADA', 'PENDIENTE') AND id <> ?
       LIMIT 1`
    )
    .bind(current.profesional_id, new Date(inicioMs).toISOString(), reservaId)
    .first<{ id: string }>();
  if (destination) throw new ConflictoError();

  try {
    await calendar.updateEvent(env, env.GOOGLE_CALENDAR_ID, current.gcal_event_id, {
      startISO: new Date(inicioMs).toISOString(),
      endISO: nuevoFin,
      timeZone: TIMEZONE,
    });
  } catch {
    throw new ReservaError("CALENDAR_UNAVAILABLE", "Calendar no disponible");
  }

  try {
    const updateResult = await env.APPTS_DB
      .prepare(
        `UPDATE reservas SET inicio = ?, fin = ?
         WHERE id = ? AND estado = 'CONFIRMADA'`
      )
      .bind(new Date(inicioMs).toISOString(), nuevoFin, reservaId)
      .run();
    if (updateResult.meta.changes !== 1) {
      throw new ReservaError(
        "RESERVATION_NOT_REPROGRAMMABLE",
        "La reserva cambió mientras se reprogramaba"
      );
    }
  } catch (error) {
    try {
      await calendar.updateEvent(env, env.GOOGLE_CALENDAR_ID, current.gcal_event_id, {
        startISO: current.inicio,
        endISO: current.fin,
        timeZone: TIMEZONE,
      });
    } catch {
      throw new ReservaError("CALENDAR_UNAVAILABLE", "No se pudo revertir Calendar");
    }
    if (isUniqueConstraint(error)) throw new ConflictoError();
    throw error;
  }

  const updated = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE id = ?")
    .bind(reservaId)
    .first<ReservaRow>();
  if (!updated) throw new Error("RESERVATION_NOT_FOUND_AFTER_REPROGRAMMING");
  return rowToReserva(updated);
}

export async function cancelarReserva(env: Env, reservaId: string): Promise<Reserva> {
  const current = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE id = ?")
    .bind(reservaId)
    .first<ReservaRow>();
  if (!current) throw new Error("RESERVATION_NOT_FOUND");
  if (current.estado === "CANCELADA") return rowToReserva(current);
  if (current.estado !== "CONFIRMADA" || !current.gcal_event_id) {
    throw new ReservaError(
      "RESERVATION_NOT_CANCELLABLE",
      "Solo se pueden cancelar reservas confirmadas"
    );
  }

  try {
    await calendar.deleteEvent(env, env.GOOGLE_CALENDAR_ID, current.gcal_event_id);
  } catch {
    throw new ReservaError("CALENDAR_UNAVAILABLE", "Calendar no disponible");
  }

  const result = await env.APPTS_DB
    .prepare("UPDATE reservas SET estado = 'CANCELADA' WHERE id = ? AND estado = 'CONFIRMADA'")
    .bind(reservaId)
    .run();
  if (result.meta.changes !== 1) {
    throw new ReservaError("RESERVATION_NOT_CANCELLABLE", "La reserva cambió mientras se cancelaba");
  }

  const updated = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE id = ?")
    .bind(reservaId)
    .first<ReservaRow>();
  if (!updated) throw new Error("RESERVATION_NOT_FOUND_AFTER_CANCELLATION");
  return rowToReserva(updated);
}

export { rowToReserva };
