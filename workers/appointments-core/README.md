# appointments-core

Etapa 1 del diseno de agenda digital (`docs/superpowers/specs/2026-08-10-agenda-whatsapp-dashboard-design.md`,
`.planning/adr/ADR-010-agenda-digital.md`). Motor de citas: unica pieza autorizada a crear
citas. Sin WhatsApp, sin bot, sin dashboard, sin formulario web — eso es Etapa 2-4.

## Alcance de Etapa 1

- Esquema D1 con prevencion de doble reserva (`migrations/0001_init.sql`, `0002_seed.sql`).
- Contrato de reservas efimeras con HMAC y cifrado del contacto (`migrations/0003_reservas_efimeras.sql`,
  `src/core/contact.ts`, `src/core/reservas.ts`). Los datos personales se purgan siete dias
  despues de terminar la cita.
- Cliente de Google Calendar via service account (`src/calendar/client.ts`).
- `appointments-core`: `disponibilidad`, `crearCita`, `cancelar`, `reprogramar`
  (`src/core/appointments-core.ts`).
- Cifrado AES-GCM del motivo de consulta (`src/core/crypto.ts`).
- Puerta de salida: cero doble reserva bajo prueba de concurrencia (`test/concurrency.test.ts`).

## Secretos

`GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_CALENDAR_ID`, `MOTIVO_ENCRYPTION_KEY`, `CONTACT_HMAC_KEY`,
`CONTACT_ENCRYPTION_KEY`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`,
`WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` y `WHATSAPP_REMINDER_TEMPLATE`. En local: copiar
`.dev.vars.example` a `.dev.vars` (gitignored). En produccion: `wrangler secret put <NOMBRE>` —
nunca en `wrangler.toml` ni en el repositorio (Cloudflare Secrets, ver Seccion 8.1 del design doc).

La secretaria usa Cloudflare Access: `ACCESS_TEAM_DOMAIN`, `ACCESS_AUDIENCE` y
`ADMIN_EMAIL_ALLOWLIST`. No se agrega una contraseña compartida al Worker.

## Pendientes humanos antes de correr contra Calendar real

Ver `.planning/phases/02-agenda-digital/02-01-PLAN.md` (`user_setup`): crear el service
account de Google y compartir el calendario del consultorio; aprobar ADR-010.

## Operación protegida

Las rutas de secretaria requieren Cloudflare Access y una identidad cuyo correo esté en
`ADMIN_EMAIL_ALLOWLIST`:

- `GET /admin/reservas` muestra solo reservas activas y datos administrativos necesarios.
- `POST /admin/reservas/:id/cancelar` elimina primero el evento de Calendar y luego cancela en D1.
- `POST /admin/reservas/:id/reprogramar` recibe `{ "inicio": "<ISO-8601>" }` y rechaza destinos ocupados.

La respuesta administrativa nunca expone el contacto cifrado. Si Calendar no responde, la
operación falla cerrada y no se modifica la reserva.

## Comandos

```
npm install
npm run migrate:local
npm test
npm run dev
```
