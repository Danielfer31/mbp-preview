---
state_version: 1.0
proyecto: doctora-maria-bernarda
objetivo: Reemplazar el sitio HTML estatico actual por un sitio publico en Astro para la consulta pediatrica, por fases y sin costo, sin publicar ningun dato ni contenido no aprobado por la doctora
estado: activo
hito: Fase 2 -- Agenda Digital (implementada, pendiente de revision y merge)
fase: 2 de 2 planificadas -- Fase 1 (MVP publico) desplegada; Fase 2 (Agenda Digital) implementada en PR #1, sin mergear
last_updated: 2026-12-02T00:00:00-05:00
progreso: { fases_completas: 1, fases_totales: 2 }
---

# Estado del proyecto

## Hecho

- Fase 1 (MVP publico): sitio Astro desplegado en Cloudflare Pages; proyecto `consultorio-mbp` en produccion.
- Fase 2 (Agenda Digital): motor de citas propio implementado en `workers/appointments-core` (Cloudflare Workers + D1 + KV). ADR-010 aprobado -- reemplaza a ADR-007 (Easy!Appointments descartado por costo recurrente y privacidad).
- Bot de WhatsApp conversacional (maquina de estados) implementado, detras del flag `CONVERSATION_ENABLED` (apagado por defecto).
- Deteccion de borrado directo de citas en Google Calendar implementada: reconciliacion automatica en D1 via sync incremental (cron cada 30 min), sin notificar al paciente (decision explicita), con panel de solo lectura para secretaria en `/admin/reservas/canceladas-por-sync`.
- Suite completa de `workers/appointments-core` en verde: 145/145 tests.
- PR #1 (`feat/whatsapp-conversacional` -> `main`) abierto en GitHub, cubriendo toda la Fase 2.

## En curso

- Revision y merge de PR #1.

## Pendiente

- Checklist de aprobacion humana antes de activar `CONVERSATION_ENABLED` en produccion.
- Revisar el bug preexistente de ventana de recordatorios en `enviarRecordatorios` (desfase de +-15 min), senalado en la revision final del PR #1 y dejado fuera de su alcance.
- Resolver `npm audit`: 10 vulnerabilidades reportadas en `workers/appointments-core`.
- 7 fallas preexistentes de Playwright e2e en el sitio publico (confirmadas anteriores a la rama de Agenda Digital, no causadas por ella).
- Asociar la zona DNS de `mariabernardapaecheco.com` y actualizar los nameservers (sin cambios confirmados desde 2026-09; el token entonces no tenia permiso `com.cloudflare.api.account.zone.create`).

## Bloqueado

- CI del PR #1 -- la cuenta de GitHub (`Danielfer31`) esta bloqueada por un problema de facturacion ("Invalid payment method - authorization hold failed" sobre la tarjeta registrada); ni el workflow de CI ni el de deteccion de secretos corren hasta que se resuelva el metodo de pago.
- Dominio personalizado de Fase 1 -- permanece bloqueado hasta completar zona DNS y nameservers (ultimo estado confirmado: 2026-09).

## Decisiones

- Estrategia MVP gratuita y progresiva, aprobada.
- ADR-010: motor de citas propio (Workers + D1 + KV), reemplaza a ADR-007 (Easy!Appointments descartado).
- Deteccion de borrado en Calendar: no notifica automaticamente al paciente; el endpoint de `/admin` no expone telefono del paciente (decisiones explicitas del 2026-12-01).
- Ningun servicio pago puede adoptarse sin aprobacion humana.
- 2026-08-10, aclaracion humana: el sitio publicado en produccion en esa fecha **no era este proyecto Astro** -- era HTML estatico sin control de versiones en `C:\Users\USUARIO\Desktop\BOVEDA\Desarrollo Web\Consultorio Web\Sitio Maria Bernarda Pacheco.html`. Ver `ADR-010` para el impacto sobre el canal `intake-web` de la Fase 2. Sin verificacion mas reciente de si esto sigue siendo cierto.
