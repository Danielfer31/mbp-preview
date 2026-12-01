import type { Env } from "../types";
import { SyncTokenInvalidoError } from "../types";
import * as calendar from "../calendar/client";
import { auditar } from "../core/appointments-core";

// Cursor de sincronizacion incremental con Calendar (spec 2026-12-01). Distinta de la clave de
// cache del token de acceso OAuth (TOKEN_KV_KEY, en calendar/client.ts): esta es un cursor sin
// TTL, no una credencial que vence.
const SYNC_TOKEN_KV_KEY = "google-calendar-sync-token";

export async function reconciliarCalendar(
  env: Env,
  now: Date
): Promise<{ canceladas: number; tokenReseteado: boolean }> {
  const syncTokenPrevio = await env.APPTS_KV.get(SYNC_TOKEN_KV_KEY);
  const esPrimerArranque = syncTokenPrevio === null;

  let resultado: { events: { id: string; status: string }[]; nextSyncToken: string };
  try {
    resultado = await calendar.listEventsSince(
      env,
      env.GOOGLE_CALENDAR_ID,
      syncTokenPrevio ?? undefined
    );
  } catch (err) {
    if (err instanceof SyncTokenInvalidoError) {
      // Nunca se asume "borrado" ante un token invalido (anti-goal de la spec): se resetea a
      // primer arranque y se audita el hueco para que quede visible, no en silencio.
      await env.APPTS_KV.delete(SYNC_TOKEN_KV_KEY);
      await auditar(env, "sync-calendar", "RESET_SYNC_TOKEN", env.GOOGLE_CALENDAR_ID);
      return { canceladas: 0, tokenReseteado: true };
    }
    throw err;
  }

  let canceladas = 0;
  // El primer arranque solo establece la linea base: jamas interpreta "sin historial" como
  // "todo lo anterior fue borrado" (anti-goal de la spec).
  if (!esPrimerArranque) {
    const idsCancelados = resultado.events
      .filter((evento) => evento.status === "cancelled")
      .map((evento) => evento.id);

    if (idsCancelados.length > 0) {
      // Una sola UPDATE...RETURNING para todo el lote, no un SELECT por evento: evita agotar el
      // limite de consultas D1 cuando se cancelan muchas citas en una corrida (revision final),
      // y al comprobar el cambio atomicamente evita auditar dos veces el mismo evento repetido
      // en la respuesta o una carrera con una cancelacion hecha por /admin.
      // `inicio > ?` evita marcar como cancelacion reciente una cita que ya paso (revision final).
      const { results } = await env.APPTS_DB
        .prepare(
          `UPDATE reservas SET estado = 'CANCELADA', cancelada_por_sync = 1
           WHERE estado = 'CONFIRMADA' AND inicio > ?
             AND gcal_event_id IN (SELECT value FROM json_each(?))
           RETURNING id`
        )
        .bind(now.toISOString(), JSON.stringify(idsCancelados))
        .all<{ id: string }>();

      for (const fila of results) {
        await auditar(env, "sync-calendar", "CANCELAR_POR_SYNC", fila.id);
        canceladas += 1;
      }
    }
  }

  // Cursor, no cache: se guarda sin TTL.
  await env.APPTS_KV.put(SYNC_TOKEN_KV_KEY, resultado.nextSyncToken);
  return { canceladas, tokenReseteado: false };
}
