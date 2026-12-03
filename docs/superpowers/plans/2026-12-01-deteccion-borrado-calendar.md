# Detección de borrado en Calendar — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que `appointments-core` se entere cuando alguien borra una cita directamente en Google Calendar (fuera de `/admin`), libere el cupo y lo muestre en una cola de solo lectura para que la secretaria decida si avisa al paciente.

**Architecture:** Un cron nuevo, separado del de recordatorios/purga, pide a la Calendar API solo los eventos cambiados desde la última corrida (`events.list` con `syncToken`, guardado en KV). Los eventos que vuelven con `status: "cancelled"` se cruzan contra `reservas` por `gcal_event_id`; si hay una reserva `CONFIRMADA` con ese id, se marca `CANCELADA` + `cancelada_por_sync = 1` y se audita. Un endpoint nuevo de solo lectura bajo `/admin` expone esas filas.

**Tech Stack:** TypeScript, Cloudflare Workers + D1 + KV, Vitest (`@cloudflare/vitest-pool-workers`), Google Calendar REST (fetch nativo, sin `googleapis`).

**Spec:** `docs/superpowers/specs/2026-12-01-deteccion-borrado-calendar-design.md` (aprobado 2026-12-01).

## Global Constraints

- Trabajar solo en `workers/appointments-core/` y `docs/`. No tocar `src/` del sitio Astro, `Consultorio Web/` ni `Consultorio Web V2/`.
- No modificar `src/core/appointments-core.ts` (`citas`/`crearCita`) — es código de una etapa anterior ya no usado por el webhook ni por `/admin`; esta feature trabaja exclusivamente sobre `reservas`.
- Nada de servicios de terceros nuevos ni costo recurrente (ADR-010). Sin dependencias nuevas de npm.
- El endpoint nuevo de `/admin` nunca descifra ni devuelve contacto (teléfono/correo) — mismos campos que `GET /admin/reservas` hoy (decisión 2026-12-01, sección 6 de la spec).
- Ante un token de sync inválido (`410`), nunca se asume "borrado": se resetea a primer arranque y se audita el hueco (`actor = 'sync-calendar'`, `accion = 'RESET_SYNC_TOKEN'`).
- `npm run build && npm test` desde `workers/appointments-core` es el gate de cada tarea; mostrar su salida como evidencia.
- Las pruebas corren contra D1 local real (`@cloudflare/vitest-pool-workers`), nunca contra un mock del motor SQL — mismo patrón que `test/purge.test.ts` y `test/admin-routes.test.ts`.

## Review Focus

1. Primer arranque sin `syncToken` previo en KV: no debe cancelar ninguna reserva existente, solo guardar la línea base (Task 1, Task 3).
2. Token de sync inválido (`410`): no cancela nada, resetea el KV y deja rastro en `auditoria` (Task 3).
3. Un evento `cancelled` sin ninguna reserva `CONFIRMADA` con ese `gcal_event_id` (no es nuestro, o ya estaba cancelada) no debe romper la corrida ni escribir nada (Task 3).
4. Una reserva ya `CANCELADA` (p. ej. por `/admin`) cuyo evento también aparece `cancelled` en la misma sincronización no se vuelve a auditar ni cambia de estado dos veces (Task 3).
5. Respuesta de `events.list` paginada (más de una página antes del `nextSyncToken` final): todas las páginas se procesan antes de guardar el token, para no perder cancelaciones de páginas intermedias (Task 1).

---

## File Structure

```
src/calendar/client.ts        # modificar: agregar listEventsSince()
src/types.ts                  # modificar: SyncTokenInvalidoError, Reserva.canceladaPorSync
src/jobs/calendar-sync.ts     # nuevo: reconciliarCalendar()
src/index.ts                  # modificar: scheduled() distingue el cron nuevo
wrangler.toml                 # modificar: segundo cron trigger
migrations/0005_cancelacion_por_sync.sql   # nuevo
src/http/admin-routes.ts      # modificar: GET /admin/reservas/canceladas-por-sync
test/calendar-sync.test.ts, test/admin-routes.test.ts (ampliar)
```

---

### Task 1: Cliente — sincronización incremental de Calendar

**Files:**
- Modify: `workers/appointments-core/src/calendar/client.ts`
- Modify: `workers/appointments-core/src/types.ts`
- Test: `workers/appointments-core/test/calendar-sync.test.ts` (solo la parte de cliente en esta tarea)

**Interfaces:**
- Produces: `export class SyncTokenInvalidoError extends Error {}` (en `types.ts`); `export async function listEventsSince(env: Env, calendarId: string, syncToken?: string): Promise<{ events: { id: string; status: string }[]; nextSyncToken: string }>` (en `calendar/client.ts`).
- Consumes: `calendarFetch` (ya existe en el mismo archivo, reutilizar — no crear un segundo wrapper de fetch).

- [ ] **Step 1: Pruebas**

```ts
// test/calendar-sync.test.ts
describe("listEventsSince", () => {
  it("sin syncToken hace sincronizacion completa y devuelve nextSyncToken sin exigir cancelados", ...);
  it("con syncToken valido devuelve solo los eventos de la respuesta, incluidos status:'cancelled'", ...);
  it("recorre todas las paginas (nextPageToken) antes de devolver el nextSyncToken final", ...);
  it("ante 410 Gone lanza SyncTokenInvalidoError", ...);
});
```
Mockear `fetch` global (`vi.stubGlobal("fetch", ...)` o `vi.spyOn(globalThis, "fetch")`, siguiendo el estilo ya usado para probar `calendar/client.ts` en `test/core.test.ts`) para simular: una respuesta sin `nextPageToken`, una de dos páginas, y una `410`.

- [ ] **Step 2:** `npm test -- calendar-sync`. Esperado: FALLA (módulo/función no existen).

- [ ] **Step 3: Implementar**

`listEventsSince` llama a `GET /calendars/{id}/events` vía `calendarFetch`, con `syncToken` si se recibe (si no, sin `syncToken` y con `timeMin` = ahora, para no traer todo el historial pasado en la primera corrida). Sigue `nextPageToken` en un loop acumulando `events`; la respuesta final (sin `nextPageToken`) trae `nextSyncToken`. Si la respuesta es `410`, lanzar `SyncTokenInvalidoError` sin reintentar.

- [ ] **Step 4:** `npm test -- calendar-sync`. Esperado: PASA (solo los tests de este Step).

- [ ] **Step 5:** `npm run build`. Esperado: sin errores de tipos.

- [ ] **Step 6:** Commit `feat: incremental calendar sync client`.

---

### Task 2: Esquema — columna `cancelada_por_sync`

**Files:**
- Create: `workers/appointments-core/migrations/0005_cancelacion_por_sync.sql`
- Modify: `workers/appointments-core/src/types.ts`

**Interfaces:**
- Produces: `Reserva.canceladaPorSync: boolean` (mapeado desde la columna `cancelada_por_sync INTEGER`).

- [ ] **Step 1:** Crear la migración:

```sql
-- cancelada_por_sync marca que la reserva se cancelo porque el evento desaparecio de
-- Calendar (no via /admin). Cola de solo lectura para la secretaria (spec 2026-12-01).
ALTER TABLE reservas ADD COLUMN cancelada_por_sync INTEGER NOT NULL DEFAULT 0;
```

- [ ] **Step 2:** `npm run migrate:local`. Esperado: aplica sin error.

- [ ] **Step 3:** Agregar `canceladaPorSync: boolean` a la interfaz `Reserva` en `types.ts`; actualizar `rowToReserva` en `src/core/reservas.ts` (`canceladaPorSync: row.cancelada_por_sync === 1`) y la interfaz interna `ReservaRow` (`cancelada_por_sync: number`).

- [ ] **Step 4:** `npm run build`. Esperado: sin errores de tipos (todo lugar que construye un `Reserva` o `ReservaRow` literal en tests existentes puede necesitar el campo nuevo — revisar `test/purge.test.ts`, `test/reservas.test.ts`, `test/admin-routes.test.ts` si construyen el tipo explícitamente; si solo usan filas de D1 vía `SELECT *`, no requieren cambio).

- [ ] **Step 5:** `npm test`. Esperado: TODAS las pruebas existentes siguen PASANDO.

- [ ] **Step 6:** Commit `feat: add cancelada_por_sync column`.

---

### Task 3: Job de reconciliación

**Files:**
- Create: `workers/appointments-core/src/jobs/calendar-sync.ts`
- Test: `workers/appointments-core/test/calendar-sync.test.ts` (ampliar el archivo de Task 1)

**Interfaces:**
- Consumes: `listEventsSince` y `SyncTokenInvalidoError` (Task 1); `auditar` — **exportada desde `src/core/appointments-core.ts`** (ya existe, `export { filaACita, auditar }`) — reutilizar, no duplicar.
- Produces: `export async function reconciliarCalendar(env: Env, now: Date): Promise<{ canceladas: number; tokenReseteado: boolean }>`.
- Clave KV: `"google-calendar-sync-token"` (constante propia, distinta de `TOKEN_KV_KEY` de `calendar/client.ts`).

- [ ] **Step 1: Pruebas** (en `test/calendar-sync.test.ts`, misma suite, describe `reconciliarCalendar`):

```ts
it("primer arranque (sin syncToken en KV) no cancela ninguna reserva existente", ...);
it("un evento cancelado con reserva CONFIRMADA correspondiente la marca CANCELADA y cancelada_por_sync=1", ...);
it("un evento cancelado sin reserva CONFIRMADA correspondiente no escribe nada y no rompe", ...);
it("un evento cancelado de una reserva que ya estaba CANCELADA no vuelve a auditar", ...);
it("ante SyncTokenInvalidoError borra el KV, audita RESET_SYNC_TOKEN y no cancela nada", ...);
it("guarda el nextSyncToken en KV al terminar una corrida exitosa", ...);
```
Mockear `listEventsSince` con `vi.spyOn` sobre el módulo `calendar/client` (mismo estilo que `vi.spyOn(calendar, "updateEvent")` en `test/admin-routes.test.ts`), para no depender de la red real.

- [ ] **Step 2:** `npm test -- calendar-sync`. Esperado: FALLA (Task 3 todavía no implementada).

- [ ] **Step 3: Implementar**

`reconciliarCalendar`: lee `syncToken` de `env.APPTS_KV.get("google-calendar-sync-token")`; llama `listEventsSince(env, env.GOOGLE_CALENDAR_ID, syncToken)`; si lanza `SyncTokenInvalidoError`, `await env.APPTS_KV.delete(...)`, insertar auditoría (`auditar(env, "sync-calendar", "RESET_SYNC_TOKEN", env.GOOGLE_CALENDAR_ID)`) y devolver `{ canceladas: 0, tokenReseteado: true }` sin propagar el error. Si tiene éxito: por cada evento con `status === "cancelled"`, `UPDATE reservas SET estado='CANCELADA', cancelada_por_sync=1 WHERE gcal_event_id = ? AND estado = 'CONFIRMADA'`; si `changes === 1`, `auditar(env, "sync-calendar", "CANCELAR_POR_SYNC", <id de la reserva>)` (hace falta un `SELECT id FROM reservas WHERE gcal_event_id = ?` antes del `UPDATE` para tener el id a auditar). Al final, guardar el `nextSyncToken` en KV (sin TTL — es un cursor, no una caché).

- [ ] **Step 4:** `npm test -- calendar-sync`. Esperado: TODAS PASAN.

- [ ] **Step 5:** `npm run build`. Esperado: sin errores de tipos.

- [ ] **Step 6:** Commit `feat: reconcile reservations when deleted directly in Calendar`.

---

### Task 4: Cron nuevo

**Files:**
- Modify: `workers/appointments-core/src/index.ts`
- Modify: `workers/appointments-core/wrangler.toml`
- Test: `workers/appointments-core/test/calendar-sync.test.ts` (ampliar)

**Interfaces:**
- Consumes: `reconciliarCalendar` (Task 3).

- [ ] **Step 1: Prueba:** `it("scheduled() con controller.cron de sincronizacion llama reconciliarCalendar y no llama enviarRecordatorios/purgarReservas", ...)` — invocar `scheduled({ cron: "*/30 * * * *" } as ScheduledController, testEnv)` y espiar los tres jobs.

- [ ] **Step 2:** `npm test -- calendar-sync`. Esperado: FALLA.

- [ ] **Step 3:** En `wrangler.toml`, `crons = ["0 5 * * *", "*/30 * * * *"]`. En `index.ts`, `scheduled()` recibe el `controller` completo (hoy lo descarta con `_controller`); si `controller.cron === "*/30 * * * *"` llama solo `reconciliarCalendar(env, now)`; en cualquier otro caso (el cron diario) sigue llamando `enviarRecordatorios` y `purgarReservas` como hoy. Exportar también `reconciliarCalendar` desde `index.ts` junto a los demás jobs (línea 12 actual).

- [ ] **Step 4:** `npm test -- calendar-sync`. Esperado: PASA.

- [ ] **Step 5:** `npm test`. Esperado: TODAS las pruebas, nuevas y existentes, PASAN.

- [ ] **Step 6:** Commit `feat: run calendar reconciliation on its own cron`.

---

### Task 5: Endpoint de admin + verificación completa

**Files:**
- Modify: `workers/appointments-core/src/http/admin-routes.ts`
- Test: `workers/appointments-core/test/admin-routes.test.ts` (ampliar)

**Interfaces:**
- Produces: `GET /admin/reservas/canceladas-por-sync` → `{ reservas: Array<{ id: string; referencia: string; inicio: string; fin: string; estado: 'CANCELADA'; acudienteNombre: string | null; menorNombre: string | null; servicio: string }> }` — mismos campos que `GET /admin/reservas` (sin contacto, decisión 2026-12-01).

- [ ] **Step 1: Pruebas:**

```ts
it("devuelve 401 sin Access igual que las demas rutas de /admin", ...);
it("devuelve las reservas con cancelada_por_sync=1 y purgar_en en el futuro, sin campos de contacto", ...);
it("no devuelve una reserva con cancelada_por_sync=1 cuya purgar_en ya paso", ...);
it("no devuelve una reserva cancelada por /admin (cancelada_por_sync=0)", ...);
```

- [ ] **Step 2:** `npm test -- admin-routes`. Esperado: FALLA (ruta nueva no existe, 404).

- [ ] **Step 3:** Agregar a `handleAdminRequest` el match de ruta `GET /admin/reservas/canceladas-por-sync`, con la query `SELECT r.id, r.referencia, r.inicio, r.fin, r.estado, r.acudiente_nombre AS acudienteNombre, r.menor_nombre AS menorNombre, s.nombre AS servicio FROM reservas r JOIN servicios s ON s.id = r.servicio_id WHERE r.cancelada_por_sync = 1 AND r.purgar_en > ? ORDER BY r.inicio DESC` (bind con `new Date().toISOString()`).

- [ ] **Step 4:** `npm test -- admin-routes`. Esperado: TODAS PASAN.

- [ ] **Step 5:** Desde `workers/appointments-core`: `npm ci && npm run build && npm test`. Desde la raíz del sitio, `npm run verify` para confirmar que el sitio público Astro no se dañó (este plan no debería haberlo tocado). Guardar ambas salidas como evidencia.

- [ ] **Step 6:** Commit `feat: expose calendar-sync cancellations for staff review`.

---

## Self-Review

- **Cobertura de la spec:** mecanismo de sync (sección 5.1-5.4) → Task 1 y 3; columna y reconciliación (5.5) → Task 2 y 3; cron separado (5.2) → Task 4; endpoint sin contacto (5.6) → Task 5; alerta ante 410 (sección 4 actualizada) → Task 3; non-goals (aviso automático, detección de modificación, sync inverso) → explícitamente no implementados en ninguna tarea.
- **Tipos:** `SyncTokenInvalidoError`, `listEventsSince`, `reconciliarCalendar`, `canceladaPorSync` se usan con el mismo nombre en todas las tareas que los consumen.
- **Lo que no se cubre a propósito:** aviso automático al paciente (non-goal explícito de la spec); marcar una fila como "ya avisada" (se resuelve solo con la purga, spec sección 5.6).
- **Riesgo abierto:** si el cron de las 5am y el de cada 30 min disparan en el mismo minuto, ambos tocan `reservas` pero en filas y columnas disjuntas (purga/recordatorios vs. `cancelada_por_sync`) — no hay condición de carrera real sobre la misma fila; no se agrega una prueba de concurrencia entre crons porque el riesgo es el mismo que ya acepta el proyecto para dos invocaciones cualesquiera del Worker.

---

## Ejecución

Plan completo y guardado en `docs/superpowers/plans/2026-12-01-deteccion-borrado-calendar.md`. Por favor revisalo. ¿Captura lo que querés? Recomiendo **nativo** (lo implemento yo mismo en esta sesión, con un revisor fresco al final): son 5 tareas con dependencia lineal simple (cada una se apoya en la anterior, sin piezas independientes que valga la pena paralelizar) y el costo de un error no es alto — nada de esto se activa para pacientes reales sin pasar por el checklist de piloto. ¿Seguimos nativo, o preferís subagente por tarea con revisor entre cada una?
