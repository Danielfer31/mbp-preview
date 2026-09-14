import { describe, expect, it } from "vitest";
import { protegerContacto } from "../src/core/contact";
import { purgarReservas } from "../src/jobs/reminders";
import { testEnv } from "./test-env";

describe("purga de reservas", () => {
  it("erases names, HMAC and ciphertext after the retention deadline", async () => {
    const protectedContact = await protegerContacto(
      "+573001234567",
      testEnv.CONTACT_HMAC_KEY,
      testEnv.CONTACT_ENCRYPTION_KEY,
      "2026-10-21T13:45:00.000Z"
    );
    await testEnv.APPTS_DB
      .prepare(
        `INSERT INTO reservas (
          id, referencia, profesional_id, servicio_id, inicio, fin, estado,
          acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
          contacto_expira_en, purgar_en, canal, creada_en
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        "purge-reserva-1",
        "REF-PURGE-1",
        1,
        1,
        "2026-10-20T13:00:00.000Z",
        "2026-10-20T13:45:00.000Z",
        "CONFIRMADA",
        "Ana Perez",
        "Sofia Perez",
        protectedContact.hmac,
        protectedContact.ciphertext,
        protectedContact.expiraEn,
        "2026-10-21T13:45:00.000Z",
        "web",
        "2026-10-19T13:00:00.000Z"
      )
      .run();

    await purgarReservas(testEnv, new Date("2026-10-30T00:00:00.000Z"));

    const row = await testEnv.APPTS_DB
      .prepare(
        `SELECT acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado
         FROM reservas WHERE id = ?`
      )
      .bind("purge-reserva-1")
      .first<{
        acudiente_nombre: string | null;
        menor_nombre: string | null;
        contacto_hmac: string | null;
        contacto_cifrado: string | null;
      }>();
    expect(row).toEqual({
      acudiente_nombre: null,
      menor_nombre: null,
      contacto_hmac: null,
      contacto_cifrado: null,
    });
  });

  it("keeps personal data for an unresolved PENDIENTE reservation", async () => {
    await testEnv.APPTS_DB
      .prepare(
        `INSERT INTO reservas (
          id, referencia, profesional_id, servicio_id, inicio, fin, estado,
          acudiente_nombre, menor_nombre, purgar_en, canal, creada_en
        ) VALUES (?, ?, ?, ?, ?, ?, 'PENDIENTE', ?, ?, ?, 'web', ?)`
      )
      .bind(
        "purge-pending-1",
        "REF-PENDING-1",
        1,
        1,
        "2026-10-20T14:00:00.000Z",
        "2026-10-20T14:45:00.000Z",
        "Ana Perez",
        "Sofia Perez",
        "2026-10-21T14:45:00.000Z",
        "2026-10-19T13:00:00.000Z"
      )
      .run();

    await purgarReservas(testEnv, new Date("2026-10-30T00:00:00.000Z"));

    const row = await testEnv.APPTS_DB
      .prepare("SELECT acudiente_nombre, menor_nombre FROM reservas WHERE id = ?")
      .bind("purge-pending-1")
      .first<{ acudiente_nombre: string | null; menor_nombre: string | null }>();
    expect(row).toEqual({ acudiente_nombre: "Ana Perez", menor_nombre: "Sofia Perez" });
  });
});
