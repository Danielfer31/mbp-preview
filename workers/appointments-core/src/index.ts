// Entrypoint de appointments-core. Etapa 1: sin rutas HTTP publicas todavia (eso es
// Etapa 3 -- formulario web -- y Etapa 4 -- bot de WhatsApp). Este export existe para que
// CLI y tests puedan invocar el core directamente contra los bindings del Worker.

import type { Env } from "./types";
import { handleRequest } from "./http/routes";
import { enviarRecordatorios, purgarReservas } from "./jobs/reminders";
import { reconciliarCalendar } from "./jobs/calendar-sync";
import { auditar } from "./core/appointments-core";

export { disponibilidad, crearCita, cancelar, reprogramar } from "./core/appointments-core";
export type { Env, Slot, DatosPaciente, Cita, Canal, EstadoCita } from "./types";
export { ConflictoError } from "./types";
export { enviarRecordatorios, purgarReservas } from "./jobs/reminders";
export { reconciliarCalendar } from "./jobs/calendar-sync";

// Dos crons (wrangler.toml): el diario de recordatorios/purga y el de sincronizacion de
// Calendar cada 30 min, separados porque tienen frecuencias distintas (design doc 2026-12-01,
// seccion 5.2) — controller.cron distingue cual disparo. Un valor no reconocido (p. ej. si se
// cambia el intervalo en wrangler.toml sin actualizar esta constante) nunca corre el job diario
// por omision: eso apagaria la sincronizacion en silencio (hallazgo de la revision final).
const CRON_DIARIO = "0 5 * * *";
const CRON_SINCRONIZACION_CALENDAR = "*/30 * * * *";

export async function scheduled(controller: ScheduledController, env: Env): Promise<void> {
  const now = new Date();
  if (controller.cron === CRON_SINCRONIZACION_CALENDAR) {
    await reconciliarCalendar(env, now);
    return;
  }
  if (controller.cron === CRON_DIARIO) {
    await Promise.all([enviarRecordatorios(env, now), purgarReservas(env, now)]);
    return;
  }
  await auditar(env, "scheduled", "CRON_DESCONOCIDO", controller.cron || "sin-cron");
}

export default {
  async fetch(_request: Request, _env: Env): Promise<Response> {
    return handleRequest(_request, _env);
  },
};
