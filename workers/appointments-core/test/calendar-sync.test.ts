import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listEventsSince } from "../src/calendar/client";
import { SyncTokenInvalidoError } from "../src/types";
import { testEnv } from "./test-env";

// Clave literal: es privada en calendar/client.ts (TOKEN_KV_KEY), no se exporta.
const ACCESS_TOKEN_KV_KEY = "google-calendar-access-token";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(async () => {
  await testEnv.APPTS_KV.put(ACCESS_TOKEN_KV_KEY, "fake-access-token");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("listEventsSince", () => {
  it("sin syncToken hace sincronizacion completa y devuelve nextSyncToken sin exigir cancelados", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        jsonResponse({ items: [{ id: "evt-1", status: "confirmed" }], nextSyncToken: "tok-1" })
      );

    const result = await listEventsSince(testEnv, "clinic@example.com");

    expect(result).toEqual({
      events: [{ id: "evt-1", status: "confirmed" }],
      nextSyncToken: "tok-1",
    });
    const requestUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(requestUrl.searchParams.has("syncToken")).toBe(false);
  });

  it("con syncToken valido devuelve solo los eventos de la respuesta, incluidos status:'cancelled'", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        jsonResponse({ items: [{ id: "evt-2", status: "cancelled" }], nextSyncToken: "tok-2" })
      );

    const result = await listEventsSince(testEnv, "clinic@example.com", "tok-previo");

    expect(result.events).toEqual([{ id: "evt-2", status: "cancelled" }]);
    const requestUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(requestUrl.searchParams.get("syncToken")).toBe("tok-previo");
  });

  it("recorre todas las paginas (nextPageToken) antes de devolver el nextSyncToken final", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        jsonResponse({ items: [{ id: "evt-a", status: "confirmed" }], nextPageToken: "page-2" })
      )
      .mockResolvedValueOnce(
        jsonResponse({ items: [{ id: "evt-b", status: "cancelled" }], nextSyncToken: "tok-final" })
      );

    const result = await listEventsSince(testEnv, "clinic@example.com", "tok-previo");

    expect(result).toEqual({
      events: [
        { id: "evt-a", status: "confirmed" },
        { id: "evt-b", status: "cancelled" },
      ],
      nextSyncToken: "tok-final",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondUrl = new URL(String(fetchMock.mock.calls[1][0]));
    expect(secondUrl.searchParams.get("pageToken")).toBe("page-2");
  });

  it("ante 410 Gone lanza SyncTokenInvalidoError", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("gone", { status: 410 }));

    await expect(
      listEventsSince(testEnv, "clinic@example.com", "tok-vencido")
    ).rejects.toBeInstanceOf(SyncTokenInvalidoError);
  });
});
