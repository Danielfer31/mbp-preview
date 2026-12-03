import { beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import worker from "../src/index";
import { testEnv } from "./test-env";

const origin = "https://doctora-maria-bernarda.pages.dev";

async function webhookSignature(body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(testEnv.WHATSAPP_APP_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `sha256=${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function reservationRequest(body: Record<string, unknown>, ip: string): Request {
  return new Request("https://api.example.test/reservas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      "CF-Connecting-IP": ip,
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(calendar, "freebusy").mockResolvedValue([]);
});

describe("API web de reservas", () => {
  it("rejects a web reservation without explicit consent", async () => {
    const response = await worker.fetch(
      reservationRequest(
        {
          servicioId: 1,
          inicio: "2026-10-15T13:00:00.000Z",
          acudienteNombre: "Ana Perez",
          menorNombre: "Sofia Perez",
          consentimiento: false,
        },
        "198.51.100.10"
      ),
      testEnv
    );

    expect(response.status).toBe(400);
  });

  it("returns a 15-minute WhatsApp handoff URL without putting names in it", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-http-1" });

    const response = await worker.fetch(
      reservationRequest(
        {
          servicioId: 1,
          inicio: "2026-10-16T13:30:00.000Z",
          acudienteNombre: "Ana Perez",
          menorNombre: "Sofia Perez",
          consentimiento: true,
        },
        "198.51.100.11"
      ),
      testEnv
    );
    const body = (await response.json()) as {
      reserva: { estado: string };
      whatsappHandoffUrl: string;
    };

    expect(response.status).toBe(201);
    expect(body.reserva.estado).toBe("CONFIRMADA");
    expect(body.whatsappHandoffUrl).not.toContain("Ana");
    expect(body.whatsappHandoffUrl).not.toContain("Sofia");
    expect(calendar.createEvent).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(String),
      expect.objectContaining({ summary: expect.not.stringContaining("Sofia") })
    );
  });

  it("rejects a request from an origin other than the official site", async () => {
    const request = reservationRequest(
      {
        servicioId: 1,
        inicio: "2026-10-17T13:00:00.000Z",
        acudienteNombre: "Ana Perez",
        menorNombre: "Sofia Perez",
        consentimiento: true,
      },
      "198.51.100.12"
    );
    request.headers.set("Origin", "https://evil.example");

    const response = await worker.fetch(request, testEnv);

    expect(response.status).toBe(403);
  });

  it("rejects malformed JSON before reaching the reservation core", async () => {
    const request = new Request("https://api.example.test/reservas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: origin,
        "CF-Connecting-IP": "198.51.100.13",
      },
      body: "{not-json",
    });

    const response = await worker.fetch(request, testEnv);

    expect(response.status).toBe(400);
  });

  it("returns a conflict when the same slot is submitted twice", async () => {
    vi.spyOn(calendar, "createEvent").mockResolvedValue({ id: "gcal-http-2" });
    const body = {
      servicioId: 1,
      inicio: "2026-10-19T19:00:00.000Z",
      acudienteNombre: "Ana Perez",
      menorNombre: "Sofia Perez",
      consentimiento: true,
    };

    const first = await worker.fetch(reservationRequest(body, "198.51.100.14"), testEnv);
    const second = await worker.fetch(reservationRequest(body, "198.51.100.15"), testEnv);

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
  });

  it("accepts a valid Meta webhook without a browser Origin header", async () => {
    const body = JSON.stringify({ entry: [] });
    const request = new Request("https://api.example.test/webhook/whatsapp", {
      method: "POST",
      headers: { "X-Hub-Signature-256": await webhookSignature(body) },
      body,
    });

    const response = await worker.fetch(request, testEnv);

    expect(response.status).toBe(200);
  });
});
