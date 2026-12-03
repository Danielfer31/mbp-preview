# Agenda web y WhatsApp efímera Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir reservas confirmadas desde el sitio oficial y WhatsApp, con recordatorio, autogestión y eliminación automática de datos personales.

**Architecture:** El Worker `workers/appointments-core` será el único motor de agenda. Astro y WhatsApp son adaptadores que usan el mismo core; D1 contiene solo reservas temporales y KV contiene tokens de vinculación y deduplicación.

**Tech Stack:** Astro 7, TypeScript, Cloudflare Workers, D1, KV, Google Calendar API y WhatsApp Cloud API oficial.

**Spec:** `docs/superpowers/specs/2026-09-14-agenda-whatsapp-efimera-design.md`

## Global Constraints

- Node >= 24 y npm >= 10.
- No agregar dependencias sin revisar licencia, actividad, vulnerabilidades y alternativa gratuita.
- No guardar síntomas, diagnósticos, documentos, motivo, fecha de nacimiento, EPS, correo ni conversaciones completas.
- No usar API de WhatsApp no oficial ni enviar secretos al cliente.
- El contacto se cifra, el índice de búsqueda usa HMAC y todos los datos personales expiran 7 días después de la cita.
- Las plantillas proactivas de Meta, secretos, gasto y producción requieren aprobación humana.
- Cada cambio del sitio público debe pasar `npm run verify`; cada cambio del Worker debe pasar `npm ci && npm test` desde `workers/appointments-core`.

---

## File Structure

- `workers/appointments-core/migrations/0003_reservas_efimeras.sql`: tablas de reservas temporales y deduplicación.
- `workers/appointments-core/src/types.ts`: contratos de reserva temporal, contacto y resultado.
- `workers/appointments-core/src/core/contact.ts`: normalización, HMAC y cifrado del contacto.
- `workers/appointments-core/src/core/reservas.ts`: crear, cancelar, reprogramar, enlazar y purgar reservas.
- `workers/appointments-core/src/http/routes.ts`: API web administrativa y CORS.
- `workers/appointments-core/src/whatsapp/webhook.ts`: firma, deduplicación y lectura segura de mensajes Meta.
- `workers/appointments-core/src/whatsapp/fsm.ts`: flujo determinista sin texto clínico.
- `workers/appointments-core/src/jobs/reminders.ts`: recordatorio idempotente y purga diaria.
- `workers/appointments-core/test/*.test.ts`: pruebas aisladas por contrato.
- `src/pages/index.astro`, `public/scripts/appointment.mjs`, `src/content/landing/home.json`: interfaz pública de reserva y enlace opcional a WhatsApp.
- `src/pages/privacidad.astro`, `tests/e2e/privacy.spec.ts`: política y contrato de minimización.

### Task 1: Fijar contratos de datos efímeros y migración D1

**Files:**
- Create: `workers/appointments-core/migrations/0003_reservas_efimeras.sql`
- Modify: `workers/appointments-core/src/types.ts`
- Test: `workers/appointments-core/test/reservas-schema.test.ts`

**Interfaces:**
- Produces `Reserva`, `ContactoCifrado`, `EstadoReserva = "CONFIRMADA" | "CANCELADA" | "PENDIENTE"`.
- Produces tabla `reservas` con índice único parcial `(profesional_id, inicio)` para estados activos.

- [ ] **Step 1: Write the failing schema test**

```ts
it("only one active reservation can occupy a professional and start time", async () => {
  await insertReserva("r-1", "CONFIRMADA");
  await expect(insertReserva("r-2", "CONFIRMADA")).rejects.toThrow();
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- reservas-schema.test.ts` from `workers/appointments-core`

Expected: FAIL because `reservas` does not exist.

- [ ] **Step 3: Add the migration and types**

```sql
CREATE TABLE reservas (
  id TEXT PRIMARY KEY,
  referencia TEXT NOT NULL UNIQUE,
  profesional_id INTEGER NOT NULL,
  servicio_id INTEGER NOT NULL,
  inicio TEXT NOT NULL,
  fin TEXT NOT NULL,
  estado TEXT NOT NULL,
  acudiente_nombre TEXT,
  menor_nombre TEXT,
  contacto_hmac TEXT,
  contacto_cifrado TEXT,
  contacto_expira_en TEXT,
  recordatorio_enviado_en TEXT,
  purgar_en TEXT NOT NULL,
  gcal_event_id TEXT,
  canal TEXT NOT NULL,
  creada_en TEXT NOT NULL
);
CREATE UNIQUE INDEX reservas_slot_activo
ON reservas(profesional_id, inicio)
WHERE estado IN ('CONFIRMADA', 'PENDIENTE');
```

Define `Reserva` without fields for motivo, correo, EPS, fecha de nacimiento ni conversación.

- [ ] **Step 4: Run worker tests**

Run: `npm test` from `workers/appointments-core`

Expected: PASS, including the new schema test.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/migrations/0003_reservas_efimeras.sql workers/appointments-core/src/types.ts workers/appointments-core/test/reservas-schema.test.ts
git commit -m "feat: add ephemeral reservation schema"
```

### Task 2: Crear contacto temporal y reserva atómica

**Files:**
- Create: `workers/appointments-core/src/core/contact.ts`
- Create: `workers/appointments-core/src/core/reservas.ts`
- Test: `workers/appointments-core/test/reservas.test.ts`

**Interfaces:**
- Consumes `Env.CONTACT_HMAC_KEY` and `Env.CONTACT_ENCRYPTION_KEY`.
- Produces `crearReserva(env, input, canal): Promise<Reserva>`.
- Throws `ConflictoError` when D1 rejects the exclusive slot.

- [ ] **Step 1: Write failing tests**

```ts
it("stores only HMAC and ciphertext for a linked WhatsApp number", async () => {
  const reserva = await crearReserva(env, inputConTelefono, "whatsapp");
  expect(reserva.contactoHmac).not.toContain("57300");
  expect(reserva.contactoCifrado).not.toContain("57300");
});

it("does not confirm when Calendar event creation fails", async () => {
  vi.spyOn(calendar, "createEvent").mockRejectedValue(new Error("unavailable"));
  await expect(crearReserva(env, input, "web")).rejects.toMatchObject({ code: "CALENDAR_UNAVAILABLE" });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- reservas.test.ts`

Expected: FAIL because `crearReserva` does not exist.

- [ ] **Step 3: Implement minimal atomic flow**

```ts
const retention = await insertarRetencionExclusiva(env, input);
try {
  const event = await calendar.createEvent(env, env.GOOGLE_CALENDAR_ID, {
    summary: `Consulta ${retention.referencia}`,
    startISO: input.slot.inicio,
    endISO: input.slot.fin,
    timeZone: TIMEZONE,
  });
  return confirmarReserva(env, retention.id, event.id);
} catch {
  await marcarPendiente(env, retention.id);
  throw { code: "CALENDAR_UNAVAILABLE" };
}
```

The Calendar summary must contain the random reference and service only, never names or contact details.

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: PASS, including the existing N=20 and N=100 concurrency suite adapted to `reservas`.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/src/core/contact.ts workers/appointments-core/src/core/reservas.ts workers/appointments-core/test/reservas.test.ts workers/appointments-core/test/concurrency.test.ts
git commit -m "feat: create privacy-limited reservations"
```

### Task 3: Exponer la API web con CORS, validación y token de vínculo

**Files:**
- Create: `workers/appointments-core/src/http/routes.ts`
- Modify: `workers/appointments-core/src/index.ts`
- Modify: `workers/appointments-core/src/types.ts`
- Test: `workers/appointments-core/test/http.test.ts`

**Interfaces:**
- `GET /servicios`, `GET /disponibilidad?desde=YYYY-MM-DD&hasta=YYYY-MM-DD&servicioId=N`.
- `POST /reservas` accepts `{ servicioId, inicio, acudienteNombre, menorNombre, consentimiento }`.
- Successful POST returns `{ reserva, whatsappHandoffUrl }`; no phone is required for web booking.

- [ ] **Step 1: Write failing route tests**

```ts
it("rejects a web reservation without explicit consent", async () => {
  const response = await worker.fetch(new Request("https://api/reservas", { method: "POST", body: JSON.stringify(input) }), env);
  expect(response.status).toBe(400);
});

it("returns a 15-minute WhatsApp handoff URL without putting names in it", async () => {
  const body = await reservarPorWeb();
  expect(body.whatsappHandoffUrl).not.toContain("Sofia");
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- http.test.ts`

Expected: FAIL because the Worker currently returns HTTP 501.

- [ ] **Step 3: Implement routes**

Use `Request.json()` only after enforcing `Content-Type: application/json`, a 16 KiB body limit, origin `https://doctora-maria-bernarda.pages.dev`, and a per-IP rate limit. Store only `sha256(token)` in KV with TTL 900 seconds; construct the handoff URL with the opaque token alone.

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: PASS; invalid origin, malformed JSON, missing consent, duplicate slot and Calendar failure have explicit tests.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/src/http/routes.ts workers/appointments-core/src/index.ts workers/appointments-core/src/types.ts workers/appointments-core/test/http.test.ts
git commit -m "feat: add secure web reservation API"
```

### Task 4: Reemplazar el formulario de desvío a WhatsApp por reserva real

**Files:**
- Modify: `src/pages/index.astro`
- Modify: `src/content/landing/home.json`
- Modify: `public/scripts/appointment.mjs`
- Modify: `tests/unit/appointment.test.ts`
- Modify: `tests/e2e/landing-page.spec.ts`

**Interfaces:**
- The form uses `POST /reservas` through the Worker API URL supplied at build time as a public non-secret configuration value.
- The success state shows reference, confirmed date/time and optional `whatsappHandoffUrl`.

- [ ] **Step 1: Write failing browser tests**

```ts
test("submits minimum administrative data and shows a confirmed reference", async ({ page }) => {
  await page.route("**/reservas", route => route.fulfill({ json: confirmedReservation }));
  await page.locator("#appointment-form").getByRole("button", { name: /confirmar/i }).click();
  await expect(page.locator("#appointment-form-status")).toContainText("Confirmada");
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm run test:e2e -- tests/e2e/landing-page.spec.ts`

Expected: FAIL because the current form opens `wa.me` with personal data in a query string.

- [ ] **Step 3: Implement the minimal browser client**

Replace `buildAppointmentWhatsAppUrl` with a `fetch` call that serializes only service, slot, caregiver name, child name and consent. Never send free-text medical fields. Render response text with `textContent`, never `innerHTML`. The WhatsApp button must be optional and contain only the opaque handoff URL returned by the API.

- [ ] **Step 4: Run website verification**

Run: `npm run verify`

Expected: PASS with updated privacy, unit and E2E expectations.

- [ ] **Step 5: Commit**

```bash
git add src/pages/index.astro src/content/landing/home.json public/scripts/appointment.mjs tests/unit/appointment.test.ts tests/e2e/landing-page.spec.ts
git commit -m "feat: book appointments from the official site"
```

### Task 5: Implementar webhook firmado y FSM administrativa de WhatsApp

**Files:**
- Create: `workers/appointments-core/src/whatsapp/webhook.ts`
- Create: `workers/appointments-core/src/whatsapp/fsm.ts`
- Create: `workers/appointments-core/src/whatsapp/client.ts`
- Modify: `workers/appointments-core/src/index.ts`
- Test: `workers/appointments-core/test/whatsapp-webhook.test.ts`
- Test: `workers/appointments-core/test/whatsapp-fsm.test.ts`

**Interfaces:**
- `POST /webhook/whatsapp` accepts Meta payloads only after HMAC validation.
- `procesarMensaje(env, waId, message): Promise<OutboundMessage[]>` handles `AGENDAR`, `MIS_CITAS`, `CANCELAR`, `REPROGRAMAR` and `VINCULAR:<token>`.

- [ ] **Step 1: Write failing security and flow tests**

```ts
it("rejects an invalid X-Hub-Signature-256 before reading the payload", async () => {
  expect(await webhook(requestWithBadSignature, env)).toHaveProperty("status", 401);
});

it("does not allow one WhatsApp number to cancel another number's reservation", async () => {
  const response = await procesarMensaje(env, secondNumber, cancelOtherReservation);
  expect(response[0].text).toMatch(/no encontramos/i);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- whatsapp-webhook.test.ts whatsapp-fsm.test.ts`

Expected: FAIL because no webhook or FSM exists in the official Worker.

- [ ] **Step 3: Implement deterministic handling**

Validate signature with constant-time comparison. Record only `message.id` and its 48-hour expiry for deduplication. Persist the FSM session in KV for 24 hours with names and slots only while the user is completing a booking. Any audio, image, document, location, or free text that resembles clinical content receives a neutral handoff message and is not stored.

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: PASS; add coverage for linking a web reservation, booking, cancellation confirmation, reprogram destination conflict and duplicate webhook delivery.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/src/whatsapp workers/appointments-core/src/index.ts workers/appointments-core/test/whatsapp-webhook.test.ts workers/appointments-core/test/whatsapp-fsm.test.ts
git commit -m "feat: add official WhatsApp booking flow"
```

### Task 6: Añadir recordatorio idempotente y purga irreversible

**Files:**
- Create: `workers/appointments-core/src/jobs/reminders.ts`
- Modify: `workers/appointments-core/src/index.ts`
- Modify: `workers/appointments-core/wrangler.toml`
- Test: `workers/appointments-core/test/reminders.test.ts`
- Test: `workers/appointments-core/test/purge.test.ts`

**Interfaces:**
- Worker `scheduled()` runs reminder and purge jobs.
- `enviarRecordatorios(env, now): Promise<number>` and `purgarReservas(env, now): Promise<number>`.

- [ ] **Step 1: Write failing job tests**

```ts
it("sends exactly one approved template to a linked reservation due in 24 hours", async () => {
  await enviarRecordatorios(env, fixedNow);
  await enviarRecordatorios(env, fixedNow);
  expect(sendTemplate).toHaveBeenCalledTimes(1);
});

it("erases names, HMAC and ciphertext after the retention deadline", async () => {
  await purgarReservas(env, fixedNow);
  expect(await getExpiredReservation()).toMatchObject({ acudienteNombre: null, menorNombre: null, contactoCifrado: null });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- reminders.test.ts purge.test.ts`

Expected: FAIL because scheduled processing does not exist.

- [ ] **Step 3: Implement jobs**

Add a daily Cron in `wrangler.toml`. Mark `recordatorio_enviado_en` in the same D1 conditional update that claims the job; send a Meta utility template containing only service, date, time and reference. Purge expired personal columns only for completed or successfully cancelled reservations, never for an unresolved `PENDIENTE`; delete expired KV session, token and dedupe keys.

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: PASS; simulated retries cannot duplicate templates and old data cannot be recovered by `MIS_CITAS`.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/src/jobs/reminders.ts workers/appointments-core/src/index.ts workers/appointments-core/wrangler.toml workers/appointments-core/test/reminders.test.ts workers/appointments-core/test/purge.test.ts
git commit -m "feat: send reminders and purge reservation data"
```

### Task 7: Crear operación mínima para secretaria y contrato de privacidad

**Files:**
- Create: `workers/appointments-core/src/http/admin-routes.ts`
- Create: `workers/appointments-core/test/admin-routes.test.ts`
- Modify: `src/pages/privacidad.astro`
- Modify: `tests/e2e/privacy.spec.ts`
- Modify: `workers/appointments-core/README.md`

**Interfaces:**
- Authenticated routes expose only active reservations and exceptions: `GET /admin/reservas`, `POST /admin/reservas/:id/cancelar`, `POST /admin/reservas/:id/reprogramar`.
- Dashboard identity comes from Cloudflare Access JWT; no shared password is added.

- [ ] **Step 1: Write failing authorization and privacy tests**

```ts
it("returns 401 for an admin route without a verified Access identity", async () => {
  expect((await worker.fetch(new Request("https://api/admin/reservas"), env)).status).toBe(401);
});
```

Add an E2E assertion that the public privacy page states the 7-day deletion rule and does not promise storage of a patient record.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- admin-routes.test.ts && npm run test:e2e -- tests/e2e/privacy.spec.ts`

Expected: FAIL because there are no admin routes or temporary-retention policy text.

- [ ] **Step 3: Implement administration and copy**

Verify the Cloudflare Access JWT issuer, audience and email allowlist before returning data. Responses omit encrypted contact by default; the secretary sees only active appointment details needed to act. Update the privacy page and Worker README with data categories, retention, deletion request channel, Meta/Google processors and no-clinical-data rule.

- [ ] **Step 4: Run verification**

Run: `npm test` from `workers/appointments-core` and `npm run verify` from repository root.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add workers/appointments-core/src/http/admin-routes.ts workers/appointments-core/test/admin-routes.test.ts src/pages/privacidad.astro tests/e2e/privacy.spec.ts workers/appointments-core/README.md
git commit -m "feat: add protected appointment operations"
```

### Task 8: Ejecutar las puertas humanas y el piloto controlado

**Files:**
- Modify: `.planning/STATE.md`
- Modify: `.planning/ROADMAP.md`
- Create: `docs/operations/agenda-whatsapp-pilot-checklist.md`

**Interfaces:**
- Produces an approved runbook with the exact Meta, Calendar, Access, rollback and incident actions.

- [ ] **Step 1: Record the implementation evidence**

Link every requirement in the specification to its test file, command and result. Update the project state only after each planned technical task is verified.

- [ ] **Step 2: Complete human prerequisites**

The designated privacy owner approves the 7-day retention, policy text and processing map. The doctor approves services and scheduling content. The operational owner approves the secretary workflow. Meta Business verification, the new number, the utility template and the monthly spend ceiling are configured by an authorized human.

- [ ] **Step 3: Run non-production end-to-end test**

Use a test WhatsApp number to complete: web reservation → optional WhatsApp link → reminder simulation → cancellation → reprogramming → data purge. Confirm that Google Calendar contains no personal data and dashboard actions are Access-protected.

- [ ] **Step 4: Run full verification**

Run: `npm ci && npm test` from `workers/appointments-core`, then `npm run verify` from repository root.

Expected: all tests pass with captured output.

- [ ] **Step 5: Archive the former project safely**

Only after `Consultorio Web/appointments-core/.dev.vars` has been moved manually by Daniel to `C:\\Users\\USUARIO\\Privado\\`, verify that no secret files remain and move the former project to the approved archive location. Do not read, move or delete the secret file from an agent session.

- [ ] **Step 6: Production decision**

The privacy owner, operational owner and technical coordinator must each approve the pilot evidence. Deployment is a separate explicit action; no plan task publishes automatically.
