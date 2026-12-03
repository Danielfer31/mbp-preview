import { beforeEach, describe, expect, it, vi } from "vitest";
import * as fsm from "../src/whatsapp/fsm";
import * as client from "../src/whatsapp/client";
import { webhook } from "../src/whatsapp/webhook";
import { testEnv } from "./test-env";

const payload = JSON.stringify({
  entry: [
    {
      changes: [
        {
          value: {
            messages: [
              {
                from: "573001234567",
                id: "wamid-test-1",
                type: "text",
                text: { body: "AGENDAR" },
              },
            ],
          },
        },
      ],
    },
  ],
});

async function signature(body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `sha256=${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(client, "sendWhatsAppMessage").mockResolvedValue(undefined);
});

describe("webhook oficial de WhatsApp", () => {
  it("rejects an invalid X-Hub-Signature-256 before parsing the payload", async () => {
    const request = new Request("https://api.example.test/webhook/whatsapp", {
      method: "POST",
      headers: { "X-Hub-Signature-256": "sha256=bad" },
      body: payload,
    });

    const response = await webhook(request, testEnv);

    expect(response.status).toBe(401);
  });

  it("deduplicates a repeated Meta delivery by message id", async () => {
    const signed = await signature(payload, testEnv.WHATSAPP_APP_SECRET);
    const request = () =>
      new Request("https://api.example.test/webhook/whatsapp", {
        method: "POST",
        headers: { "X-Hub-Signature-256": signed },
        body: payload,
      });
    const processSpy = vi.spyOn(fsm, "procesarMensaje").mockResolvedValue([
      { to: "573001234567", text: "Selecciona una opción administrativa." },
    ]);

    expect((await webhook(request(), testEnv)).status).toBe(200);
    expect((await webhook(request(), testEnv)).status).toBe(200);
    expect(processSpy).toHaveBeenCalledTimes(1);
  });
});
