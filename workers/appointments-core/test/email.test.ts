import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendBookingConfirmation } from "../src/email/client";
import { testEnv } from "./test-env";

beforeEach(() => {
  vi.restoreAllMocks();
});

function input(overrides: Partial<Parameters<typeof sendBookingConfirmation>[1]> = {}) {
  return {
    to: "pachecomartelomaria@gmail.com",
    servicioNombre: "Consulta Pediatrica General",
    referencia: "ABCD1234EFGH5678",
    acudienteNombre: "Ana Perez",
    menorNombre: "Sofia Perez",
    inicioISO: "2026-12-11T13:30:00.000Z",
    finISO: "2026-12-11T14:15:00.000Z",
    timeZone: "America/Bogota",
    ...overrides,
  };
}

describe("sendBookingConfirmation", () => {
  it("posts to the Resend API with the booking details and the service API key", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }));

    await sendBookingConfirmation(testEnv, input());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.headers).toMatchObject({
      Authorization: `Bearer ${testEnv.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    });
    const body = JSON.parse(init?.body as string);
    expect(body.to).toBe("pachecomartelomaria@gmail.com");
    expect(body.subject).toContain("ABCD1234EFGH5678");
    expect(body.html).toContain("Ana Perez");
    expect(body.html).toContain("Sofia Perez");
  });

  it("escapes HTML in guardian/minor names before interpolating", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));

    await sendBookingConfirmation(
      testEnv,
      input({ acudienteNombre: '<img src=x onerror=alert(1)>' })
    );

    const body = JSON.parse(
      (vi.mocked(fetch).mock.calls[0][1]?.body as string) ?? "{}"
    );
    expect(body.html).not.toContain("<img");
    expect(body.html).toContain("&lt;img");
  });

  it("throws when Resend responds with a non-OK status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("invalid api key", { status: 401 })
    );

    await expect(sendBookingConfirmation(testEnv, input())).rejects.toThrow(/401/);
  });
});
