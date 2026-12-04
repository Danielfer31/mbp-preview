import type { Env, Reserva } from "../types";
import { ConflictoError, ReservaError } from "../types";
import { calcularHmacContacto, protegerContacto } from "../core/contact";
import { cancelarReserva, crearReserva, reprogramarReserva } from "../core/reservas";
import { disponibilidad } from "../core/appointments-core";
import { TIMEZONE } from "../core/schedule-config";
import { conversar } from "./conversation";
import { MSG } from "./messages";
import { looksClinical } from "./parse";

export interface IncomingWhatsAppMessage {
  id: string;
  type: string;
  text?: string;
}

export interface OutboundMessage {
  to: string;
  text: string;
}

type Slot = { inicio: string; fin: string; servicioId: number };

type Session =
  | { state: "awaiting_service" }
  | { state: "awaiting_date"; servicioId: number }
  | { state: "awaiting_slot"; servicioId: number; date: string; slots: Slot[] }
  | { state: "awaiting_caregiver"; slot: Slot }
  | { state: "awaiting_minor"; slot: Slot; acudienteNombre: string }
  | {
      state: "awaiting_booking_confirmation";
      slot: Slot;
      acudienteNombre: string;
      menorNombre: string;
    }
  | { state: "awaiting_cancel_confirmation"; reservationId: string; reference: string }
  | { state: "awaiting_reprogram_start"; reservationId: string; reference: string }
  | {
      state: "awaiting_reprogram_confirmation";
      reservationId: string;
      reference: string;
      inicio: string;
    };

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

async function sessionKey(waId: string): Promise<string> {
  return `session:${await sha256(waId)}`;
}

async function readSession(env: Env, waId: string): Promise<Session | undefined> {
  const key = await sessionKey(waId);
  const raw = await env.APPTS_KV.get(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    await env.APPTS_KV.delete(key);
    return undefined;
  }
}

async function writeSession(env: Env, waId: string, session: Session): Promise<void> {
  await env.APPTS_KV.put(await sessionKey(waId), JSON.stringify(session), { expirationTtl: 24 * 60 * 60 });
}

async function clearSession(env: Env, waId: string): Promise<void> {
  await env.APPTS_KV.delete(await sessionKey(waId));
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: TIMEZONE,
    dateStyle: "long",
    timeStyle: "short",
    hour12: false,
  }).format(new Date(iso));
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

function parseDate(value: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return parsed.toISOString().slice(0, 10) === value ? value : undefined;
}

function parseBogotaDateTime(value: string): string | undefined {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2})$/);
  if (!match || Number(match[3]) > 59 || Number(match[2]) > 23) return undefined;
  const date = parseDate(match[1]);
  if (!date) return undefined;
  const parsed = new Date(`${date}T${match[2]}:${match[3]}:00-05:00`);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : undefined;
}

function cleanName(value: string): string | undefined {
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 120 || /[\r\n<>]/.test(name)) return undefined;
  return name;
}

async function listServices(env: Env): Promise<string> {
  const { results } = await env.APPTS_DB
    .prepare("SELECT id, nombre FROM servicios WHERE activo = 1 ORDER BY id")
    .all<{ id: number; nombre: string }>();
  if (results.length === 0) return "No hay servicios disponibles en este momento. Una persona te ayudará.";
  return `Elige el servicio respondiendo con su número:\n${results.map((service) => `${service.id}. ${service.nombre}`).join("\n")}`;
}

async function findOwnedReservation(env: Env, waId: string, reference: string): Promise<Reserva | undefined> {
  const hmac = await calcularHmacContacto(phoneForContact(waId), env.CONTACT_HMAC_KEY);
  const row = await env.APPTS_DB
    .prepare("SELECT * FROM reservas WHERE referencia = ? AND contacto_hmac = ? AND estado = 'CONFIRMADA'")
    .bind(reference, hmac)
    .first<{
      id: string;
      referencia: string;
      profesional_id: number;
      servicio_id: number;
      inicio: string;
      fin: string;
      estado: "CONFIRMADA";
      acudiente_nombre: string | null;
      menor_nombre: string | null;
      contacto_hmac: string | null;
      contacto_cifrado: string | null;
      contacto_expira_en: string | null;
      recordatorio_enviado_en: string | null;
      purgar_en: string;
      gcal_event_id: string | null;
      canal: "web" | "whatsapp";
      creada_en: string;
    }>();
  if (!row) return undefined;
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
    canceladaPorSync: false,
  };
}

async function linkReservation(env: Env, waId: string, token: string): Promise<OutboundMessage[]> {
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
    .bind(protectedContact.hmac, protectedContact.ciphertext, protectedContact.expiraEn, reservationId)
    .run();
  await env.APPTS_KV.delete(`handoff:${tokenHash}`);
  if (!result.success || result.meta.changes !== 1) {
    return reply(waId, "No pudimos vincular esa reserva. Solicita ayuda administrativa.");
  }

  // Este mensaje es una respuesta directa al "VINCULAR:<token>" que el paciente acaba de
  // enviar, dentro de la ventana de atencion de 24h que WhatsApp abre con ese mensaje — por
  // eso no necesita una plantilla aprobada por Meta, a diferencia de los recordatorios.
  const confirmed = await env.APPTS_DB
    .prepare(
      `SELECT r.referencia, r.inicio, s.nombre AS servicio_nombre
       FROM reservas r JOIN servicios s ON s.id = r.servicio_id
       WHERE r.id = ?`
    )
    .bind(reservationId)
    .first<{ referencia: string; inicio: string; servicio_nombre: string }>();
  if (!confirmed) return reply(waId, "Reserva vinculada. Puedes escribir MIS_CITAS, CANCELAR o REPROGRAMAR.");

  return reply(
    waId,
    `Cita confirmada: ${confirmed.servicio_nombre}, ${formatDateTime(confirmed.inicio)}. ` +
      `Referencia ${confirmed.referencia}. Puedes escribir MIS_CITAS, CANCELAR o REPROGRAMAR.`
  );
}

async function processSession(env: Env, waId: string, text: string, session: Session): Promise<OutboundMessage[]> {
  if (
    (session.state === "awaiting_caregiver" || session.state === "awaiting_minor") &&
    looksClinical(text)
  ) {
    await clearSession(env, waId);
    return reply(waId, "Este canal no recibe información clínica. Una persona te ayudará.");
  }

  if (session.state === "awaiting_service") {
    const serviceId = Number(text);
    if (!Number.isInteger(serviceId) || serviceId <= 0) return reply(waId, "Responde con el número del servicio elegido.");
    const service = await env.APPTS_DB
      .prepare("SELECT id FROM servicios WHERE id = ? AND activo = 1")
      .bind(serviceId)
      .first<{ id: number }>();
    if (!service) return reply(waId, "Ese servicio no está disponible. Responde con un número de la lista.");
    await writeSession(env, waId, { state: "awaiting_date", servicioId: serviceId });
    return reply(waId, "Escribe la fecha deseada con formato AAAA-MM-DD.");
  }

  if (session.state === "awaiting_date") {
    const date = parseDate(text);
    if (!date) return reply(waId, "La fecha debe tener formato AAAA-MM-DD.");
    try {
      const slots = await disponibilidad(env, session.servicioId, 1, { desde: date, hasta: date });
      const availableSlots = slots.map((slot) => ({ ...slot, servicioId: session.servicioId }));
      if (availableSlots.length === 0) return reply(waId, "No hay horarios disponibles ese día. Escribe otra fecha.");
      await writeSession(env, waId, { state: "awaiting_slot", servicioId: session.servicioId, date, slots: availableSlots });
      return reply(
        waId,
        `Horarios disponibles para ${date}:\n${availableSlots.map((slot, index) => `${index + 1}. ${formatTime(slot.inicio)}`).join("\n")}\nResponde con el número del horario.`
      );
    } catch {
      return reply(waId, "No pudimos consultar los horarios. Intenta de nuevo más tarde o escribe AGENDAR nuevamente.");
    }
  }

  if (session.state === "awaiting_slot") {
    const index = Number(text) - 1;
    if (!Number.isInteger(index) || !session.slots[index]) return reply(waId, "Responde con el número de un horario disponible.");
    await writeSession(env, waId, { state: "awaiting_caregiver", slot: session.slots[index] });
    return reply(waId, "Escribe el nombre del acudiente, sin información médica.");
  }

  if (session.state === "awaiting_caregiver") {
    const name = cleanName(text);
    if (!name) return reply(waId, "Escribe un nombre válido de hasta 120 caracteres.");
    await writeSession(env, waId, { state: "awaiting_minor", slot: session.slot, acudienteNombre: name });
    return reply(waId, "Escribe el nombre del menor, sin información médica.");
  }

  if (session.state === "awaiting_minor") {
    const name = cleanName(text);
    if (!name) return reply(waId, "Escribe un nombre válido de hasta 120 caracteres.");
    await writeSession(env, waId, {
      state: "awaiting_booking_confirmation",
      slot: session.slot,
      acudienteNombre: session.acudienteNombre,
      menorNombre: name,
    });
    return reply(
      waId,
      `Resumen: ${formatDateTime(session.slot.inicio)}, acudiente ${session.acudienteNombre}, menor ${name}. Responde CONFIRMAR para crear la reserva.`
    );
  }

  if (session.state === "awaiting_booking_confirmation") {
    if (text.toUpperCase() !== "CONFIRMAR") return reply(waId, "La reserva no se ha creado. Responde CONFIRMAR o escribe AGENDAR para comenzar de nuevo.");
    try {
      const reservation = await crearReserva(
        env,
        {
          profesionalId: 1,
          servicioId: session.slot.servicioId,
          inicio: session.slot.inicio,
          fin: session.slot.fin,
          acudienteNombre: session.acudienteNombre,
          menorNombre: session.menorNombre,
          contacto: phoneForContact(waId),
        },
        "whatsapp"
      );
      await clearSession(env, waId);
      if (reservation.estado !== "CONFIRMADA") return reply(waId, "No podemos confirmar la reserva en este momento. Una persona te ayudará.");
      return reply(waId, `Reserva confirmada. Referencia ${reservation.referencia}. ${formatDateTime(reservation.inicio)}.`);
    } catch (error) {
      await clearSession(env, waId);
      if (error instanceof ConflictoError) return reply(waId, "Ese horario dejó de estar disponible. Escribe AGENDAR para elegir otro.");
      if (error instanceof ReservaError) return reply(waId, "No podemos confirmar la reserva en este momento. Una persona te ayudará.");
      throw error;
    }
  }

  if (session.state === "awaiting_cancel_confirmation") {
    if (text.toUpperCase() !== "CONFIRMAR") return reply(waId, "La cancelación no se ha realizado. Responde CONFIRMAR o escribe MIS_CITAS.");
    try {
      await cancelarReserva(env, session.reservationId);
      await clearSession(env, waId);
      return reply(waId, `La cita ${session.reference} quedó cancelada.`);
    } catch (error) {
      if (error instanceof ReservaError && error.code === "CALENDAR_UNAVAILABLE") {
        return reply(waId, "No pudimos registrar la cancelación en este momento. La cita sigue vigente y una persona te ayudará.");
      }
      throw error;
    }
  }

  if (session.state === "awaiting_reprogram_start") {
    const inicio = parseBogotaDateTime(text);
    if (!inicio) return reply(waId, "Escribe la nueva fecha y hora como AAAA-MM-DD HH:MM, en hora de Colombia.");
    await writeSession(env, waId, {
      state: "awaiting_reprogram_confirmation",
      reservationId: session.reservationId,
      reference: session.reference,
      inicio,
    });
    return reply(waId, `Nuevo horario: ${formatDateTime(inicio)}. Responde CONFIRMAR para reprogramar.`);
  }

  if (session.state === "awaiting_reprogram_confirmation") {
    if (text.toUpperCase() !== "CONFIRMAR") return reply(waId, "La reprogramación no se ha realizado. Responde CONFIRMAR o escribe MIS_CITAS.");
    try {
      const reservation = await reprogramarReserva(env, session.reservationId, session.inicio);
      await clearSession(env, waId);
      return reply(waId, `La cita ${reservation.referencia} quedó reprogramada para ${formatDateTime(reservation.inicio)}.`);
    } catch (error) {
      await clearSession(env, waId);
      if (error instanceof ConflictoError) return reply(waId, "Ese horario no está disponible. Tu cita original sigue vigente.");
      if (error instanceof ReservaError) return reply(waId, "No pudimos reprogramar la cita. Tu cita original sigue vigente y una persona te ayudará.");
      throw error;
    }
  }

  return reply(waId, "No puedo procesar información clínica por este canal. Una persona te ayudará.");
}

export async function procesarMensaje(env: Env, waId: string, message: IncomingWhatsAppMessage): Promise<OutboundMessage[]> {
  if (message.type !== "text" || !message.text) {
    if (env.CONVERSATION_ENABLED === "true") return reply(waId, MSG.solo_texto());
    return reply(waId, "Este canal solo gestiona agenda. Una persona te ayudará con cualquier consulta clínica.");
  }

  const text = message.text.trim();
  const upper = text.toUpperCase();
  if (upper.startsWith("VINCULAR:")) {
    const token = text.slice("VINCULAR:".length).trim();
    return token ? linkReservation(env, waId, token) : reply(waId, "El enlace de vinculación no es válido.");
  }
  if (upper === "AGENDAR") {
    await writeSession(env, waId, { state: "awaiting_service" });
    return reply(waId, await listServices(env));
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
    return reply(waId, `Tus citas activas: ${results.map((row) => `${row.referencia} (${formatDateTime(row.inicio)})`).join(", ")}.`);
  }
  if (upper.startsWith("CANCELAR")) {
    const reference = text.slice("CANCELAR".length).trim().toUpperCase();
    if (!reference) return reply(waId, "Escribe CANCELAR seguido de la referencia de tu cita.");
    const reservation = await findOwnedReservation(env, waId, reference);
    if (!reservation) return reply(waId, "No encontramos esa cita activa vinculada a este número.");
    await writeSession(env, waId, {
      state: "awaiting_cancel_confirmation",
      reservationId: reservation.id,
      reference: reservation.referencia,
    });
    return reply(waId, `Recibimos la solicitud para cancelar ${reservation.referencia}. Responde CONFIRMAR para continuar.`);
  }
  if (upper.startsWith("REPROGRAMAR")) {
    const reference = text.slice("REPROGRAMAR".length).trim().toUpperCase();
    if (!reference) return reply(waId, "Escribe REPROGRAMAR seguido de la referencia de tu cita.");
    const reservation = await findOwnedReservation(env, waId, reference);
    if (!reservation) return reply(waId, "No encontramos esa cita activa vinculada a este número.");
    await writeSession(env, waId, {
      state: "awaiting_reprogram_start",
      reservationId: reservation.id,
      reference: reservation.referencia,
    });
    return reply(waId, "Escribe la nueva fecha y hora como AAAA-MM-DD HH:MM, en hora de Colombia.");
  }

  const session = await readSession(env, waId);
  if (session) return processSession(env, waId, text, session);
  if (env.CONVERSATION_ENABLED === "true") return conversar(env, waId, text, new Date());
  if (upper === "CONFIRMAR") return reply(waId, "No hay ninguna operación pendiente de confirmar.");
  return reply(waId, "No puedo procesar información clínica por este canal. Una persona te ayudará.");
}
