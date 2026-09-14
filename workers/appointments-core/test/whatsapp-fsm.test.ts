import { describe, expect, it } from "vitest";
import { protegerContacto } from "../src/core/contact";
import { procesarMensaje } from "../src/whatsapp/fsm";
import { testEnv } from "./test-env";

describe("FSM administrativa de WhatsApp", () => {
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
});
