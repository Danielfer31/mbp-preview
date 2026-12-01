import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as calendar from "../src/calendar/client";
import { listEventsSince } from "../src/calendar/client";
import * as calendarSyncJob from "../src/jobs/calendar-sync";
import { reconciliarCalendar } from "../src/jobs/calendar-sync";
import * as remindersJobs from "../src/jobs/reminders";
import { scheduled } from "../src/index";
import { SyncTokenInvalidoError } from "../src/types";
import { testEnv } from "./test-env";

// Clave literal: es privada en calendar/client.ts (TOKEN_KV_KEY), no se exporta.
const ACCESS_TOKEN_KV_KEY = "google-calendar-access-token";
// Clave literal: espejo de SYNC_TOKEN_KV_KEY en jobs/calendar-sync.ts, no se exporta.
const SYNC_TOKEN_KV_KEY = "google-calendar-sync-token";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

async function insertReserva(opts: {
  id: string;
  referencia: string;
  estado: "CONFIRMADA" | "CANCELADA" | "PENDIENTE";
  gcalEventId: string | null;
  inicio: string;
  canceladaPorSync?: boolean;
}): Promise<void> {
  // El indice parcial reservas_slot_activo exige inicio distinto por fila activa (mismo
  // profesional_id) — cada test pasa su propio `inicio` para no chocar con otras filas que la
  // suite ya insertó (el storage de D1 persiste entre los `it` de este archivo).
  const finMs = Date.parse(opts.inicio) + 45 * 60_000;
  await testEnv.APPTS_DB.prepare(
    `INSERT INTO reservas (
      id, referencia, profesional_id, servicio_id, inicio, fin, estado,
      acudiente_nombre, menor_nombre, contacto_hmac, contacto_cifrado,
      contacto_expira_en, purgar_en, gcal_event_id, canal, creada_en, cancelada_por_sync
    ) VALUES (?, ?, 1, 1, ?, ?, ?, 'Ana Perez', 'Sofia Perez', NULL, NULL, NULL, ?, ?, 'web', ?, ?)`
  )
    .bind(
      opts.id,
      opts.referencia,
      opts.inicio,
      new Date(finMs).toISOString(),
      opts.estado,
      "2026-12-15T13:45:00.000Z",
      opts.gcalEventId,
      opts.inicio,
      opts.canceladaPorSync ? 1 : 0
    )
    .run();
}

async function getReservaEstado(
  id: string
): Promise<{ estado: string; cancelada_por_sync: number } | null> {
  const row = await testEnv.APPTS_DB.prepare(
    "SELECT estado, cancelada_por_sync FROM reservas WHERE id = ?"
  )
    .bind(id)
    .first<{ estado: string; cancelada_por_sync: number }>();
  return row ?? null;
}

async function countAuditoria(accion: string, entidadId: string): Promise<number> {
  const row = await testEnv.APPTS_DB.prepare(
    "SELECT COUNT(*) AS n FROM auditoria WHERE accion = ? AND entidad_id = ?"
  )
    .bind(accion, entidadId)
    .first<{ n: number }>();
  return row?.n ?? 0;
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

describe("reconciliarCalendar", () => {
  it("primer arranque (sin syncToken en KV) no cancela ninguna reserva existente", async () => {
    await insertReserva({
      id: "sync-baseline",
      referencia: "REF-BASELINE",
      estado: "CONFIRMADA",
      gcalEventId: "evt-baseline",
      inicio: "2026-11-01T13:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [{ id: "evt-baseline", status: "cancelled" }],
      nextSyncToken: "tok-primera-corrida",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(resultado).toEqual({ canceladas: 0, tokenReseteado: false });
    expect(await getReservaEstado("sync-baseline")).toEqual({
      estado: "CONFIRMADA",
      cancelada_por_sync: 0,
    });
    expect(await testEnv.APPTS_KV.get(SYNC_TOKEN_KV_KEY)).toBe("tok-primera-corrida");
  });

  it("un evento cancelado con reserva CONFIRMADA correspondiente la marca CANCELADA y cancelada_por_sync=1", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    await insertReserva({
      id: "sync-cancela",
      referencia: "REF-CANCELA",
      estado: "CONFIRMADA",
      gcalEventId: "evt-cancela",
      inicio: "2026-11-02T13:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [{ id: "evt-cancela", status: "cancelled" }],
      nextSyncToken: "tok-nuevo",
    });

    // `now` anterior al `inicio` de la reserva: todavia no paso la cita.
    const resultado = await reconciliarCalendar(testEnv, new Date("2026-10-15T00:00:00.000Z"));

    expect(resultado).toEqual({ canceladas: 1, tokenReseteado: false });
    expect(await getReservaEstado("sync-cancela")).toEqual({
      estado: "CANCELADA",
      cancelada_por_sync: 1,
    });
    expect(await countAuditoria("CANCELAR_POR_SYNC", "sync-cancela")).toBe(1);
  });

  it("un evento cancelado sin reserva CONFIRMADA correspondiente no escribe nada y no rompe", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [{ id: "evt-desconocido", status: "cancelled" }],
      nextSyncToken: "tok-nuevo",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(resultado).toEqual({ canceladas: 0, tokenReseteado: false });
  });

  it("un evento cancelado de una reserva que ya estaba CANCELADA no vuelve a auditar", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    await insertReserva({
      id: "sync-ya-cancelada",
      referencia: "REF-YA-CANCELADA",
      estado: "CANCELADA",
      gcalEventId: "evt-ya-cancelada",
      inicio: "2026-11-03T13:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [{ id: "evt-ya-cancelada", status: "cancelled" }],
      nextSyncToken: "tok-nuevo",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(resultado).toEqual({ canceladas: 0, tokenReseteado: false });
    expect(await getReservaEstado("sync-ya-cancelada")).toEqual({
      estado: "CANCELADA",
      cancelada_por_sync: 0,
    });
    expect(await countAuditoria("CANCELAR_POR_SYNC", "sync-ya-cancelada")).toBe(0);
  });

  it("ante SyncTokenInvalidoError borra el KV, audita RESET_SYNC_TOKEN y no cancela nada", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-vencido");
    vi.spyOn(calendar, "listEventsSince").mockRejectedValue(new SyncTokenInvalidoError());

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(resultado).toEqual({ canceladas: 0, tokenReseteado: true });
    expect(await testEnv.APPTS_KV.get(SYNC_TOKEN_KV_KEY)).toBeNull();
    expect(await countAuditoria("RESET_SYNC_TOKEN", testEnv.GOOGLE_CALENDAR_ID)).toBe(1);
  });

  it("guarda el nextSyncToken en KV al terminar una corrida exitosa", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [],
      nextSyncToken: "tok-recien-guardado",
    });

    await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(await testEnv.APPTS_KV.get(SYNC_TOKEN_KV_KEY)).toBe("tok-recien-guardado");
  });

  // Hallazgos de la revision final (Important #1 y #2): sin filtro de fecha, una cita ya
  // atendida que la doctora borra de Calendar al ordenar su agenda terminaba en la cola de la
  // secretaria como si fuera una cancelacion reciente.
  it("un evento cancelado de una cita que ya paso no la marca cancelada", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    await insertReserva({
      id: "sync-pasada",
      referencia: "REF-PASADA",
      estado: "CONFIRMADA",
      gcalEventId: "evt-pasada",
      inicio: "2026-01-01T13:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [{ id: "evt-pasada", status: "cancelled" }],
      nextSyncToken: "tok-nuevo",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-11-10T00:00:00.000Z"));

    expect(resultado.canceladas).toBe(0);
    expect(await getReservaEstado("sync-pasada")).toEqual({
      estado: "CONFIRMADA",
      cancelada_por_sync: 0,
    });
  });

  // Hallazgo de la revision final (Important #2): el SELECT-luego-UPDATE sin comprobar cuantas
  // filas cambiaron podia auditar dos veces el mismo evento (dos corridas superpuestas, o el
  // mismo evento repetido en una respuesta paginada).
  it("el mismo evento cancelado repetido en la respuesta no se audita dos veces", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    await insertReserva({
      id: "sync-duplicado",
      referencia: "REF-DUPLICADO",
      estado: "CONFIRMADA",
      gcalEventId: "evt-duplicado",
      inicio: "2026-11-08T13:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [
        { id: "evt-duplicado", status: "cancelled" },
        { id: "evt-duplicado", status: "cancelled" },
      ],
      nextSyncToken: "tok-nuevo",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-10-15T00:00:00.000Z"));

    expect(resultado.canceladas).toBe(1);
    expect(await countAuditoria("CANCELAR_POR_SYNC", "sync-duplicado")).toBe(1);
  });

  // Hallazgo de la revision final (Important #3): antes se hacia un SELECT por evento recibido;
  // con muchos eventos cancelados en una sola corrida (p. ej. la doctora vacia un dia completo de
  // la agenda en Calendar) esto podia agotar el limite de consultas D1 del plan gratuito. Ahora
  // es una sola consulta de escritura para todo el lote.
  it("varios eventos cancelados en la misma corrida se procesan todos", async () => {
    await testEnv.APPTS_KV.put(SYNC_TOKEN_KV_KEY, "tok-anterior");
    await insertReserva({
      id: "sync-multi-1",
      referencia: "REF-MULTI-1",
      estado: "CONFIRMADA",
      gcalEventId: "evt-multi-1",
      inicio: "2026-11-09T13:00:00.000Z",
    });
    await insertReserva({
      id: "sync-multi-2",
      referencia: "REF-MULTI-2",
      estado: "CONFIRMADA",
      gcalEventId: "evt-multi-2",
      inicio: "2026-11-09T15:00:00.000Z",
    });
    vi.spyOn(calendar, "listEventsSince").mockResolvedValue({
      events: [
        { id: "evt-multi-1", status: "cancelled" },
        { id: "evt-multi-2", status: "cancelled" },
      ],
      nextSyncToken: "tok-nuevo",
    });

    const resultado = await reconciliarCalendar(testEnv, new Date("2026-10-15T00:00:00.000Z"));

    expect(resultado.canceladas).toBe(2);
    expect(await getReservaEstado("sync-multi-1")).toEqual({
      estado: "CANCELADA",
      cancelada_por_sync: 1,
    });
    expect(await getReservaEstado("sync-multi-2")).toEqual({
      estado: "CANCELADA",
      cancelada_por_sync: 1,
    });
  });
});

describe("scheduled()", () => {
  it("con controller.cron de sincronizacion llama reconciliarCalendar y no llama enviarRecordatorios/purgarReservas", async () => {
    const reconciliar = vi
      .spyOn(calendarSyncJob, "reconciliarCalendar")
      .mockResolvedValue({ canceladas: 0, tokenReseteado: false });
    const recordatorios = vi.spyOn(remindersJobs, "enviarRecordatorios").mockResolvedValue(0);
    const purga = vi.spyOn(remindersJobs, "purgarReservas").mockResolvedValue(0);

    await scheduled({ cron: "*/30 * * * *" } as ScheduledController, testEnv);

    expect(reconciliar).toHaveBeenCalledTimes(1);
    expect(recordatorios).not.toHaveBeenCalled();
    expect(purga).not.toHaveBeenCalled();
  });

  // Hallazgo de la revision final (Important #4): cualquier cron no reconocido caia en el "else"
  // y corria igual el job diario — si alguien cambia el intervalo en wrangler.toml sin tocar la
  // constante, la sincronizacion se apaga en silencio y el diario corre de mas.
  it("con controller.cron diario llama enviarRecordatorios y purgarReservas, no reconciliarCalendar", async () => {
    const reconciliar = vi
      .spyOn(calendarSyncJob, "reconciliarCalendar")
      .mockResolvedValue({ canceladas: 0, tokenReseteado: false });
    const recordatorios = vi.spyOn(remindersJobs, "enviarRecordatorios").mockResolvedValue(0);
    const purga = vi.spyOn(remindersJobs, "purgarReservas").mockResolvedValue(0);

    await scheduled({ cron: "0 5 * * *" } as ScheduledController, testEnv);

    expect(recordatorios).toHaveBeenCalledTimes(1);
    expect(purga).toHaveBeenCalledTimes(1);
    expect(reconciliar).not.toHaveBeenCalled();
  });

  it("con controller.cron desconocido no llama ningun job y lo audita", async () => {
    const reconciliar = vi
      .spyOn(calendarSyncJob, "reconciliarCalendar")
      .mockResolvedValue({ canceladas: 0, tokenReseteado: false });
    const recordatorios = vi.spyOn(remindersJobs, "enviarRecordatorios").mockResolvedValue(0);
    const purga = vi.spyOn(remindersJobs, "purgarReservas").mockResolvedValue(0);

    await scheduled({ cron: "*/99 * * * *" } as ScheduledController, testEnv);

    expect(reconciliar).not.toHaveBeenCalled();
    expect(recordatorios).not.toHaveBeenCalled();
    expect(purga).not.toHaveBeenCalled();
    expect(await countAuditoria("CRON_DESCONOCIDO", "*/99 * * * *")).toBe(1);
  });
});
