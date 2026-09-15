import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { env } from "cloudflare:test";
import * as calendar from "../src/calendar/client";
import { crearCita, cancelar, disponibilidad, reprogramar } from "../src/core/appointments-core";
import { crearReserva } from "../src/core/reservas";
import { ConflictoError } from "../src/types";
import type { DatosPaciente, Slot } from "../src/types";
import { testEnv } from "./test-env";

const paciente: DatosPaciente = {
  acudienteNombre: "Ana Perez",
  acudienteTelefono: "+573000000001",
  acudienteCorreo: "ana@example.com",
  menorNombre: "Sofia Perez",
  menorFechaNacimientoAprox: "2022-01-01",
  motivoCategoria: "Control de crecimiento",
};

function slot(inicio: string): Slot {
  const fin = new Date(new Date(inicio).getTime() + 45 * 60_000).toISOString();
  return { profesionalId: 1, servicioId: 1, inicio, fin };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("crearCita", () => {
  it("happy path: retiene, crea evento en Calendar y queda CONFIRMADA", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-evt-1" });

    const cita = await crearCita(env as any, slot("2026-09-07T13:00:00.000Z"), paciente, "web");

    expect(cita.estado).toBe("CONFIRMADA");
    expect(cita.gcalEventId).toBe("gcal-evt-1");
  });

  it("si Calendar falla tras la retencion, queda PENDIENTE y nunca 'confirmada'", async () => {
    vi.spyOn(calendar, "createEvent").mockRejectedValue(new Error("Calendar caido"));

    const cita = await crearCita(env as any, slot("2026-09-07T14:00:00.000Z"), paciente, "web");

    expect(cita.estado).toBe("PENDIENTE");
    expect(JSON.stringify(cita).toLowerCase()).not.toContain("confirmada");
  });

  it("si el slot ya esta tomado, no persiste datos del intento rechazado", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-evt-conflict" });

    const inicio = "2026-09-07T16:00:00.000Z";
    await crearCita(env as any, slot(inicio), paciente, "web");

    await expect(
      crearCita(
        env as any,
        slot(inicio),
        { ...paciente, acudienteNombre: "Otro acudiente", menorNombre: "Otro menor" },
        "web"
      )
    ).rejects.toBeInstanceOf(ConflictoError);

    const acudienteRechazado = await testEnv.APPTS_DB
      .prepare("SELECT COUNT(*) AS count FROM acudientes WHERE nombre = ?")
      .bind("Otro acudiente")
      .first<{ count: number }>();
    const menorRechazado = await testEnv.APPTS_DB
      .prepare("SELECT COUNT(*) AS count FROM menores WHERE nombre = ?")
      .bind("Otro menor")
      .first<{ count: number }>();
    expect(acudienteRechazado?.count).toBe(0);
    expect(menorRechazado?.count).toBe(0);
  });

  it("cifra motivo_nota — nunca se guarda en claro", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-evt-2" });

    const cita = await crearCita(
      env as any,
      slot("2026-09-07T15:00:00.000Z"),
      { ...paciente, motivoNota: "Fiebre alta hace dos dias" },
      "web"
    );

    expect(cita.motivoNotaCifrada).toBeTruthy();
    expect(cita.motivoNotaCifrada).not.toContain("Fiebre");
  });

  it("rechaza una categoria de motivo fuera de la lista cerrada", async () => {
    await expect(
      crearCita(
        env as any,
        slot("2026-09-07T17:00:00.000Z"),
        { ...paciente, motivoCategoria: "Diagnostico" },
        "web"
      )
    ).rejects.toThrow("MOTIVO_CATEGORIA_INVALIDA");
  });

  it("rechaza una nota de motivo que excede 200 caracteres", async () => {
    await expect(
      crearCita(
        env as any,
        slot("2026-09-07T18:00:00.000Z"),
        { ...paciente, motivoNota: "a".repeat(201) },
        "web"
      )
    ).rejects.toThrow("MOTIVO_NOTA_DEMASIADO_LARGA");
  });
});

describe("disponibilidad", () => {
  it("no ofrece un slot retenido cuando Calendar dejó la cita PENDIENTE", async () => {
    vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
    vi.spyOn(calendar, "createEvent").mockRejectedValue(new Error("Calendar caido"));

    const inicio = "2026-09-14T13:00:00.000Z";
    const cita = await crearCita(env as any, slot(inicio), paciente, "web");
    expect(cita.estado).toBe("PENDIENTE");

    const slots = await disponibilidad(env as any, 1, 1, {
      desde: "2026-09-14",
      hasta: "2026-09-14",
    });

    expect(slots.some((candidate) => candidate.inicio === inicio)).toBe(false);
  });

  it("no ofrece un slot confirmado en la tabla de reservas efimeras", async () => {
    vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-reserva-availability" });

    const inicio = "2026-09-15T13:00:00.000Z";
    const reserva = await crearReserva(
      env as any,
      {
        profesionalId: 1,
        servicioId: 1,
        inicio,
        fin: "2026-09-15T13:45:00.000Z",
        acudienteNombre: "Reserva acudiente",
        menorNombre: "Reserva menor",
      },
      "web"
    );
    expect(reserva.estado).toBe("CONFIRMADA");

    const slots = await disponibilidad(env as any, 1, 1, {
      desde: "2026-09-15",
      hasta: "2026-09-15",
    });

    expect(slots.some((candidate) => candidate.inicio === inicio)).toBe(false);
  });
});

describe("cancelar", () => {
  it("libera el slot de inmediato — un nuevo crearCita en el mismo horario tiene exito", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-evt-3" });
    vi.spyOn(calendar, "deleteEvent").mockResolvedValue(undefined);

    const inicio = "2026-09-08T13:00:00.000Z";
    const primera = await crearCita(env as any, slot(inicio), paciente, "web");
    expect(primera.estado).toBe("CONFIRMADA");

    const cancelada = await cancelar(env as any, primera.id, "paciente ya no puede", "secretaria");
    expect(cancelada.estado).toBe("CANCELADA");
    expect(calendar.deleteEvent).toHaveBeenCalledWith(
      env,
      testEnv.GOOGLE_CALENDAR_ID,
      "gcal-evt-3"
    );

    const { results: auditoria } = await testEnv.APPTS_DB
      .prepare("SELECT accion FROM auditoria WHERE entidad_id = ?")
      .bind(primera.id)
      .all<{ accion: string }>();
    expect(auditoria.map((entry) => entry.accion)).toContain("CANCELAR");
    expect(auditoria.map((entry) => entry.accion).join(" ")).not.toContain("paciente ya no puede");

    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-evt-4" });
    const segunda = await crearCita(env as any, slot(inicio), paciente, "web");
    expect(segunda.estado).toBe("CONFIRMADA");
  });
});

describe("reprogramar", () => {
  it("cancela+crea; si crearCita falla, revierte la cita original a CONFIRMADA", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValueOnce({ id: "gcal-evt-5" });
    vi.spyOn(calendar, "deleteEvent").mockResolvedValue(undefined);

    const original = await crearCita(env as any, slot("2026-09-09T13:00:00.000Z"), paciente, "web");
    expect(original.estado).toBe("CONFIRMADA");

    // Ocupar el slot destino de antemano para forzar ConflictoError dentro de reprogramar.
    vi.spyOn(calendar, "createEvent").mockResolvedValueOnce({ id: "gcal-evt-6" });
    const ocupante = await crearCita(env as any, slot("2026-09-09T15:00:00.000Z"), paciente, "web");
    expect(ocupante.estado).toBe("CONFIRMADA");

    await expect(
      reprogramar(env as any, original.id, slot("2026-09-09T15:00:00.000Z"), "secretaria")
    ).rejects.toBeInstanceOf(ConflictoError);

    const { results } = await testEnv.APPTS_DB.prepare("SELECT estado FROM citas WHERE id = ?")
      .bind(original.id)
      .all<{ estado: string }>();
    expect(results[0]?.estado).toBe("CONFIRMADA");
  });

  it("si Calendar falla en el nuevo slot, revierte y libera la cita pendiente", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValueOnce({ id: "gcal-evt-7" });
    vi.spyOn(calendar, "deleteEvent").mockResolvedValue(undefined);

    const inicioOriginal = "2026-09-10T13:00:00.000Z";
    const inicioNuevo = "2026-09-10T15:00:00.000Z";
    const original = await crearCita(env as any, slot(inicioOriginal), paciente, "web");
    expect(original.estado).toBe("CONFIRMADA");

    vi.spyOn(calendar, "createEvent").mockRejectedValueOnce(new Error("Calendar caido"));

    await expect(
      reprogramar(env as any, original.id, slot(inicioNuevo), "secretaria")
    ).rejects.toThrow("REPROGRAMACION_NO_CONFIRMADA");

    const { results } = await testEnv.APPTS_DB
      .prepare("SELECT inicio, estado FROM citas WHERE inicio IN (?, ?) ORDER BY inicio")
      .bind(inicioOriginal, inicioNuevo)
      .all<{ inicio: string; estado: string }>();

    expect(results).toEqual([
      { inicio: inicioOriginal, estado: "CONFIRMADA" },
      { inicio: inicioNuevo, estado: "CANCELADA" },
    ]);
  });
});
