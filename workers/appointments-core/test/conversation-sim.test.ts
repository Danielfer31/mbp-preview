// Simulaciones de conversaciones completas de principio a fin, como las viviria un paciente.
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { cancelarReserva } from "../src/core/reservas";
import { conversar } from "../src/whatsapp/conversation";
import { procesarMensaje } from "../src/whatsapp/fsm";
import type { Env } from "../src/types";
import { testEnv } from "./test-env";

const on = { ...testEnv, CONVERSATION_ENABLED: "true" } as Env;
const NOW = new Date("2026-11-09T15:00:00.000Z"); // lunes 10:00 en Bogota
const horas = (h: number, base: Date = NOW) => new Date(base.getTime() + h * 60 * 60 * 1000);

let contador = 0;

beforeEach(() => {
  vi.restoreAllMocks();
  contador += 1;
  vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
  vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-sim" });
  vi.spyOn(calendar, "deleteEvent").mockResolvedValue(undefined);
});

function paciente(sufijo: string) {
  const wa = `57310${String(contador).padStart(3, "0")}${sufijo}`;
  return {
    wa,
    async di(texto: string, now: Date = NOW): Promise<string> {
      const out = await conversar(on, wa, texto, now);
      return out.map((m) => m.text).join("\n");
    },
    async comando(texto: string): Promise<string> {
      const out = await procesarMensaje(on, wa, { id: `c-${contador}-${texto}`, type: "text", text: texto });
      return out.map((m) => m.text).join("\n");
    },
  };
}

type Paciente = ReturnType<typeof paciente>;

async function hastaOferta(p: Paciente, nombre: string, franja = "mañana", now: Date = NOW): Promise<string> {
  await p.di("Hola", now);
  await p.di("sí", now);
  await p.di("primera vez", now);
  await p.di("Laura Gómez", now);
  await p.di(nombre, now);
  await p.di("2 años", now);
  await p.di("prepagada", now);
  return p.di(franja, now);
}

const lineas = (texto: string) => [...texto.matchAll(/^\d\. (.+)$/gm)].map((m) => m[1]);

describe("simulaciones de conversacion", () => {
  it("paciente_nuevo_de_principio_a_fin_y_luego_consulta_sus_citas", async () => {
    const p = paciente("1");
    const oferta = await hastaOferta(p, "Valentina", "tarde");
    expect(lineas(oferta)).toHaveLength(3);
    const final = await p.di("1");
    const referencia = final.match(/Referencia ([A-Z0-9]{16})/)?.[1];
    expect(referencia).toBeTruthy();
    expect(await p.comando("MIS_CITAS")).toContain(referencia!);
  });

  it("cambia_de_idea_rechaza_dos_veces_y_agenda_con_la_tercera_lista", async () => {
    const p = paciente("2");
    const primera = lineas(await hastaOferta(p, "Samuel"));
    const segunda = lineas(await p.di("ninguna"));
    const tercera = lineas(await p.di("ninguna me sirve"));
    expect(tercera).toHaveLength(3);
    const vistas = new Set([...primera, ...segunda]);
    for (const hora of tercera) expect(vistas.has(hora)).toBe(false);
    expect(await p.di("3")).toContain("Tu cita quedó confirmada");
  });

  it("se_va_y_vuelve_al_dia_siguiente_sin_perder_los_datos", async () => {
    const p = paciente("3");
    await p.di("Hola");
    await p.di("sí");
    await p.di("control");
    await p.di("Marta Ruiz");
    const manana = horas(20);
    const retoma = await p.di("Emilia", manana);
    expect(retoma).toContain("Tenemos una solicitud en curso");
    expect(retoma).toContain("nombre del paciente");
    expect(await p.di("Emilia", manana)).toContain("¿Qué edad tiene Emilia?");
    expect(await p.di("8 meses", manana)).toContain("particular");
    await p.di("poliza", manana);
    const oferta = await p.di("tarde", manana);
    expect(lineas(oferta)).toHaveLength(3);
  });

  it("dos_pacientes_por_la_misma_hora_una_cita_y_el_otro_recibe_otra_oferta", async () => {
    const a = paciente("4");
    const b = paciente("5");
    const ofertaA = lineas(await hastaOferta(a, "Mateo", "tarde"));
    const ofertaB = lineas(await hastaOferta(b, "Juan", "tarde"));
    expect(ofertaB).toEqual(ofertaA);

    expect(await a.di("1")).toContain("Tu cita quedó confirmada");
    const respuestaB = await b.di("1");
    expect(respuestaB).toContain("acaba de ocuparse");
    const nuevaB = lineas(respuestaB);
    expect(nuevaB).toHaveLength(3);
    expect(nuevaB).not.toContain(ofertaA[0]);
    expect(await b.di("1")).toContain("Tu cita quedó confirmada");
  });

  it("envia_sintomas_y_una_foto_y_el_flujo_sigue", async () => {
    const p = paciente("6");
    await p.di("Hola");
    await p.di("sí");
    await p.di("primera vez");
    await p.di("Carlos Peña");
    const aviso = await p.di("el niño tiene tos y fiebre");
    expect(aviso).toContain("síntomas");
    expect(aviso).toContain("nombre del paciente");
    const foto = await procesarMensaje(on, p.wa, { id: `foto-${contador}`, type: "image" });
    expect(foto[0].text).toContain("solo puedo leer mensajes de texto");
    expect(await p.di("Tomás")).toContain("¿Qué edad tiene Tomás?");
  });

  it("escribe_en_ingles_recibe_espanol_y_el_flujo_sigue", async () => {
    const p = paciente("7");
    const saludo = await p.di("Hello, I want an appointment please");
    expect(saludo).toContain("asistente virtual");
    const intento = await p.di("yes");
    expect(intento).toContain("No entendí");
    expect(intento).toContain("SÍ o NO");
    expect(await p.di("sí")).toContain("primera consulta");
  });

  it("la_secretaria_cancela_y_el_paciente_ya_no_ve_la_cita", async () => {
    const p = paciente("8");
    await hastaOferta(p, "Isabela");
    const final = await p.di("2");
    const referencia = final.match(/Referencia ([A-Z0-9]{16})/)![1];
    expect(await p.comando("MIS_CITAS")).toContain(referencia);

    const fila = await testEnv.APPTS_DB
      .prepare("SELECT id FROM reservas WHERE referencia = ?")
      .bind(referencia)
      .first<{ id: string }>();
    await cancelarReserva(testEnv, fila!.id); // la misma operacion que POST /admin/reservas/:id/cancelar
    expect(calendar.deleteEvent).toHaveBeenCalled();
    expect(await p.comando("MIS_CITAS")).toContain("No encontramos citas activas");
  });
});
