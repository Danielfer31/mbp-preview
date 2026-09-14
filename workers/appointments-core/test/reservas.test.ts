import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { crearReserva } from "../src/core/reservas";
import type { CrearReservaInput } from "../src/types";
import { testEnv } from "./test-env";

function input(overrides: Partial<CrearReservaInput> = {}): CrearReservaInput {
  return {
    profesionalId: 1,
    servicioId: 1,
    inicio: "2026-10-13T13:00:00.000Z",
    fin: "2026-10-13T13:45:00.000Z",
    acudienteNombre: "Ana Perez",
    menorNombre: "Sofia Perez",
    contacto: "+573001234567",
    ...overrides,
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("crearReserva", () => {
  it("stores only HMAC and ciphertext for a linked WhatsApp number", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-reserva-1" });

    const reserva = await crearReserva(testEnv, input(), "whatsapp");

    expect(reserva.contactoHmac).toBeTruthy();
    expect(reserva.contactoCifrado).toBeTruthy();
    expect(reserva.contactoHmac).not.toContain("57300");
    expect(reserva.contactoCifrado).not.toContain("57300");
  });

  it("does not confirm when Calendar event creation fails", async () => {
    vi.spyOn(calendar, "createEvent").mockRejectedValue(new Error("unavailable"));

    await expect(
      crearReserva(
        testEnv,
        input({
          inicio: "2026-10-14T13:00:00.000Z",
          fin: "2026-10-14T13:45:00.000Z",
        }),
        "web"
      )
    ).rejects.toMatchObject({ code: "CALENDAR_UNAVAILABLE" });

    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado FROM reservas WHERE inicio = ?")
      .bind("2026-10-14T13:00:00.000Z")
      .first<{ estado: string }>();
    expect(row?.estado).toBe("PENDIENTE");
  });
});
