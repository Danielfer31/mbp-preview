import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { protegerContacto } from "../src/core/contact";
import { procesarMensaje } from "../src/whatsapp/fsm";
import { testEnv } from "./test-env";

async function insertLinkedReservation(
  id: string,
  reference: string,
  phone: string,
  start: string
): Promise<void> {
  const protectedContact = await protegerContacto(
    phone,
    testEnv.CONTACT_HMAC_KEY,
    testEnv.CONTACT_ENCRYPTION_KEY,
    "2027-01-01T00:00:00.000Z"
  );
  await testEnv.APPTS_DB
    .prepare(
      `INSERT INTO reservas (
        id, referencia, profesional_id, servicio_id, inicio, fin, estado,
        acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
        contacto_expira_en, purgar_en, gcal_event_id, canal, creada_en
      ) VALUES (?, ?, 1, 1, ?, ?, 'CONFIRMADA', ?, ?, ?, ?, ?, ?, ?, 'whatsapp', ?)`
    )
    .bind(
      id,
      reference,
      start,
      new Date(Date.parse(start) + 45 * 60_000).toISOString(),
      "Ana Perez",
      "Sofia Perez",
      protectedContact.hmac,
      protectedContact.ciphertext,
      protectedContact.expiraEn,
      "2027-01-01T00:00:00.000Z",
      `gcal-${id}`,
      "2026-12-01T00:00:00.000Z"
    )
    .run();
}

async function insertUnlinkedReservation(
  id: string,
  reference: string,
  start: string
): Promise<void> {
  await testEnv.APPTS_DB
    .prepare(
      `INSERT INTO reservas (
        id, referencia, profesional_id, servicio_id, inicio, fin, estado,
        acudiente_nombre, menor_nombre, purgar_en, gcal_event_id, canal, creada_en
      ) VALUES (?, ?, 1, 1, ?, ?, 'CONFIRMADA', ?, ?, ?, ?, 'web', ?)`
    )
    .bind(
      id,
      reference,
      start,
      new Date(Date.parse(start) + 45 * 60_000).toISOString(),
      "Ana Perez",
      "Sofia Perez",
      "2027-01-01T00:00:00.000Z",
      `gcal-${id}`,
      "2026-12-01T00:00:00.000Z"
    )
    .run();
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("FSM administrativa de WhatsApp", () => {
  it("replies with the booking details (service, time, reference) when linking a web reservation", async () => {
    await insertUnlinkedReservation("wa-reserva-link", "REF-LINK-1", "2026-12-18T13:30:00.000Z");
    const token = "handoff-token-link-1";
    await testEnv.APPTS_KV.put(`handoff:${await sha256Hex(token)}`, "wa-reserva-link");

    const response = await procesarMensaje(testEnv, "+573005551234", {
      id: "wamid-vincular",
      type: "text",
      text: `VINCULAR:${token}`,
    });

    expect(response[0]?.text).toContain("Consulta Pediatrica General");
    expect(response[0]?.text).toContain("REF-LINK-1");
    expect(response[0]?.text).toMatch(/MIS_CITAS/);

    const row = await testEnv.APPTS_DB
      .prepare("SELECT contacto_hmac FROM reservas WHERE id = ?")
      .bind("wa-reserva-link")
      .first<{ contacto_hmac: string | null }>();
    expect(row?.contacto_hmac).toBeTruthy();
  });


  it("does not allow one WhatsApp number to cancel another number's reservation", async () => {
    const owner = await protegerContacto(
      "+573001234567",
      testEnv.CONTACT_HMAC_KEY,
      testEnv.CONTACT_ENCRYPTION_KEY,
      "2026-10-20T13:45:00.000Z"
    );
    await testEnv.APPTS_DB
      .prepare(
        `INSERT INTO reservas (
          id, referencia, profesional_id, servicio_id, inicio, fin, estado,
          acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
          contacto_expira_en, purgar_en, canal, creada_en
        ) VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMADA', ?, ?, ?, ?, ?, ?, 'whatsapp', ?)`
      )
      .bind(
        "wa-reserva-other",
        "REF-OTHER",
        1,
        1,
        "2026-10-19T13:00:00.000Z",
        "2026-10-19T13:45:00.000Z",
        "Ana Perez",
        "Sofia Perez",
        owner.hmac,
        owner.ciphertext,
        owner.expiraEn,
        owner.expiraEn,
        "2026-10-12T13:00:00.000Z"
      )
      .run();

    const response = await procesarMensaje(testEnv, "+573009999999", {
      id: "wamid-cancel-other",
      type: "text",
      text: "CANCELAR REF-OTHER",
    });
    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado FROM reservas WHERE id = ?")
      .bind("wa-reserva-other")
      .first<{ estado: string }>();

    expect(response[0]?.text).toMatch(/no encontramos/i);
    expect(row?.estado).toBe("CONFIRMADA");
  });

  it("routes clinical-looking free text to a neutral human handoff without storing it", async () => {
    const response = await procesarMensaje(testEnv, "+573001234567", {
      id: "wamid-clinical",
      type: "text",
      text: "Mi hijo tiene fiebre y dificultad para respirar",
    });

    expect(response[0]?.text).toMatch(/persona|humana|clínic/i);
    const stored = await testEnv.APPTS_KV.get("session:573001234567");
    expect(stored).toBeNull();
  });

  it("completes a WhatsApp booking only after an explicit confirmation", async () => {
    vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-wa-booking" });

    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-1",
      type: "text",
      text: "AGENDAR",
    });
    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-2",
      type: "text",
      text: "1",
    });
    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-3",
      type: "text",
      text: "2026-12-15",
    });
    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-4",
      type: "text",
      text: "1",
    });
    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-5",
      type: "text",
      text: "Ana Perez",
    });
    await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-6",
      type: "text",
      text: "Sofia Perez",
    });
    const response = await procesarMensaje(testEnv, "573001111111", {
      id: "wa-booking-7",
      type: "text",
      text: "CONFIRMAR",
    });

    expect(response[0]?.text).toMatch(/reserva confirmada/i);
    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado, contacto_hmac FROM reservas WHERE gcal_event_id = ?")
      .bind("gcal-wa-booking")
      .first<{ estado: string; contacto_hmac: string | null }>();
    expect(row?.estado).toBe("CONFIRMADA");
    expect(row?.contacto_hmac).toBeTruthy();
  });

  it("cancels only after a second confirmation and Calendar deletion", async () => {
    await insertLinkedReservation(
      "wa-cancel-confirm",
      "REF-CANCEL-CONFIRM",
      "+573002222222",
      "2026-12-16T13:00:00.000Z"
    );
    const deleteEvent = vi.spyOn(calendar, "deleteEvent").mockResolvedValue(undefined);

    const pending = await procesarMensaje(testEnv, "573002222222", {
      id: "wa-cancel-1",
      type: "text",
      text: "CANCELAR REF-CANCEL-CONFIRM",
    });
    expect(pending[0]?.text).toMatch(/CONFIRMAR/i);

    const response = await procesarMensaje(testEnv, "573002222222", {
      id: "wa-cancel-2",
      type: "text",
      text: "CONFIRMAR",
    });
    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado FROM reservas WHERE id = ?")
      .bind("wa-cancel-confirm")
      .first<{ estado: string }>();

    expect(response[0]?.text).toMatch(/cancelada/i);
    expect(row?.estado).toBe("CANCELADA");
    expect(deleteEvent).toHaveBeenCalledWith(
      testEnv,
      testEnv.GOOGLE_CALENDAR_ID,
      "gcal-wa-cancel-confirm"
    );
  });

  it("keeps the original reservation when a WhatsApp reprogramming destination is occupied", async () => {
    await insertLinkedReservation(
      "wa-reprogram-source",
      "REF-REPROGRAM-SOURCE",
      "+573003333333",
      "2026-12-17T13:00:00.000Z"
    );
    await insertLinkedReservation(
      "wa-reprogram-destination",
      "REF-REPROGRAM-DESTINATION",
      "+573003333333",
      "2026-12-17T14:00:00.000Z"
    );
    const updateEvent = vi.spyOn(calendar, "updateEvent");

    await procesarMensaje(testEnv, "573003333333", {
      id: "wa-reprogram-1",
      type: "text",
      text: "REPROGRAMAR REF-REPROGRAM-SOURCE",
    });
    await procesarMensaje(testEnv, "573003333333", {
      id: "wa-reprogram-2",
      type: "text",
      text: "2026-12-17 09:00",
    });
    const response = await procesarMensaje(testEnv, "573003333333", {
      id: "wa-reprogram-3",
      type: "text",
      text: "CONFIRMAR",
    });
    const row = await testEnv.APPTS_DB
      .prepare("SELECT estado, inicio FROM reservas WHERE id = ?")
      .bind("wa-reprogram-source")
      .first<{ estado: string; inicio: string }>();

    expect(response[0]?.text).toMatch(/disponible|vigente|ocupado/i);
    expect(row).toEqual({ estado: "CONFIRMADA", inicio: "2026-12-17T13:00:00.000Z" });
    expect(updateEvent).not.toHaveBeenCalled();
  });
});
