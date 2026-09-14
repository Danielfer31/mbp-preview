import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { reprogramarReserva } from "../src/core/reservas";
import { handleAdminRequest } from "../src/http/admin-routes";
import { ConflictoError } from "../src/types";
import { testEnv } from "./test-env";

async function insertReservation(id: string, reference: string, start: string): Promise<void> {
  await testEnv.APPTS_DB
    .prepare(
      `INSERT INTO reservas (
        id, referencia, profesional_id, servicio_id, inicio, fin, estado,
        acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
        contacto_expira_en, purgar_en, gcal_event_id, canal, creada_en
      ) VALUES (?, ?, 1, 1, ?, ?, 'CONFIRMADA', 'Ana Perez', 'Sofia Perez', NULL, NULL, NULL, ?, ?, 'web', ?)`
    )
    .bind(
      id,
      reference,
      start,
      new Date(Date.parse(start) + 45 * 60_000).toISOString(),
      "2026-10-30T13:00:00.000Z",
      `gcal-${id}`,
      "2026-10-01T13:00:00.000Z"
    )
    .run();
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("rutas protegidas de secretaria", () => {
  it("returns 401 for an admin route without a verified Access identity", async () => {
    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas"),
      testEnv
    );

    expect(response.status).toBe(401);
  });

  it("returns 401 for a malformed Access JWT", async () => {
    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas", {
        headers: { "Cf-Access-Jwt-Assertion": "not-a-jwt" },
      }),
      testEnv
    );

    expect(response.status).toBe(401);
  });

  it("rejects a reprogramming destination already occupied by another reservation", async () => {
    await insertReservation("admin-current", "ADMIN-CURRENT", "2026-10-30T13:00:00.000Z");
    await insertReservation("admin-destination", "ADMIN-DESTINATION", "2026-10-30T14:00:00.000Z");
    const updateEvent = vi.spyOn(calendar, "updateEvent");

    await expect(
      reprogramarReserva(testEnv, "admin-current", "2026-10-30T14:00:00.000Z")
    ).rejects.toBeInstanceOf(ConflictoError);

    expect(updateEvent).not.toHaveBeenCalled();
  });

  it("moves Calendar and D1 together for a confirmed reservation", async () => {
    await insertReservation("admin-success", "ADMIN-SUCCESS", "2026-11-01T13:00:00.000Z");
    const updateEvent = vi.spyOn(calendar, "updateEvent").mockResolvedValue(undefined);

    const reservation = await reprogramarReserva(
      testEnv,
      "admin-success",
      "2026-11-01T14:00:00.000Z"
    );
    const row = await testEnv.APPTS_DB
      .prepare("SELECT inicio, fin FROM reservas WHERE id = ?")
      .bind("admin-success")
      .first<{ inicio: string; fin: string }>();

    expect(reservation.inicio).toBe("2026-11-01T14:00:00.000Z");
    expect(row).toEqual({ inicio: "2026-11-01T14:00:00.000Z", fin: "2026-11-01T14:45:00.000Z" });
    expect(updateEvent).toHaveBeenCalledWith(
      testEnv,
      testEnv.GOOGLE_CALENDAR_ID,
      "gcal-admin-success",
      expect.objectContaining({
        startISO: "2026-11-01T14:00:00.000Z",
        endISO: "2026-11-01T14:45:00.000Z",
      })
    );
  });
});
