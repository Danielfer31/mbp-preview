import { beforeEach, describe, expect, it, vi } from "vitest";
import * as client from "../src/whatsapp/client";
import { protegerContacto } from "../src/core/contact";
import { enviarRecordatorios } from "../src/jobs/reminders";
import { testEnv } from "./test-env";

const fixedNow = new Date("2026-10-19T13:00:00.000Z");

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("recordatorios", () => {
  it("sends exactly one approved template to a linked reservation due in 24 hours", async () => {
    const protectedContact = await protegerContacto(
      "+573001234567",
      testEnv.CONTACT_HMAC_KEY,
      testEnv.CONTACT_ENCRYPTION_KEY,
      "2026-10-30T13:45:00.000Z"
    );
    await testEnv.APPTS_DB
      .prepare(
        `INSERT INTO reservas (
          id, referencia, profesional_id, servicio_id, inicio, fin, estado,
          acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
          contacto_expira_en, purgar_en, gcal_event_id, canal, creada_en
        ) VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMADA', ?, ?, ?, ?, ?, ?, ?, 'whatsapp', ?)`
      )
      .bind(
        "reminder-reserva-1",
        "REF-REMINDER-1",
        1,
        1,
        "2026-10-20T13:00:00.000Z",
        "2026-10-20T13:45:00.000Z",
        "Ana Perez",
        "Sofia Perez",
        protectedContact.hmac,
        protectedContact.ciphertext,
        protectedContact.expiraEn,
        "2026-10-30T13:45:00.000Z",
        "gcal-reminder-1",
        "2026-10-19T13:00:00.000Z"
      )
      .run();
    const sendTemplate = vi
      .spyOn(client, "sendWhatsAppTemplate")
      .mockResolvedValue(undefined);

    await enviarRecordatorios(testEnv, fixedNow);
    await enviarRecordatorios(testEnv, fixedNow);

    expect(sendTemplate).toHaveBeenCalledTimes(1);
    expect(sendTemplate).toHaveBeenCalledWith(
      testEnv,
      "+573001234567",
      expect.any(String),
      expect.arrayContaining(["Consulta Pediatrica General", "REF-REMINDER-1"])
    );
  });
});
