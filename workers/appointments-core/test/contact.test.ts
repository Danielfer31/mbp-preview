import { describe, expect, it } from "vitest";
import {
  descifrarContacto,
  normalizarContacto,
  protegerContacto,
} from "../src/core/contact";

const encryptionKey = "QUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUE=";

describe("contacto efímero", () => {
  it("normalizes a Colombian WhatsApp number to E.164", () => {
    expect(normalizarContacto("+57 300-123-4567")).toBe("+573001234567");
  });

  it("protects a contact with deterministic HMAC and reversible ciphertext", async () => {
    const first = await protegerContacto(
      "+57 300-123-4567",
      "hmac-secret",
      encryptionKey,
      "2026-10-20T13:45:00.000Z"
    );
    const second = await protegerContacto(
      "+573001234567",
      "hmac-secret",
      encryptionKey,
      "2026-10-20T13:45:00.000Z"
    );

    expect(first.hmac).toBe(second.hmac);
    expect(first.ciphertext).not.toBe(second.ciphertext);
    expect(await descifrarContacto(first.ciphertext, encryptionKey)).toBe(
      "+573001234567"
    );
  });
});
