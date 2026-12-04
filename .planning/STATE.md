---
state_version: 1.0
proyecto: doctora-maria-bernarda
objetivo: Reemplazar el sitio HTML estatico actual por un sitio publico en Astro para la consulta pediatrica, por fases y sin costo, sin publicar ningun dato ni contenido no aprobado por la doctora
estado: activo
hito: Fase 2 -- Agenda Digital (mergeada; backend desplegado y probado en produccion; falta desplegar el frontend Astro al dominio publico)
fase: 2 de 2 planificadas -- Fase 1 (MVP publico, sitio HTML/legacy) desplegada; Fase 2 (Agenda Digital) mergeada a main, backend en produccion verificado de punta a punta
last_updated: 2026-12-04T09:55:00-05:00
progreso: { fases_completas: 1, fases_totales: 2 }
---

# Estado del proyecto

## Hecho

- Fase 1 (MVP publico): sitio Astro, `site: https://doctora-maria-bernarda.pages.dev` (ver `docs/WORKSPACE-MAP.md`). El dominio hoy (2026-12-04) sigue sirviendo el sitio estatico/legacy anterior (formulario con handoff a WhatsApp, sin `#appointment-form`); el build de Astro de este repo aun no se ha desplegado ahi.
- Fase 2 (Agenda Digital): motor de citas propio en `workers/appointments-core` (Cloudflare Workers + D1 + KV). ADR-010 aprobado -- reemplaza a ADR-007.
- PR #1 (`feat/whatsapp-conversacional` -> `main`) **mergeado** (commit `6fcccf2`), cubriendo toda la Fase 2.
- 2026-12-04: migraciones `0003_reservas_efimeras.sql`, `0004_datos_conversacion.sql` y `0005_cancelacion_por_sync.sql` aplicadas en la base D1 remota (`appointments-core-db`); `wrangler deploy` del codigo actual publicado en `https://appointments-core.danielferdeleon.workers.dev`.
- 2026-12-04: circuito web verificado de punta a punta en produccion con una reserva real: `GET /servicios` -> `GET /disponibilidad` -> `POST /reservas` devolvio `201 CONFIRMADA` con `gcalEventId` real, y el slot reservado dejo de aparecer en `/disponibilidad` (confirma que crea el evento en el Google Calendar real ya configurado via `GOOGLE_SERVICE_ACCOUNT_JSON`/`GOOGLE_CALENDAR_ID`, secrets preexistentes en el Worker). Reserva de prueba dejada activa a proposito -- ver nota abajo.
- Bot de WhatsApp conversacional (maquina de estados) implementado, detras del flag `CONVERSATION_ENABLED` (apagado por defecto).
- Deteccion de borrado directo de citas en Google Calendar implementada: reconciliacion automatica en D1 via sync incremental (cron cada 30 min), sin notificar al paciente (decision explicita), con panel de solo lectura para secretaria en `/admin/reservas/canceladas-por-sync`.
- Suite completa de `workers/appointments-core` en verde: 145/145 tests (verificado 2026-12-04).

## Reserva de prueba pendiente de cancelar

- `referencia: 8B35D887ADD540C2`, `id: 0159ad47-e891-4025-b8f0-5caaafd7595d`, acudiente "PRUEBA CLAUDE CODE - BORRAR", menor "PRUEBA - BORRAR", slot `2026-12-07T19:00-19:45 UTC`, `gcalEventId: m1uhk7ilghk90olmku5c7r7skc`. Creada 2026-12-04 para verificar el circuito real; Daniel la cancela desde `/admin/reservas` (Cloudflare Access).

## En curso

- Pendiente de decision humana: desplegar el build de Astro de este repo a `doctora-maria-bernarda.pages.dev` (reemplazando el sitio estatico/legacy que sigue publicado hoy) y configurar `PUBLIC_APPOINTMENTS_API_URL=https://appointments-core.danielferdeleon.workers.dev` en ese deploy, para que el formulario publico use el motor de citas real. No se hizo en esta sesion: es un cambio visible del sitio publico y requiere confirmacion aparte.
- No se pudo confirmar si `GOOGLE_CALENDAR_ID` (secret existente, valor no legible por diseno) corresponde al calendario de `pachecomartelomaria@gmail.com`. La reserva de prueba crea un evento real en el calendario configurado; si llega notificacion por correo depende de la configuracion de notificaciones de ese calendario en Google, no del codigo. Daniel debe confirmar en Google Calendar si el evento de prueba aparecio y si llego el correo.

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
