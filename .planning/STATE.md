---
state_version: 1.0
proyecto: doctora-maria-bernarda
objetivo: Reemplazar el sitio HTML estatico actual por un sitio publico en Astro para la consulta pediatrica, por fases y sin costo, sin publicar ningun dato ni contenido no aprobado por la doctora
estado: activo
hito: Fase 2 -- Agenda Digital (mergeada; backend desplegado y probado en produccion con el Google Calendar real de la doctora y con correo de confirmacion funcional; falta desplegar el frontend Astro al dominio publico)
fase: 2 de 2 planificadas -- Fase 1 (MVP publico, sitio HTML/legacy) desplegada; Fase 2 (Agenda Digital) mergeada a main, backend en produccion verificado de punta a punta contra el calendario real, con notificacion por correo
last_updated: 2026-12-04T17:10:00-05:00
progreso: { fases_completas: 1, fases_totales: 2 }
---

# Estado del proyecto

## Hecho

- Fase 1 (MVP publico): sitio Astro, `site: https://doctora-maria-bernarda.pages.dev` (ver `docs/WORKSPACE-MAP.md`). El dominio hoy (2026-12-04) sigue sirviendo el sitio estatico/legacy anterior (formulario con handoff a WhatsApp, sin `#appointment-form`); el build de Astro de este repo aun no se ha desplegado ahi.
- Fase 2 (Agenda Digital): motor de citas propio en `workers/appointments-core` (Cloudflare Workers + D1 + KV). ADR-010 aprobado -- reemplaza a ADR-007.
- PR #1 (`feat/whatsapp-conversacional` -> `main`) **mergeado** (commit `6fcccf2`), cubriendo toda la Fase 2.
- 2026-12-04: migraciones `0003_reservas_efimeras.sql`, `0004_datos_conversacion.sql` y `0005_cancelacion_por_sync.sql` aplicadas en la base D1 remota (`appointments-core-db`); `wrangler deploy` del codigo actual publicado en `https://appointments-core.danielferdeleon.workers.dev`.
- 2026-12-04: circuito web verificado de punta a punta en produccion con una reserva real: `GET /servicios` -> `GET /disponibilidad` -> `POST /reservas` devolvio `201 CONFIRMADA` con `gcalEventId` real, y el slot reservado dejo de aparecer en `/disponibilidad`. Reserva de prueba dejada activa a proposito -- ver nota abajo.
- 2026-12-04 (correccion): los secrets `GOOGLE_SERVICE_ACCOUNT_JSON`/`GOOGLE_CALENDAR_ID` originales NO apuntaban al calendario real de la doctora -- la reserva de prueba anterior creaba un evento real pero en un calendario equivocado, por eso no aparecia nada ni llegaba correo. Se creo una cuenta de servicio nueva (`appointments-core-calendar@gen-lang-client-0283282471.iam.gserviceaccount.com`, proyecto `gen-lang-client-0283282471`), se habilito Calendar API, se compartio el calendario real de la doctora (`pachecomartelomaria@gmail.com`, confirmado desde su propia pantalla de Configuracion) con esa cuenta de servicio ("Hacer cambios y ver todos los detalles del evento"), y se actualizaron ambos secrets en el Worker con `wrangler secret put`. La clave anterior (ya sin uso) se elimino en GCP; el archivo JSON descargado se elimino del disco inmediatamente despues de usarlo -- no quedo ninguna copia en texto plano.
- 2026-12-04: segunda reserva de prueba (`referencia: F9843D1FBAD14B3D`, `gcalEventId: fi7j6n5b7bhudn5mrvfqjs1c50`, slot 2026-12-11T13:30-14:15 UTC) creada contra el calendario correcto y **confirmada visualmente** en `calendar.google.com` de `pachecomartelomaria@gmail.com`: el evento "Consulta Pediatrica General F9843D1FBAD14B3D" aparece el viernes 11 de diciembre de 2026, 8:30am-9:15am hora Bogota. `/disponibilidad` tambien refleja correctamente los bloqueos reales de ese calendario.
- 2026-12-04: **se confirmo que el correo NO llego** (revisado directamente en `mail.google.com/mail/u/4` de la doctora, bandeja principal y busqueda por `calendar-notification@google.com` y por el texto del evento -- nada del 4 de diciembre). Causa raiz: el canal web nunca adjunta un asistente (`attendeeEmail`) al crear el evento, asi que Google no tiene a quien notificar sin importar el ajuste "Nuevos eventos" del calendario.
- 2026-12-04: se intento agregar a la doctora como asistente de su propio evento (`attendeeEmail`) mas `sendUpdates=all` en el insert, para forzar el correo de invitacion. **Esto rompio las reservas en produccion** (`CALENDAR_UNAVAILABLE` en vivo) -- Google devuelve `403 forbiddenForServiceAccounts`: una cuenta de servicio sin *Domain-Wide Delegation* (requiere Google Workspace; esta es una cuenta Gmail personal) tiene prohibido invitar asistentes, punto. Se revirtio de inmediato (`workers/appointments-core/src/core/reservas.ts`, comentario explicito dejado para no repetir el intento), se corrio `npm test` (145/145 verdes) y se redeployo; una reserva de prueba nueva (`referencia: 119DDC1E92D141A2`, `gcalEventId: 4o9vlbtdajp9ra3u18cn127aj8`, slot 2026-12-15T14:15-15:00 UTC) confirma que el circuito volvio a quedar 100% funcional.
- **Conclusion sobre el correo via Calendar: no es alcanzable con esta cuenta de servicio Gmail personal.** El ajuste "Otras notificaciones > Nuevos eventos" del calendario esta en "Automatico" y el control para cambiarlo a "Correo" aparece deshabilitado en la UI de Google Calendar (intentado, sin exito). Sin Workspace no hay forma de que el insert del Calendar API dispare un correo de invitacion.
- 2026-12-04: **implementada la alternativa (b): correo de confirmacion propio enviado desde el Worker**, independiente de Calendar. Se eligio Resend (resend.com) -- gratis, sin tarjeta, 3000 correos/mes -- porque sin verificar un dominio propio el plan gratuito solo permite enviar al correo con el que se creo la cuenta, y esa cuenta se creo con `pachecomartelomaria@gmail.com`: coincide exactamente con el unico destinatario que necesitamos. Daniel creo la cuenta Resend el mismo y genero una API key dedicada ("appointments-core-production", permiso "Sending access" unicamente, no "Full access"); la key se cargo como secret de Cloudflare (`wrangler secret put RESEND_API_KEY`) sin que su valor quedara nunca en un archivo ni en el repo. Codigo nuevo: `src/email/client.ts` (cliente Resend, escapa HTML de los campos antes de interpolar -- acudienteNombre/menorNombre vienen del formulario publico, son entrada no confiable) y la llamada en `crearReserva` (`src/core/reservas.ts`) tras confirmar en D1/Calendar. El envio de correo esta en try/catch: si Resend falla, la reserva igual queda CONFIRMADA (el correo es una cortesia, no el registro de la cita) y el error se loguea sin datos sensibles. Remitente: `onboarding@resend.dev` (direccion de pruebas de Resend, no requiere dominio propio). Tests nuevos en `test/email.test.ts` (3) y `test/reservas.test.ts` (2 mas) cubren el envio, el escape de HTML, el fallo de Resend, y que un fallo de correo no bloquea la confirmacion. Suite completa: 150/150 verdes (`npm run check`: build + test + spellcheck).
- 2026-12-04: **verificado de punta a punta con una reserva real en produccion**: `referencia: 9CCB62B9B2F34195`, `gcalEventId: j684jc1q7svo7m1mchmcld99a8`, slot 2026-12-18T13:30-14:15 UTC (viernes 8:30-9:15am Bogota). El panel de Resend (`/logs`) registro `POST /emails` -> `200`, y **el correo llego de verdad** a la bandeja de `pachecomartelomaria@gmail.com` ("Nueva cita: Consulta Pediatrica General (9CCB62B9B2F34195)", de `Agenda La Perla Pediatrica <onboarding@resend.dev>`), con el servicio, acudiente, menor, horario en hora de Bogota y la referencia -- confirmado leyendo el correo directamente, no solo el log de envio. **El circuito completo (reserva -> Calendar -> correo) queda funcional de punta a punta.**
- Bot de WhatsApp conversacional (maquina de estados) implementado, detras del flag `CONVERSATION_ENABLED` (apagado por defecto).
- Deteccion de borrado directo de citas en Google Calendar implementada: reconciliacion automatica en D1 via sync incremental (cron cada 30 min), sin notificar al paciente (decision explicita), con panel de solo lectura para secretaria en `/admin/reservas/canceladas-por-sync`.
- Suite completa de `workers/appointments-core` en verde: 145/145 tests (verificado 2026-12-04).

## Reservas de prueba pendientes de cancelar

- `referencia: 8B35D887ADD540C2`, slot `2026-12-07T19:00-19:45 UTC` -- creada contra el calendario INCORRECTO (antes de la correccion de credenciales); no tiene evento real visible en el calendario de la doctora. Se puede dejar expirar o cancelar desde `/admin/reservas`.
- `referencia: F9843D1FBAD14B3D`, `id: 26dbd9ef-9136-488a-be4b-45605a52cadc`, acudiente "PRUEBA CLAUDE CODE - BORRAR 3", menor "PRUEBA - BORRAR 3", slot `2026-12-11T13:30-14:15 UTC`, `gcalEventId: fi7j6n5b7bhudn5mrvfqjs1c50` -- esta SI tiene un evento real y visible en el calendario de la doctora ("Consulta Pediatrica General F9843D1FBAD14B3D", vie 11 dic, 8:30am). Daniel la cancela desde `/admin/reservas` (Cloudflare Access) cuando confirme que ya no la necesita como evidencia.
- Un tercer intento (servicio 1, 2026-12-08T19:00) no llego a crearse (`SLOT_UNAVAILABLE`, el slot ya estaba ocupado) -- no dejo rastro en D1 ni en Calendar.
- `referencia` desconocida, slot `2026-12-15T13:30-14:15 UTC` -- quedo en estado `PENDIENTE` (sin evento real en Calendar) porque el intento de agregar `attendeeEmail` hizo fallar el insert con 403 (ver nota de correo arriba, ya revertido). Se purgara sola por el cron diario (`purgarEn`); no requiere accion.
- `referencia: 119DDC1E92D141A2`, `id: cf8c342f-0fdb-4d06-9057-ea51316287db`, slot `2026-12-15T14:15-15:00 UTC`, `gcalEventId: 4o9vlbtdajp9ra3u18cn127aj8` -- reserva real que confirma que el circuito quedo funcional tras la reversion. Daniel la cancela desde `/admin/reservas` cuando confirme que ya no la necesita como evidencia.
- `referencia: 9CCB62B9B2F34195`, `id: a4f45d97-d2f3-4e96-985e-6b139c86c18c`, slot `2026-12-18T13:30-14:15 UTC`, `gcalEventId: j684jc1q7svo7m1mchmcld99a8` -- reserva real que confirma el correo de confirmacion funcionando end-to-end (ver "Hecho"). Daniel la cancela desde `/admin/reservas` cuando confirme que ya no la necesita como evidencia.

## En curso

- Pendiente de decision humana: desplegar el build de Astro de este repo a `doctora-maria-bernarda.pages.dev` (reemplazando el sitio estatico/legacy que sigue publicado hoy) y configurar `PUBLIC_APPOINTMENTS_API_URL=https://appointments-core.danielferdeleon.workers.dev` en ese deploy, para que el formulario publico use el motor de citas real. No se hizo en esta sesion: es un cambio visible del sitio publico y requiere confirmacion aparte.
- Confirmado: `GOOGLE_CALENDAR_ID` ahora corresponde al calendario real de `pachecomartelomaria@gmail.com` (verificado visualmente), y la notificacion por correo de confirmacion de cita ahora funciona de punta a punta via Resend (ver "Hecho").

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
