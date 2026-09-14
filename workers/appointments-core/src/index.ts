// Entrypoint de appointments-core. Etapa 1: sin rutas HTTP publicas todavia (eso es
// Etapa 3 -- formulario web -- y Etapa 4 -- bot de WhatsApp). Este export existe para que
// CLI y tests puedan invocar el core directamente contra los bindings del Worker.

import type { Env } from "./types";

export { disponibilidad, crearCita, cancelar, reprogramar } from "./core/appointments-core";
export type { Env, Slot, DatosPaciente, Cita, Canal, EstadoCita } from "./types";
export { ConflictoError } from "./types";

export default {
  async fetch(_request: Request, _env: Env): Promise<Response> {
    return new Response(
      "appointments-core: sin rutas HTTP publicas en Etapa 1. Ver src/core/appointments-core.ts.",
      { status: 501 }
    );
  },
};
