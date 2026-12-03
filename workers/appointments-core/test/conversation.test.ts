import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { purgarReservas } from "../src/jobs/reminders";
import { procesarMensaje } from "../src/whatsapp/fsm";
import { conversar } from "../src/whatsapp/conversation";
import type { Env } from "../src/types";
import { testEnv } from "./test-env";

const on = { ...testEnv, CONVERSATION_ENABLED: "true" } as Env;
const off = { ...testEnv, CONVERSATION_ENABLED: "false" } as Env;
const NOW = new Date("2026-11-09T15:00:00.000Z"); // lunes 10:00 en Bogota

let counter = 0;
let wa = "";

beforeEach(() => {
  vi.restoreAllMocks();
  counter += 1;
  wa = `57300111${String(counter).padStart(4, "0")}`;
  vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
  vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-conv" });
});

async function say(text: string, now: Date = NOW, env: Env = on): Promise<string> {
  const out = await conversar(env, wa, text, now);
  return out.map((message) => message.text).join("\n");
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function readDraft(): Promise<any> {
  const raw = await testEnv.APPTS_KV.get(`conv:${await sha256(wa)}`);
  return raw ? JSON.parse(raw) : undefined;
}

async function rawDraft(): Promise<string> {
  return (await testEnv.APPTS_KV.get(`conv:${await sha256(wa)}`)) ?? "";
}

async function hastaFranja(): Promise<void> {
  await say("Hola");
  await say("sí");
  await say("primera vez");
  await say("Ana Pérez");
  await say("Mateo");
  await say("8 meses");
  await say("particular");
}

function lineas(texto: string): string[] {
  return [...texto.matchAll(/^\d\. (.+)$/gm)].map((m) => m[1]);
}

describe("capa conversacional", () => {
  it("camino_feliz_primer_mensaje_cualquiera_recoge_todo_y_confirma", async () => {
    const saludo = await say("Hola");
    expect(saludo).toContain("asistente virtual");
    expect(saludo).toContain("¿Aceptas");
    expect(await say("sí")).toContain("primera consulta");
    expect(await say("primera vez")).toContain("nombre de quien agenda");
    expect(await say("Ana Pérez")).toContain("nombre del paciente");
    expect(await say("Mateo")).toContain("¿Qué edad tiene Mateo?");
    expect(await say("8 meses")).toContain("particular");
    expect(await say("particular")).toContain("mañana o en la tarde");
    const oferta = await say("mañana");
    expect(lineas(oferta)).toHaveLength(3);
    const final = await say("2");
    expect(final).toContain("Tu cita quedó confirmada");
    expect(final).toMatch(/Referencia [A-Z0-9]{16}/);
    expect(final).toContain("Calle 77B");

    const fila = await testEnv.APPTS_DB
      .prepare("SELECT acudiente_nombre, menor_nombre, tipo_cifrado, edad_cifrada, estado FROM reservas WHERE menor_nombre = 'Mateo'")
      .first<any>();
    expect(fila.estado).toBe("CONFIRMADA");
    expect(fila.acudiente_nombre).toBe("Ana Pérez");
    expect(fila.tipo_cifrado).toBeTruthy();
    expect(fila.tipo_cifrado).not.toContain("particular");
    expect(fila.edad_cifrada).toBeTruthy();
    const llamada = (calendar.createEvent as any).mock.calls[0][2];
    expect(JSON.stringify(llamada)).not.toContain("Mateo");
    expect(JSON.stringify(llamada)).not.toContain("Ana");
    expect(await readDraft()).toBeUndefined();
  });

  it("sin_consentimiento_no_recoge_datos", async () => {
    await say("Hola");
    const respuesta = await say("no");
    expect(respuesta).toContain("no guardo ningún dato");
    expect(await readDraft()).toBeUndefined();
    const { results } = await testEnv.APPTS_DB.prepare("SELECT id FROM reservas WHERE canal = 'whatsapp' AND acudiente_nombre = 'no'").all();
    expect(results).toHaveLength(0);
  });

  it("dato_invalido_repite_la_misma_pregunta", async () => {
    await say("Hola");
    await say("sí");
    const repetida = await say("banana");
    expect(repetida).toContain("No entendí");
    expect(repetida).toContain("primera consulta");
    await say("control");
    await say("Ana Pérez");
    await say("Mateo");
    const edad = await say("abc");
    expect(edad).toContain("No entendí");
    expect(edad).toContain("¿Qué edad tiene Mateo?");
  });

  it("dato_dado_antes_no_se_vuelve_a_pedir", async () => {
    await say("Hola, quiero una cita de control, particular, en la mañana");
    expect(await say("sí")).toContain("nombre de quien agenda");
    await say("Ana Pérez");
    await say("Mateo");
    const trasEdad = await say("3 años");
    expect(lineas(trasEdad)).toHaveLength(3);
    expect(trasEdad).not.toContain("particular o con medicina");
    expect(trasEdad).not.toContain("mañana o en la tarde");
  });

  it("ofrece_3_horas_de_la_franja_sin_pedir_fecha", async () => {
    await hastaFranja();
    const oferta = await say("en la tarde");
    expect(lineas(oferta)).toHaveLength(3);
    expect(oferta).not.toMatch(/fecha/i);
    expect(oferta.match(/p\. m\./g)).toHaveLength(3);
    expect(oferta).not.toContain("a. m.");
  });

  it("rechaza_las_3_pide_otras_sin_repetirlas", async () => {
    await hastaFranja();
    const primera = lineas(await say("mañana"));
    const segunda = lineas(await say("ninguna me sirve"));
    expect(segunda).toHaveLength(3);
    for (const hora of segunda) expect(primera).not.toContain(hora);
  });

  it("pregunta_frecuente_en_medio_responde_y_repite_la_pregunta_pendiente", async () => {
    await say("Hola");
    await say("sí");
    await say("primera vez");
    await say("Ana Pérez");
    await say("Mateo");
    const respuesta = await say("¿cuánto dura la consulta?");
    expect(respuesta).toContain("40 y 45 minutos");
    expect(respuesta).toContain("¿Qué edad tiene Mateo?");
    expect(await say("8 meses")).toContain("particular");
  });

  it("sintomas_responden_aviso_y_no_guardan_el_texto", async () => {
    await say("Hola");
    await say("sí");
    await say("primera vez");
    await say("Ana Pérez");
    const respuesta = await say("tiene fiebre desde ayer");
    expect(respuesta).toContain("síntomas");
    expect(respuesta).toContain("urgencias");
    expect(respuesta).toContain("nombre del paciente");
    expect(await rawDraft()).not.toContain("fiebre");
    const draft = await readDraft();
    expect(draft.menor).toBeUndefined();
  });

  it("urgencia_responde_urgencias", async () => {
    await say("Hola");
    await say("sí");
    const respuesta = await say("no respira bien");
    expect(respuesta).toContain("urgencias más cercano");
    expect(respuesta).toContain("ahora mismo");
    expect(await rawDraft()).not.toContain("respira");
  });

  it("retoma_antes_de_24h_y_pide_empezar_de_nuevo_despues", async () => {
    await say("Hola");
    await say("sí");
    await say("primera vez");
    const mas3h = new Date(NOW.getTime() + 3 * 60 * 60 * 1000);
    const retomada = await say("Ana Pérez", mas3h);
    expect(retomada).toContain("Tenemos una solicitud en curso");
    expect(retomada).toContain("nombre de quien agenda");
    expect(await say("Ana Pérez", mas3h)).toContain("nombre del paciente");

    const mas30h = new Date(mas3h.getTime() + 30 * 60 * 60 * 1000);
    const vencida = await say("Mateo", mas30h);
    expect(vencida).toContain("empezamos de nuevo");
    expect(vencida).toContain("¿Aceptas");
    const draft = await readDraft();
    expect(draft.acudiente).toBeUndefined();
    expect(draft.menor).toBeUndefined();
    expect(await say("sí", mas30h)).toContain("primera consulta");
  });

  it("hora_ocupada_al_confirmar_ofrece_otra", async () => {
    await hastaFranja();
    await say("mañana");
    const draft = await readDraft();
    const elegida = draft.ofrecidas[0];
    await testEnv.APPTS_DB
      .prepare(
        `INSERT INTO reservas (id, referencia, profesional_id, servicio_id, inicio, fin, estado, purgar_en, canal, creada_en)
         VALUES ('ocupa-1', 'OCUPA-1', 1, 1, ?, ?, 'CONFIRMADA', '2027-01-01T00:00:00.000Z', 'web', '2026-11-09T00:00:00.000Z')`
      )
      .bind(elegida.inicio, elegida.fin)
      .run();
    const respuesta = await say("1");
    expect(respuesta).toContain("acaba de ocuparse");
    expect(lineas(respuesta)).toHaveLength(3);
    const filas = await testEnv.APPTS_DB
      .prepare("SELECT id FROM reservas WHERE menor_nombre = 'Mateo' AND inicio = ?")
      .bind(elegida.inicio)
      .all();
    expect(filas.results).toHaveLength(0);
    const nuevo = await readDraft();
    expect(nuevo.ofrecidas.map((slot: any) => slot.inicio)).not.toContain(elegida.inicio);
  });

  it("bandera_apagada_conserva_el_comportamiento_actual", async () => {
    const out = await procesarMensaje(off, wa, { id: "m1", type: "text", text: "Hola" });
    expect(out[0].text).toBe("No puedo procesar información clínica por este canal. Una persona te ayudará.");
    expect(await readDraft()).toBeUndefined();
  });

  it("los_comandos_existentes_siguen_funcionando_con_la_bandera_encendida", async () => {
    const agendar = await procesarMensaje(on, wa, { id: "m2", type: "text", text: "AGENDAR" });
    expect(agendar[0].text).toContain("Elige el servicio");
    const citas = await procesarMensaje(on, `${wa}9`, { id: "m3", type: "text", text: "MIS_CITAS" });
    expect(citas[0].text).toContain("No encontramos citas activas");
    const saludo = await procesarMensaje(on, `${wa}8`, { id: "m4", type: "text", text: "Hola" });
    expect(saludo[0].text).toContain("asistente virtual");
  });

  it("audio_con_bandera_responde_solo_texto_y_no_rompe_el_flujo", async () => {
    await say("Hola");
    await say("sí");
    const audio = await procesarMensaje(on, wa, { id: "m5", type: "audio" });
    expect(audio[0].text).toContain("solo puedo leer mensajes de texto");
    expect(await say("primera vez")).toContain("nombre de quien agenda");
  });

  it("la_purga_borra_tipo_y_edad_cifrados", async () => {
    await hastaFranja();
    await say("mañana");
    await say("1");
    const antes = await testEnv.APPTS_DB.prepare("SELECT tipo_cifrado FROM reservas WHERE menor_nombre = 'Mateo'").first<any>();
    expect(antes.tipo_cifrado).toBeTruthy();
    await purgarReservas(testEnv, new Date("2027-06-01T00:00:00.000Z"));
    const despues = await testEnv.APPTS_DB
      .prepare("SELECT tipo_cifrado, edad_cifrada, menor_nombre FROM reservas WHERE tipo_cifrado IS NOT NULL OR edad_cifrada IS NOT NULL")
      .all();
    expect(despues.results).toHaveLength(0);
  });
});
