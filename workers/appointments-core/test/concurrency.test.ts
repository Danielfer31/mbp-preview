import { describe, it, expect, vi, beforeEach } from "vitest";
import { env } from "cloudflare:test";
import * as calendar from "../src/calendar/client";
import { crearCita } from "../src/core/appointments-core";
import { ConflictoError } from "../src/types";
import type { DatosPaciente, Slot } from "../src/types";

function slot(inicio: string): Slot {
  const fin = new Date(new Date(inicio).getTime() + 45 * 60_000).toISOString();
  return { profesionalId: 1, servicioId: 1, inicio, fin };
}

function paciente(i: number): DatosPaciente {
  return {
    acudienteNombre: `Acudiente ${i}`,
    menorNombre: `Menor ${i}`,
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
  // Aislar la prueba a la logica de retencion de D1 (Seccion 6) — Calendar siempre exitoso.
  vi.spyOn(calendar, "createEvent").mockImplementation(async () => ({
    id: `gcal-evt-${crypto.randomUUID()}`,
  }));
});

async function correrCarrera(n: number, inicioISO: string) {
  const objetivo = slot(inicioISO);
  const resultados = await Promise.allSettled(
    Array.from({ length: n }, (_, i) => crearCita(env as any, objetivo, paciente(i), "web"))
  );

  const confirmadas = resultados.filter(
    (r) => r.status === "fulfilled" && r.value.estado === "CONFIRMADA"
  );
  const conflictos = resultados.filter(
    (r) => r.status === "rejected" && r.reason instanceof ConflictoError
  );
  const otros = resultados.filter(
    (r) => r.status === "rejected" && !(r.reason instanceof ConflictoError)
  );

  return { confirmadas, conflictos, otros, resultados };
}

describe("cero doble reserva bajo prueba de concurrencia (puerta de salida Etapa 1)", () => {
  it("N=20 llamadas paralelas al mismo slot: exactamente 1 CONFIRMADA, 19 ConflictoError", async () => {
    const { confirmadas, conflictos, otros } = await correrCarrera(20, "2026-10-05T13:00:00.000Z");

    expect(otros).toHaveLength(0);
    expect(confirmadas).toHaveLength(1);
    expect(conflictos).toHaveLength(19);
  });

  it("N=100 llamadas paralelas al mismo slot: exactamente 1 CONFIRMADA, 99 ConflictoError", async () => {
    const { confirmadas, conflictos, otros } = await correrCarrera(100, "2026-10-06T13:00:00.000Z");

    expect(otros).toHaveLength(0);
    expect(confirmadas).toHaveLength(1);
    expect(conflictos).toHaveLength(99);
  });

  it("slots distintos no interfieren entre si (control negativo)", async () => {
    const [a, b] = await Promise.all([
      crearCita(env as any, slot("2026-10-07T13:00:00.000Z"), paciente(1), "web"),
      crearCita(env as any, slot("2026-10-07T15:00:00.000Z"), paciente(2), "web"),
    ]);
    expect(a.estado).toBe("CONFIRMADA");
    expect(b.estado).toBe("CONFIRMADA");
  });
});
