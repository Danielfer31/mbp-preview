// Capa conversacional del agendamiento por WhatsApp. Maquina de estados determinista: cada paso
// pregunta una cosa, interpreta la respuesta con parse.ts y contesta con plantillas fijas de
// messages.ts. No genera texto libre. Solo se usa cuando CONVERSATION_ENABLED === "true".
//
// Reglas que esta capa conserva:
// - El borrador vive en KV 24 h (clave conv:<hash>), separado de la sesion de comandos de fsm.ts.
// - Cada dato se guarda antes de responder; un dato dado antes no se vuelve a pedir.
// - Texto clinico o urgente nunca se guarda: se avisa y se repite la pregunta pendiente.
// - Calendar solo recibe servicio y referencia (lo hace crearReserva); tipo y edad van cifrados.

import { disponibilidad } from "../core/appointments-core";
import { loadKeyFromEnv, encryptMotivo } from "../core/crypto";
import { crearReserva } from "../core/reservas";
import { ConflictoError, ReservaError } from "../types";
import type { Env, Slot } from "../types";
import type { OutboundMessage } from "./fsm";
import { pausar, pideHumano } from "./handoff";
import { MSG, matchFaq } from "./messages";
import {
  looksClinical,
  looksUrgent,
  parseAge,
  parseChoice,
  parseFranja,
  parseNuevoControl,
  parseTipo,
  parseYesNo,
  type Consulta,
  type Franja,
  type Tipo,
} from "./parse";

type Paso = "consent" | "kind" | "acudiente" | "menor" | "edad" | "tipo" | "franja" | "oferta";

export type Draft = {
  paso: Paso;
  consent?: boolean;
  kind?: Consulta;
  acudiente?: string;
  menor?: string;
  edadMeses?: number;
  tipo?: Tipo;
  franja?: Franja;
  ofrecidas?: Slot[];
  rechazadas?: string[];
  updatedAt: string;
};

const TTL_SEGUNDOS = 24 * 60 * 60;
const VENCE_MS = 24 * 60 * 60 * 1000;
const RETOMA_MS = 60 * 60 * 1000;
const ANTICIPACION_MS = 2 * 60 * 60 * 1000;
const HORIZONTE_DIAS = 14;
const OFERTAS = 3;
const PROFESIONAL_ID = 1;
const SERVICIO_PRIMERA = 1; // Consulta Pediatrica General
const SERVICIO_CONTROL = 6; // Control de Crecimiento
const DIRECCION = "Calle 77B n.º 57-141, Centro Empresarial Las Américas 1, Oficina 619, Barranquilla";

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

// Colombia no tiene horario de verano: UTC-5 todo el año.
function aBogota(iso: string | Date): Date {
  return new Date((typeof iso === "string" ? Date.parse(iso) : iso.getTime()) - 5 * 60 * 60 * 1000);
}

function fechaBogota(date: Date): string {
  return aBogota(date).toISOString().slice(0, 10);
}

function formatoHora(iso: string): string {
  const local = aBogota(iso);
  const hora24 = local.getUTCHours();
  const minutos = String(local.getUTCMinutes()).padStart(2, "0");
  const hora12 = hora24 % 12 === 0 ? 12 : hora24 % 12;
  return `${hora12}:${minutos} ${hora24 < 12 ? "a. m." : "p. m."}`;
}

function formatoSlot(iso: string): string {
  const local = aBogota(iso);
  return `${DIAS[local.getUTCDay()]} ${local.getUTCDate()} de ${MESES[local.getUTCMonth()]}, ${formatoHora(iso)}`;
}

function franjaDe(iso: string): Franja {
  return aBogota(iso).getUTCHours() < 13 ? "manana" : "tarde";
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function clave(waId: string): Promise<string> {
  return `conv:${await sha256(waId)}`;
}

async function leer(env: Env, waId: string): Promise<Draft | undefined> {
  const key = await clave(waId);
  const raw = await env.APPTS_KV.get(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as Draft;
  } catch {
    await env.APPTS_KV.delete(key);
    return undefined;
  }
}

async function guardar(env: Env, waId: string, draft: Draft, now: Date): Promise<void> {
  draft.updatedAt = now.toISOString();
  await env.APPTS_KV.put(await clave(waId), JSON.stringify(draft), { expirationTtl: TTL_SEGUNDOS });
}

async function borrar(env: Env, waId: string): Promise<void> {
  await env.APPTS_KV.delete(await clave(waId));
}

function siguientePaso(draft: Draft): Paso {
  if (!draft.consent) return "consent";
  if (!draft.kind) return "kind";
  if (!draft.acudiente) return "acudiente";
  if (!draft.menor) return "menor";
  if (draft.edadMeses === undefined) return "edad";
  if (!draft.tipo) return "tipo";
  if (!draft.franja) return "franja";
  return "oferta";
}

function listaOfrecidas(draft: Draft): string {
  return (draft.ofrecidas ?? []).map((slot, index) => `${index + 1}. ${formatoSlot(slot.inicio)}`).join("\n");
}

const PREGUNTA_ACEPTAR = "¿Aceptas que use tus datos para agendar? Responde SÍ o NO.";
const PREGUNTA_OFERTA = "Responde con el número de la hora que prefieres, o escribe NINGUNA para ver otras.";

function pregunta(draft: Draft): string {
  switch (draft.paso) {
    case "consent":
      return MSG.consentimiento();
    case "kind":
      return MSG.pregunta_nuevo_o_control();
    case "acudiente":
      return MSG.pregunta_acudiente();
    case "menor":
      return MSG.pregunta_menor();
    case "edad":
      return MSG.pregunta_edad({ paciente: draft.menor ?? "el paciente" });
    case "tipo":
      return MSG.pregunta_tipo();
    case "franja":
      return MSG.pregunta_franja();
    case "oferta":
      return MSG.oferta_horas({ lista: listaOfrecidas(draft) });
  }
}

// Texto corto para repetir tras un dato no entendido (la plantilla larga solo se usa la primera vez).
function preguntaCorta(draft: Draft): string {
  if (draft.paso === "consent") return PREGUNTA_ACEPTAR;
  if (draft.paso === "oferta") return PREGUNTA_OFERTA;
  return pregunta(draft);
}

function responder(waId: string, ...partes: string[]): OutboundMessage[] {
  return [{ to: waId, text: partes.filter((parte) => parte.length > 0).join("\n\n") }];
}

function nombreValido(text: string): string | undefined {
  const nombre = text.trim().replace(/\s+/g, " ");
  if (nombre.length < 2 || nombre.length > 60) return undefined;
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(nombre)) return undefined;
  if (nombre.split(" ").length > 6) return undefined;
  return nombre;
}

function pareceRechazo(text: string): boolean {
  const normal = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  return /\b(ninguna|ninguno|otra|otras|otro|otros|no me sirve|no me sirven)\b/.test(normal) || parseYesNo(text) === false;
}

async function ofrecer(env: Env, draft: Draft, now: Date): Promise<Slot[]> {
  const servicioId = draft.kind === "control" ? SERVICIO_CONTROL : SERVICIO_PRIMERA;
  const desde = fechaBogota(now);
  const hasta = fechaBogota(new Date(now.getTime() + HORIZONTE_DIAS * 24 * 60 * 60 * 1000));
  const slots = await disponibilidad(env, servicioId, PROFESIONAL_ID, { desde, hasta });
  const rechazadas = new Set(draft.rechazadas ?? []);
  const minimo = now.getTime() + ANTICIPACION_MS;
  return slots
    .filter((slot) => Date.parse(slot.inicio) >= minimo)
    .filter((slot) => !draft.franja || franjaDe(slot.inicio) === draft.franja)
    .filter((slot) => !rechazadas.has(slot.inicio))
    .slice(0, OFERTAS);
}

async function presentarOferta(
  env: Env,
  waId: string,
  draft: Draft,
  now: Date,
  plantilla: "oferta_horas" | "hora_ocupada"
): Promise<OutboundMessage[]> {
  let slots: Slot[];
  try {
    slots = await ofrecer(env, draft, now);
  } catch {
    draft.paso = "franja";
    await guardar(env, waId, draft, now);
    return responder(waId, MSG.derivado_a_secretaria());
  }
  if (slots.length === 0) {
    draft.paso = "franja";
    draft.franja = undefined;
    draft.ofrecidas = undefined;
    draft.rechazadas = [];
    await guardar(env, waId, draft, now);
    return responder(waId, MSG.sin_horas());
  }
  draft.paso = "oferta";
  draft.ofrecidas = slots;
  await guardar(env, waId, draft, now);
  return responder(waId, MSG[plantilla]({ lista: listaOfrecidas(draft) }));
}

async function reservar(env: Env, waId: string, draft: Draft, slot: Slot, now: Date): Promise<OutboundMessage[]> {
  try {
    const reserva = await crearReserva(
      env,
      {
        profesionalId: PROFESIONAL_ID,
        servicioId: slot.servicioId,
        inicio: slot.inicio,
        fin: slot.fin,
        acudienteNombre: draft.acudiente ?? "",
        menorNombre: draft.menor ?? "",
        contacto: waId.startsWith("+") ? waId : `+${waId}`,
      },
      "whatsapp"
    );
    const llave = await loadKeyFromEnv(env.CONTACT_ENCRYPTION_KEY);
    await env.APPTS_DB
      .prepare("UPDATE reservas SET tipo_cifrado = ?, edad_cifrada = ? WHERE id = ?")
      .bind(
        await encryptMotivo(draft.tipo ?? "", llave),
        await encryptMotivo(String(draft.edadMeses ?? ""), llave),
        reserva.id
      )
      .run();
    await borrar(env, waId);
    return responder(
      waId,
      MSG.confirmacion({
        referencia: reserva.referencia,
        fecha: formatoSlot(reserva.inicio),
        direccion: DIRECCION,
      })
    );
  } catch (error) {
    const ocupada =
      error instanceof ConflictoError || (error instanceof ReservaError && error.code === "SLOT_UNAVAILABLE");
    if (ocupada) {
      draft.rechazadas = [...(draft.rechazadas ?? []), slot.inicio];
      return presentarOferta(env, waId, draft, now, "hora_ocupada");
    }
    if (error instanceof ReservaError) {
      await guardar(env, waId, draft, now);
      return responder(waId, MSG.derivado_a_secretaria());
    }
    throw error;
  }
}

export async function conversar(env: Env, waId: string, text: string, now: Date): Promise<OutboundMessage[]> {
  if (pideHumano(text)) {
    await pausar(env, waId, now);
    return responder(waId, MSG.derivado_a_secretaria());
  }
  const existente = await leer(env, waId);
  let prefijo = "";
  let draft: Draft;
  let nueva = false;

  if (existente && now.getTime() - Date.parse(existente.updatedAt) > VENCE_MS) {
    await borrar(env, waId);
    prefijo = MSG.sesion_vencida();
    draft = { paso: "consent", updatedAt: now.toISOString() };
    nueva = true;
  } else if (existente) {
    draft = existente;
    if (now.getTime() - Date.parse(existente.updatedAt) > RETOMA_MS) {
      // Tras una pausa larga no se consume el mensaje: se retoma donde quedo.
      await guardar(env, waId, draft, now);
      return responder(waId, MSG.retomar({ pregunta: pregunta(draft) }));
    }
  } else {
    draft = { paso: "consent", updatedAt: now.toISOString() };
    nueva = true;
  }

  if (looksUrgent(text)) {
    await guardar(env, waId, draft, now);
    return responder(waId, prefijo, MSG.urgencia(), nueva ? MSG.saludo() : "", preguntaCorta(draft));
  }
  if (looksClinical(text)) {
    await guardar(env, waId, draft, now);
    return responder(waId, prefijo, MSG.aviso_clinico(), nueva ? MSG.saludo() : "", preguntaCorta(draft));
  }

  if (nueva) {
    // Solo preferencias administrativas del primer mensaje; no se interpreta ningun nombre.
    const kind = parseNuevoControl(text);
    const tipo = parseTipo(text);
    const franja = parseFranja(text);
    if (kind) draft.kind = kind;
    if (tipo) draft.tipo = tipo;
    if (franja) draft.franja = franja;
    const faq = kind || tipo || franja ? null : matchFaq(text);
    await guardar(env, waId, draft, now);
    return responder(waId, prefijo, faq ?? "", MSG.saludo(), MSG.consentimiento());
  }

  const faqOReintento = async (): Promise<OutboundMessage[]> => {
    const faq = matchFaq(text);
    await guardar(env, waId, draft, now);
    if (faq) return responder(waId, faq, preguntaCorta(draft));
    return responder(waId, MSG.reintento_dato({ pregunta: preguntaCorta(draft) }));
  };

  const avanzar = async (): Promise<OutboundMessage[]> => {
    draft.paso = siguientePaso(draft);
    if (draft.paso === "oferta") return presentarOferta(env, waId, draft, now, "oferta_horas");
    await guardar(env, waId, draft, now);
    return responder(waId, pregunta(draft));
  };

  switch (draft.paso) {
    case "consent": {
      const acepta = parseYesNo(text);
      if (acepta === false) {
        await borrar(env, waId);
        return responder(waId, MSG.sin_consentimiento());
      }
      if (acepta === null) return faqOReintento();
      draft.consent = true;
      return avanzar();
    }
    case "kind": {
      const kind = parseNuevoControl(text);
      if (!kind) return faqOReintento();
      draft.kind = kind;
      return avanzar();
    }
    case "acudiente":
    case "menor": {
      const nombre = text.includes("?") ? undefined : nombreValido(text);
      if (!nombre) return faqOReintento();
      if (draft.paso === "acudiente") draft.acudiente = nombre;
      else draft.menor = nombre;
      return avanzar();
    }
    case "edad": {
      const edad = parseAge(text);
      if (!edad) return faqOReintento();
      draft.edadMeses = edad.months;
      return avanzar();
    }
    case "tipo": {
      const tipo = parseTipo(text);
      if (!tipo) return faqOReintento();
      draft.tipo = tipo;
      return avanzar();
    }
    case "franja": {
      const franja = parseFranja(text);
      if (!franja) return faqOReintento();
      draft.franja = franja;
      draft.rechazadas = [];
      return avanzar();
    }
    case "oferta": {
      const ofrecidas = draft.ofrecidas ?? [];
      const eleccion = parseChoice(text, ofrecidas.length);
      if (eleccion !== null) return reservar(env, waId, draft, ofrecidas[eleccion - 1], now);
      const otraFranja = parseFranja(text);
      if (otraFranja && otraFranja !== draft.franja) {
        draft.franja = otraFranja;
        draft.rechazadas = [];
        return presentarOferta(env, waId, draft, now, "oferta_horas");
      }
      if (pareceRechazo(text)) {
        draft.rechazadas = [...(draft.rechazadas ?? []), ...ofrecidas.map((slot) => slot.inicio)];
        return presentarOferta(env, waId, draft, now, "oferta_horas");
      }
      return faqOReintento();
    }
  }
}
