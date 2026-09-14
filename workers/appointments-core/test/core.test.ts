import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { env } from "cloudflare:test";
import * as calendar from "../src/calendar/client";
import { crearCita, cancelar, reprogramar } from "../src/core/appointments-core";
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
});
