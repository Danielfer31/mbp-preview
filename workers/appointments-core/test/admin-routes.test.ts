import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { reprogramarReserva } from "../src/core/reservas";
import { handleAdminRequest } from "../src/http/admin-routes";
import { ConflictoError } from "../src/types";
import { testEnv } from "./test-env";

function base64Url(bytes: ArrayBuffer | string): string {
  const data = typeof bytes === "string" ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
  let binary = "";
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Firma un Access JWT real con un par de llaves generado para la prueba, y devuelve tambien el
// JWK publico (con el mismo kid) para que el test sirva como respuesta de /cdn-cgi/access/certs.
// Ejercita `verifyAccessJwt` de verdad en vez de saltarselo, igual que el resto de esta suite
// ejercita el resto de admin-routes.ts contra D1 real.
async function buildAccessJwt(email: string): Promise<{ jwt: string; jwk: JsonWebKey }> {
  const keyPair = (await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  )) as CryptoKeyPair;
  const kid = "test-kid";
  const jwk = (await crypto.subtle.exportKey("jwk", keyPair.publicKey)) as JsonWebKey;
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT", kid };
  const claims = {
    iss: `https://${testEnv.ACCESS_TEAM_DOMAIN}/`,
    aud: testEnv.ACCESS_AUDIENCE,
    email,
    exp: now + 3600,
    nbf: now - 60,
  };
  const unsigned = `${base64Url(JSON.stringify(header))}.${base64Url(JSON.stringify(claims))}`;
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    keyPair.privateKey,
    new TextEncoder().encode(unsigned)
  );
  return { jwt: `${unsigned}.${base64Url(signature)}`, jwk: { ...jwk, kid } as JsonWebKey };
}

function mockAccessCerts(jwk: JsonWebKey): void {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.includes("/cdn-cgi/access/certs")) {
      return new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
    }
    throw new Error(`fetch inesperado en el test: ${url}`);
  });
}

async function insertReservaCanceladaPorSync(opts: {
  id: string;
  referencia: string;
  inicio: string;
  purgarEn: string;
  canceladaPorSync: 0 | 1;
}): Promise<void> {
  await testEnv.APPTS_DB.prepare(
    `INSERT INTO reservas (
      id, referencia, profesional_id, servicio_id, inicio, fin, estado,
      acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
      contacto_expira_en, purgar_en, gcal_event_id, canal, creada_en, cancelada_por_sync
    ) VALUES (?, ?, 1, 1, ?, ?, 'CANCELADA', 'Ana Perez', 'Sofia Perez', NULL, NULL, NULL, ?, ?, 'web', ?, ?)`
  )
    .bind(
      opts.id,
      opts.referencia,
      opts.inicio,
      new Date(Date.parse(opts.inicio) + 45 * 60_000).toISOString(),
      opts.purgarEn,
      `gcal-${opts.id}`,
      "2026-10-01T13:00:00.000Z",
      opts.canceladaPorSync
    )
    .run();
}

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

afterEach(() => {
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

describe("GET /admin/reservas/canceladas-por-sync", () => {
  it("devuelve 401 sin Access igual que las demas rutas de /admin", async () => {
    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas/canceladas-por-sync"),
      testEnv
    );

    expect(response.status).toBe(401);
  });

  it("devuelve las reservas con cancelada_por_sync=1 y purgar_en en el futuro, sin campos de contacto", async () => {
    await insertReservaCanceladaPorSync({
      id: "sync-admin-visible",
      referencia: "REF-SYNC-VISIBLE",
      inicio: "2026-11-05T13:00:00.000Z",
      purgarEn: "2099-01-01T00:00:00.000Z",
      canceladaPorSync: 1,
    });
    const { jwt, jwk } = await buildAccessJwt("secretaria@example.com");
    mockAccessCerts(jwk);

    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas/canceladas-por-sync", {
        headers: { "Cf-Access-Jwt-Assertion": jwt },
      }),
      testEnv
    );
    const body = (await response.json()) as { reservas: unknown[] };

    expect(response.status).toBe(200);
    expect(body.reservas).toEqual([
      {
        id: "sync-admin-visible",
        referencia: "REF-SYNC-VISIBLE",
        inicio: "2026-11-05T13:00:00.000Z",
        fin: "2026-11-05T13:45:00.000Z",
        estado: "CANCELADA",
        acudienteNombre: "Ana Perez",
        menorNombre: "Sofia Perez",
        servicio: expect.any(String),
      },
    ]);
  });

  it("no devuelve una reserva con cancelada_por_sync=1 cuya purgar_en ya paso", async () => {
    await insertReservaCanceladaPorSync({
      id: "sync-admin-purgada",
      referencia: "REF-SYNC-PURGADA",
      inicio: "2026-11-06T13:00:00.000Z",
      purgarEn: "2000-01-01T00:00:00.000Z",
      canceladaPorSync: 1,
    });
    const { jwt, jwk } = await buildAccessJwt("secretaria@example.com");
    mockAccessCerts(jwk);

    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas/canceladas-por-sync", {
        headers: { "Cf-Access-Jwt-Assertion": jwt },
      }),
      testEnv
    );
    const body = (await response.json()) as { reservas: Array<{ id: string }> };

    expect(body.reservas.some((reserva) => reserva.id === "sync-admin-purgada")).toBe(false);
  });

  it("no devuelve una reserva cancelada por /admin (cancelada_por_sync=0)", async () => {
    await insertReservaCanceladaPorSync({
      id: "sync-admin-manual",
      referencia: "REF-SYNC-MANUAL",
      inicio: "2026-11-07T13:00:00.000Z",
      purgarEn: "2099-01-01T00:00:00.000Z",
      canceladaPorSync: 0,
    });
    const { jwt, jwk } = await buildAccessJwt("secretaria@example.com");
    mockAccessCerts(jwk);

    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas/canceladas-por-sync", {
        headers: { "Cf-Access-Jwt-Assertion": jwt },
      }),
      testEnv
    );
    const body = (await response.json()) as { reservas: Array<{ id: string }> };

    expect(body.reservas.some((reserva) => reserva.id === "sync-admin-manual")).toBe(false);
  });
});
