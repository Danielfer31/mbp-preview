import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import * as email from "../src/email/client";
import { crearReserva } from "../src/core/reservas";
import type { CrearReservaInput } from "../src/types";
import { testEnv } from "./test-env";

function input(overrides: Partial<CrearReservaInput> = {}): CrearReservaInput {
  return {
    profesionalId: 1,
    servicioId: 1,
    inicio: "2026-10-13T13:30:00.000Z",
    fin: "2026-10-13T14:15:00.000Z",
    acudienteNombre: "Ana Perez",
    menorNombre: "Sofia Perez",
    contacto: "+573001234567",
    ...overrides,
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
  vi.spyOn(email, "sendBookingConfirmation").mockResolvedValue(undefined);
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
          inicio: "2026-10-14T19:00:00.000Z",
          fin: "2026-10-14T19:45:00.000Z",
        }),
        "web"
      )
    ).rejects.toMatchObject({ code: "CALENDAR_UNAVAILABLE" });

    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado FROM reservas WHERE inicio = ?")
      .bind("2026-10-14T19:00:00.000Z")
      .first<{ estado: string }>();
    expect(row?.estado).toBe("PENDIENTE");
  });

  it("rejects a reservation outside the published schedule before retaining it", async () => {
    vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-out-of-hours" });

    const inicio = "2026-10-18T13:00:00.000Z";
    await expect(
      crearReserva(
        testEnv,
        input({ inicio, fin: "2026-10-18T13:45:00.000Z" }),
        "web"
      )
    ).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });

    const row = await testEnv.APPTS_DB
      .prepare("SELECT id FROM reservas WHERE inicio = ?")
      .bind(inicio)
      .first<{ id: string }>();
    expect(row).toBeNull();
  });

  it("sends a confirmation email to the doctor's calendar address once confirmed", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-reserva-email" });
    const emailSpy = vi.spyOn(email, "sendBookingConfirmation").mockResolvedValue(undefined);

    const reserva = await crearReserva(
      testEnv,
      input({
        inicio: "2026-10-20T13:30:00.000Z",
        fin: "2026-10-20T14:15:00.000Z",
      }),
      "web"
    );

    expect(emailSpy).toHaveBeenCalledTimes(1);
    expect(emailSpy).toHaveBeenCalledWith(
      testEnv,
      expect.objectContaining({
        to: testEnv.GOOGLE_CALENDAR_ID,
        referencia: reserva.referencia,
        acudienteNombre: "Ana Perez",
        menorNombre: "Sofia Perez",
      })
    );
  });

  it("confirms the reservation even if the confirmation email fails to send", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-reserva-email-fail" });
    vi.spyOn(email, "sendBookingConfirmation").mockRejectedValue(new Error("resend caido"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const reserva = await crearReserva(
      testEnv,
      input({
        inicio: "2026-10-23T13:30:00.000Z",
        fin: "2026-10-23T14:15:00.000Z",
      }),
      "web"
    );

    expect(reserva.estado).toBe("CONFIRMADA");
    expect(reserva.gcalEventId).toBe("gcal-reserva-email-fail");
  });
});
