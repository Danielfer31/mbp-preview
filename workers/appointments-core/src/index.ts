// Entrypoint de appointments-core. Etapa 1: sin rutas HTTP publicas todavia (eso es
// Etapa 3 -- formulario web -- y Etapa 4 -- bot de WhatsApp). Este export existe para que
// CLI y tests puedan invocar el core directamente contra los bindings del Worker.

import type { Env } from "./types";
import { handleRequest } from "./http/routes";
import { enviarRecordatorios, purgarReservas } from "./jobs/reminders";

export { disponibilidad, crearCita, cancelar, reprogramar } from "./core/appointments-core";
export type { Env, Slot, DatosPaciente, Cita, Canal, EstadoCita } from "./types";
export { ConflictoError } from "./types";
export { enviarRecordatorios, purgarReservas } from "./jobs/reminders";

export async function scheduled(_controller: ScheduledController, env: Env): Promise<void> {
  const now = new Date();
  await Promise.all([enviarRecordatorios(env, now), purgarReservas(env, now)]);
}

export default {
  async fetch(_request: Request, _env: Env): Promise<Response> {
    return handleRequest(_request, _env);
  },
};
