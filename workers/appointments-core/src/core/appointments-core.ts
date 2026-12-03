// appointments-core: unica pieza autorizada a crear citas (design doc Seccion 5.1/5.2).
// No sabe que es WhatsApp ni Cloudflare mas alla de los bindings que recibe via Env.

import type { Env, Slot, DatosPaciente, Cita, Canal, EstadoCita } from "../types";
import { ConflictoError } from "../types";
import * as calendar from "../calendar/client";
import { encryptMotivo, decryptMotivo, loadKeyFromEnv } from "./crypto";
import { PLANTILLA_SEMANAL, TIMEZONE } from "./schedule-config";

const MOTIVO_RETENCION_DIAS = 30;
const MAX_MOTIVO_NOTA_CARACTERES = 200;
const MOTIVO_CATEGORIAS = new Set([
  "Control de crecimiento",
  "Recién nacido",
  "Enfermedad respiratoria",
  "Fiebre / infección",
  "Conducta y desarrollo",
  "Nutrición",
  "Control de programa",
  "Prefiero no decir",
]);

function validarMotivo(paciente: DatosPaciente): void {
  if (
    paciente.motivoCategoria !== undefined &&
    !MOTIVO_CATEGORIAS.has(paciente.motivoCategoria)
  ) {
    throw new Error("MOTIVO_CATEGORIA_INVALIDA");
  }
  if (
    paciente.motivoNota !== undefined &&
    Array.from(paciente.motivoNota).length > MAX_MOTIVO_NOTA_CARACTERES
  ) {
    throw new Error("MOTIVO_NOTA_DEMASIADO_LARGA");
  }
}

// --- Utilidades de horario (Bogota = UTC-5 constante, sin horario de verano) ---

function bogotaLocalToUTC(dateStr: string, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const base = new Date(`${dateStr}T00:00:00.000Z`).getTime();
  return new Date(base + (h + 5) * 3600_000 + m * 60_000);
}

function* iterarFechas(desde: string, hasta: string): Generator<string> {
  let cursor = new Date(`${desde}T00:00:00.000Z`);
  const fin = new Date(`${hasta}T00:00:00.000Z`);
  while (cursor.getTime() <= fin.getTime()) {
    yield cursor.toISOString().slice(0, 10);
    cursor = new Date(cursor.getTime() + 24 * 3600_000);
  }
}

function seSuperponen(aInicio: Date, aFin: Date, bInicio: Date, bFin: Date): boolean {
  return aInicio.getTime() < bFin.getTime() && aFin.getTime() > bInicio.getTime();
}

// --- disponibilidad ---

export async function disponibilidad(
  env: Env,
  servicioId: number,
  profesionalId: number,
  rangoFechas: { desde: string; hasta: string }
): Promise<Slot[]> {
  const servicio = await env.APPTS_DB.prepare(
    "SELECT duracion_min FROM servicios WHERE id = ? AND activo = 1"
  )
    .bind(servicioId)
    .first<{ duracion_min: number }>();
  if (!servicio) {
    throw new Error(`Servicio ${servicioId} no encontrado o inactivo`);
  }
  const duracionMs = servicio.duracion_min * 60_000;

  const candidatos: Slot[] = [];
  for (const fecha of iterarFechas(rangoFechas.desde, rangoFechas.hasta)) {
    const diaSemana = new Date(`${fecha}T00:00:00.000Z`).getUTCDay();
    const bloques = PLANTILLA_SEMANAL.filter((b) => b.diaSemana === diaSemana);
    for (const bloque of bloques) {
      const bloqueInicio = bogotaLocalToUTC(fecha, bloque.horaInicio);
      const bloqueFin = bogotaLocalToUTC(fecha, bloque.horaFin);
      let cursor = bloqueInicio;
      while (cursor.getTime() + duracionMs <= bloqueFin.getTime()) {
        const inicioSlot = cursor;
        const finSlot = new Date(cursor.getTime() + duracionMs);
        candidatos.push({
          profesionalId,
          servicioId,
          inicio: inicioSlot.toISOString(),
          fin: finSlot.toISOString(),
        });
        cursor = finSlot;
      }
    }
  }
  if (candidatos.length === 0) return [];

  const timeMin = candidatos[0].inicio;
  const timeMax = candidatos[candidatos.length - 1].fin;
  const ocupados = await calendar.freebusy(env, env.GOOGLE_CALENDAR_ID, timeMin, timeMax);
  const { results: citasActivas } = await env.APPTS_DB
    .prepare(
      `SELECT inicio, fin FROM citas
       WHERE profesional_id = ? AND estado != 'CANCELADA'
         AND inicio < ? AND fin > ?`
    )
    .bind(profesionalId, timeMax, timeMin)
    .all<{ inicio: string; fin: string }>();
  const { results: reservasActivas } = await env.APPTS_DB
    .prepare(
      `SELECT inicio, fin FROM reservas
       WHERE profesional_id = ? AND estado IN ('CONFIRMADA', 'PENDIENTE')
         AND inicio < ? AND fin > ?`
    )
    .bind(profesionalId, timeMax, timeMin)
    .all<{ inicio: string; fin: string }>();
  const bloqueos = [
    ...ocupados,
    ...citasActivas.map((cita) => ({ start: cita.inicio, end: cita.fin })),
    ...reservasActivas.map((reserva) => ({ start: reserva.inicio, end: reserva.fin })),
  ];

  return candidatos.filter((slot) => {
    const slotInicio = new Date(slot.inicio);
    const slotFin = new Date(slot.fin);
    return !bloqueos.some((busy) =>
      seSuperponen(slotInicio, slotFin, new Date(busy.start), new Date(busy.end))
    );
  });
}

// --- crearCita ---

interface CitaRow {
  id: string;
  gcal_event_id: string | null;
  profesional_id: number;
  servicio_id: number;
  inicio: string;
  fin: string;
  canal: Canal;
  estado: EstadoCita;
  menor_id: string | null;
  acudiente_id: string | null;
  motivo_categoria: string | null;
  motivo_nota_cifrada: string | null;
  motivo_expira_en: string | null;
  creada_en: string;
  creada_por: string;
}

function filaACita(row: CitaRow): Cita {
  return {
    id: row.id,
    gcalEventId: row.gcal_event_id,
    profesionalId: row.profesional_id,
    servicioId: row.servicio_id,
    inicio: row.inicio,
    fin: row.fin,
    canal: row.canal,
    estado: row.estado,
    menorId: row.menor_id,
    acudienteId: row.acudiente_id,
    motivoCategoria: row.motivo_categoria,
    motivoNotaCifrada: row.motivo_nota_cifrada,
    motivoExpiraEn: row.motivo_expira_en,
    creadaEn: row.creada_en,
    creadaPor: row.creada_por,
  };
}

async function auditar(
  env: Env,
  actor: string,
  accion: string,
  entidadId: string
): Promise<void> {
  await env.APPTS_DB.prepare(
    "INSERT INTO auditoria (id, actor, accion, entidad, entidad_id, ts) VALUES (?, ?, ?, 'citas', ?, ?)"
  )
    .bind(crypto.randomUUID(), actor, accion, entidadId, new Date().toISOString())
    .run();
}

export async function crearCita(
  env: Env,
  slot: Slot,
  paciente: DatosPaciente,
  canal: Canal
): Promise<Cita> {
  validarMotivo(paciente);
  const id = crypto.randomUUID();
  const nowISO = new Date().toISOString();

  let motivoNotaCifrada: string | null = null;
  let motivoExpiraEn: string | null = null;
  if (paciente.motivoNota) {
    const key = await loadKeyFromEnv(env.MOTIVO_ENCRYPTION_KEY);
    motivoNotaCifrada = await encryptMotivo(paciente.motivoNota, key);
    motivoExpiraEn = new Date(
      new Date(slot.fin).getTime() + MOTIVO_RETENCION_DIAS * 24 * 3600_000
    ).toISOString();
  }

  const acudienteId = crypto.randomUUID();
  const menorId = crypto.randomUUID();
  // 1) Retencion: INSERT falla en seco si el slot ya existe (indice unico parcial, Seccion 6).
  try {
    await env.APPTS_DB.prepare(
      `INSERT INTO citas
        (id, gcal_event_id, profesional_id, servicio_id, inicio, fin, canal, estado,
         menor_id, acudiente_id, motivo_categoria, motivo_nota_cifrada, motivo_expira_en,
         creada_en, creada_por)
       VALUES (?, NULL, ?, ?, ?, ?, ?, 'RETENIDA', NULL, NULL, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        slot.profesionalId,
        slot.servicioId,
        slot.inicio,
        slot.fin,
        canal,
        paciente.motivoCategoria ?? null,
        motivoNotaCifrada,
        motivoExpiraEn,
        nowISO,
        canal
      )
      .run();
  } catch (err) {
    if (String(err).includes("UNIQUE")) {
      throw new ConflictoError();
    }
    throw err;
  }

  // Los datos de paciente se escriben solo despues de ganar la retencion. El batch evita
  // dejar acudientes/menores huerfanos si alguna de sus filas no puede persistirse.
  try {
    await env.APPTS_DB.batch([
      env.APPTS_DB.prepare(
        "INSERT INTO acudientes (id, telefono, nombre, correo) VALUES (?, ?, ?, ?)"
      ).bind(
        acudienteId,
        paciente.acudienteTelefono ?? null,
        paciente.acudienteNombre,
        paciente.acudienteCorreo ?? null
      ),
      env.APPTS_DB.prepare(
        "INSERT INTO menores (id, nombre, fecha_nacimiento_aprox) VALUES (?, ?, ?)"
      ).bind(menorId, paciente.menorNombre, paciente.menorFechaNacimientoAprox ?? null),
      env.APPTS_DB.prepare(
        "INSERT INTO acudiente_menor (acudiente_id, menor_id, parentesco) VALUES (?, ?, NULL)"
      ).bind(acudienteId, menorId),
      env.APPTS_DB.prepare(
        "UPDATE citas SET menor_id = ?, acudiente_id = ? WHERE id = ?"
      ).bind(menorId, acudienteId, id),
    ]);
  } catch (err) {
    await env.APPTS_DB.prepare("UPDATE citas SET estado = 'CANCELADA' WHERE id = ?")
      .bind(id)
      .run();
    throw err;
  }

  // 2) Crear evento en Calendar. NUNCA incluir motivo_nota en la descripcion (Seccion 12.4).
  let estadoFinal: EstadoCita;
  let gcalEventId: string | null = null;
  try {
    const servicio = await env.APPTS_DB.prepare("SELECT nombre FROM servicios WHERE id = ?")
      .bind(slot.servicioId)
      .first<{ nombre: string }>();
    const created = await calendar.createEvent(env, env.GOOGLE_CALENDAR_ID, {
      summary: `${servicio?.nombre ?? "Consulta"} - ${paciente.menorNombre}`,
      startISO: slot.inicio,
      endISO: slot.fin,
      timeZone: TIMEZONE,
      attendeeEmail: paciente.acudienteCorreo,
    });
    gcalEventId = created.id;
    estadoFinal = "CONFIRMADA";
    await env.APPTS_DB.prepare(
      "UPDATE citas SET estado = 'CONFIRMADA', gcal_event_id = ? WHERE id = ?"
    )
      .bind(gcalEventId, id)
      .run();
  } catch {
    // 3b) Fallo tras la retencion: PENDIENTE, jamas CONFIRMADA (Seccion 10 — fallar hacia el
    // humano, nunca hacia la mentira). El slot sigue ocupado: no se libera la retencion.
    estadoFinal = "PENDIENTE";
    await env.APPTS_DB.prepare("UPDATE citas SET estado = 'PENDIENTE' WHERE id = ?")
      .bind(id)
      .run();
  }

  await auditar(env, canal, "CREAR", id);

  return filaACita({
    id,
    gcal_event_id: gcalEventId,
    profesional_id: slot.profesionalId,
    servicio_id: slot.servicioId,
    inicio: slot.inicio,
    fin: slot.fin,
    canal,
    estado: estadoFinal,
    menor_id: menorId,
    acudiente_id: acudienteId,
    motivo_categoria: paciente.motivoCategoria ?? null,
    motivo_nota_cifrada: motivoNotaCifrada,
    motivo_expira_en: motivoExpiraEn,
    creada_en: nowISO,
    creada_por: canal,
  });
}

// --- cancelar / reprogramar ---

async function obtenerCitaRow(env: Env, citaId: string): Promise<CitaRow> {
  const row = await env.APPTS_DB.prepare("SELECT * FROM citas WHERE id = ?")
    .bind(citaId)
    .first<CitaRow>();
  if (!row) throw new Error(`Cita ${citaId} no encontrada`);
  return row;
}

export async function cancelar(env: Env, citaId: string, motivo: string, actor: string): Promise<Cita> {
  const row = await obtenerCitaRow(env, citaId);

  // Libera el slot de inmediato: el indice unico parcial excluye estado != 'CANCELADA',
  // por lo que otro crearCita para el mismo profesional_id/inicio ya puede tener exito.
  await env.APPTS_DB.prepare("UPDATE citas SET estado = 'CANCELADA' WHERE id = ?")
    .bind(citaId)
    .run();

  if (row.gcal_event_id) {
    await calendar.deleteEvent(env, env.GOOGLE_CALENDAR_ID, row.gcal_event_id);
  }
  // El motivo se recibe para el contrato de la operacion, pero no se copia a auditoria:
  // los registros operativos solo contienen acciones estructuradas, nunca texto libre.
  await auditar(env, actor, "CANCELAR", citaId);

  return filaACita({ ...row, estado: "CANCELADA" });
}

export async function reprogramar(
  env: Env,
  citaId: string,
  nuevoSlot: Slot,
  actor: string
): Promise<Cita> {
  const original = await obtenerCitaRow(env, citaId);

  const [acudiente, menor] = await Promise.all([
    original.acudiente_id
      ? env.APPTS_DB.prepare("SELECT nombre, telefono, correo FROM acudientes WHERE id = ?")
          .bind(original.acudiente_id)
          .first<{ nombre: string; telefono: string | null; correo: string | null }>()
      : null,
    original.menor_id
      ? env.APPTS_DB.prepare("SELECT nombre, fecha_nacimiento_aprox FROM menores WHERE id = ?")
          .bind(original.menor_id)
          .first<{ nombre: string; fecha_nacimiento_aprox: string | null }>()
      : null,
  ]);
  if (!acudiente || !menor) {
    throw new Error(`Cita ${citaId} no tiene acudiente/menor asociado, no se puede reprogramar`);
  }

  let motivoNota: string | undefined;
  if (original.motivo_nota_cifrada) {
    const key = await loadKeyFromEnv(env.MOTIVO_ENCRYPTION_KEY);
    motivoNota = await decryptMotivo(original.motivo_nota_cifrada, key);
  }

  // cancelar() ya borra el evento de Calendar de inmediato (Seccion 9.1: liberar sin
  // demora). Si crearCita falla abajo, revertimos el ESTADO en D1, pero el evento de
  // Calendar original ya no existe — limitacion conocida de Etapa 1, aceptable porque el
  // slot sigue siendo tecnicamente valido (freebusy se recalcula) y el fallo es el camino
  // no feliz que igualmente requiere intervencion humana.
  await cancelar(env, citaId, "reprogramacion", actor);

  try {
    const nuevaCita = await crearCita(
      env,
      nuevoSlot,
      {
        acudienteNombre: acudiente.nombre,
        acudienteTelefono: acudiente.telefono ?? undefined,
        acudienteCorreo: acudiente.correo ?? undefined,
        menorNombre: menor.nombre,
        menorFechaNacimientoAprox: menor.fecha_nacimiento_aprox ?? undefined,
        motivoCategoria: original.motivo_categoria ?? undefined,
        motivoNota,
      },
      original.canal
    );
    if (nuevaCita.estado !== "CONFIRMADA") {
      await cancelar(env, nuevaCita.id, "reprogramacion_no_confirmada", actor);
      throw new Error("REPROGRAMACION_NO_CONFIRMADA");
    }
    return nuevaCita;
  } catch (err) {
    // Seccion 9.1: si la segunda operacion falla, la primera se revierte — el paciente
    // nunca queda sin cita.
    await env.APPTS_DB.prepare(
      "UPDATE citas SET estado = 'CONFIRMADA', gcal_event_id = ? WHERE id = ?"
    )
      .bind(original.gcal_event_id, citaId)
      .run();
    await auditar(env, actor, "REPROGRAMAR_REVERTIDA", citaId);
    throw err;
  }
}

export { filaACita, auditar };
export type { CitaRow };
