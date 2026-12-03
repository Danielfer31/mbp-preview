# Detección de borrado en Google Calendar — Diseño

**Fecha:** 2026-12-01
**Estado:** Aprobado por el usuario el 2026-12-01 (conversación de diseño).
**Contexto previo:** `docs/superpowers/plans/2026-11-09-whatsapp-conversacional-extension.md` excluyó esto
a propósito de su alcance ("Lo que no se cubre a propósito: detección de borrado en Calendar y aviso
por invitación, sustituidos por `/admin`"). Este documento cierra ese pendiente.

## 1. Intención y por qué

Hoy el único camino para cancelar una reserva es `POST /admin/reservas/:id/cancelar`, que borra el
evento de Calendar y marca `reservas.estado = 'CANCELADA'` en el mismo paso. Si la doctora o la
secretaria borran el evento directamente desde la app de Google Calendar (en el celular, por
ejemplo), ese camino nunca se ejecuta: D1 sigue diciendo `CONFIRMADA`, el cupo sigue bloqueado para
nuevos pacientes, y el paciente original no se entera de que ya no tiene cita. Esta feature cierra esa
grieta: detecta el borrado hecho fuera del sistema y reconcilia el estado de D1 con Calendar.

## 2. Goals / Non-goals / Anti-goals

**Goals**
- Si un evento con `gcal_event_id` conocido deja de existir en Calendar, la reserva correspondiente
  pasa a `CANCELADA` en D1 y libera el cupo (vía el índice/condición que ya usa `cancelarReserva`).
- La secretaria puede ver, desde `/admin`, qué reservas se cancelaron así (para decidir si avisa al
  paciente y cómo), separado de las canceladas por el flujo normal.
- Queda registro en `auditoria` de que la cancelación vino de la sincronización, no de una persona.

**Non-goals (quedan fuera de este diseño, no se construyen ahora)**
- Aviso automático al paciente por WhatsApp. Necesita una plantilla nueva aprobada por la doctora
  (puerta del checklist de piloto); queda como mejora futura explícita, no implícita.
- Detectar que un evento fue *modificado* (hora/fecha cambiada) desde Calendar, solo que fue
  *borrado*. Reprogramar sigue siendo exclusivamente vía `/admin`.
- Sincronizar en sentido inverso creación de eventos hechos a mano en Calendar hacia D1 (esos nunca
  tuvieron `reserva_id`; no hay nada que reconciliar).

**Anti-goals (fallaría el diseño si pasa esto)**
- Que una corrida de sincronización cancele reservas que siguen vigentes en Calendar (falso
  positivo) — esto es peor que no tener la feature, porque le quitaría citas reales a pacientes.
- Que el primer arranque (sin token de sincronización previo) interprete "no tengo historial" como
  "todo lo anterior fue borrado".

## 3. Restricciones del proyecto

- Cloudflare Workers + D1 + KV, costo cero recurrente (ADR-010). Nada de servicios de terceros
  nuevos.
- Ningún agente de IA enciende nada en producción ni aprueba plantillas de paciente (checklist de
  piloto).
- `reservas` es el modelo vivo (no `citas`/`appointments-core.ts`, que esta sesión identificó como
  código de una etapa anterior ya no usado por el webhook ni por `/admin`; confirmar con una
  búsqueda de referencias antes de tocarlo, pero no se modifica como parte de esta feature).
- Patrón ya establecido en el proyecto: ante un estado ambiguo, fallar hacia una persona, nunca
  decidir y comunicar solo (mismo principio que "Calendar caído → `PENDIENTE`, nunca `CONFIRMADA`
  a la fuerza").

## 4. Enfoques considerados

### A — Sincronización incremental por `syncToken` (elegido)

En cada corrida, pedir a la Calendar API solo los eventos cambiados desde la última corrida
(`GET /calendars/{id}/events?syncToken=...`), guardando el `nextSyncToken` en KV (mismo patrón que
ya usa `client.ts` para cachear el token de acceso OAuth). Los eventos borrados llegan en esa misma
respuesta con `status: "cancelled"`.

- **A favor:** un solo llamado barato por corrida: nada de infraestructura nueva, nada de
  renovación periódica, se apoya en KV que ya está en uso para lo mismo (cacheo de tokens).
- **En contra:** la detección tiene el retraso del intervalo del cron, no es instantánea.

### B — Push notifications (`events.watch`)

Registrar un canal que Google llama (POST) cuando algo cambia en el calendario.

- **A favor:** casi instantáneo.
- **En contra:** el canal vence cada 7 días y hay que renovarlo con otro cron de todas formas; la
  notificación en sí no trae los datos del cambio — hay que llamar a `events.list` con `syncToken`
  igual que en el Enfoque A, así que B no elimina A, solo le agrega una capa encima. Más piezas para
  un caso de uso que no es urgente en segundos.

**Elegido: A.** B se descarta porque no resuelve nada que A no resuelva ya, a cambio de más
infraestructura para mantener viva (canal + su renovación).

### Aviso al paciente: automático vs. cola para la secretaria (elegido)

Ya decidido en la conversación de diseño: **cola para la secretaria**, no aviso automático. Razones
(ver sección 2, Non-goals): evita una puerta de aprobación nueva (plantilla), y un borrado en
Calendar es ambiguo (puede ser un error de la doctora, o que está a punto de recrear el evento) —
comunicarle al paciente antes de que una persona confirme la intención es peor que el retraso de
esperar a la secretaria.

## 5. Lo decidido (vinculante para el plan)

1. Mecanismo: sync incremental por `syncToken`, guardado en KV con una clave propia (no reusar la
   del token OAuth).
2. Corre en un cron **separado** del de recordatorios/purga (que sigue a las 5am), con intervalo
   más corto — propuesta: cada 30 minutos — porque el propósito es que la secretaria se entere el
   mismo día, no al día siguiente. `scheduled()` distingue qué cron disparó por `controller.cron`.
3. Primer arranque (sin `syncToken` previo en KV): establece la línea base y guarda el token, **sin
   marcar ninguna reserva como cancelada** en esa corrida (anti-goal de la sección 2).
4. Si Calendar responde `410` (token de sync vencido o inválido): se descarta el token guardado y se
   trata la siguiente corrida como primer arranque (punto 3) — nunca se asume "borrado" ante un
   token inválido. Esa ventana sin detección no queda en silencio: se inserta una fila en
   `auditoria` (`actor = 'sync-calendar'`, `accion = 'RESET_SYNC_TOKEN'`) para que quede visible que
   hubo un hueco, en línea con la regla del proyecto de alertar, no solo registrar (A09). *Mi
   decisión, no cambia el alcance — lo reviso con uds. en la entrega.*
5. Reconciliación: por cada evento recibido con `status: "cancelled"`, buscar en `reservas` por
   `gcal_event_id` con `estado = 'CONFIRMADA'`; si existe, marcar `estado = 'CANCELADA'` y
   `cancelada_por_sync = 1` (columna nueva, migración `0005_cancelacion_por_sync.sql`), e insertar
   en `auditoria` con `actor = 'sync-calendar'`. Si no existe ninguna fila así (ya estaba cancelada,
   o el evento no es nuestro), no hacer nada.
6. Nuevo endpoint de solo lectura bajo `/admin` (mismo Access que el resto): devuelve las reservas
   con `cancelada_por_sync = 1`, más recientes primero, filtrando `purgar_en > ahora` — la purga
   normal no borra la fila, solo le pone en `NULL` los datos de contacto, así que sin este filtro
   la fila se quedaría apareciendo vacía para siempre en vez de desaparecer. *Corrección de esta
   sesión sobre el primer borrador: antes decía "deja de aparecer sola" sin especificar el filtro
   que lo logra.*
   **Decidido (2026-12-01): sin teléfono.** Devuelve los mismos campos que `GET /admin/reservas`
   hoy (`acudienteNombre`, `menorNombre`, `servicio`, `inicio`, `fin`, `estado`) — nada de contacto
   descifrado. La secretaria ve qué se canceló y busca al paciente por otro medio si decide avisar;
   no se agrega la superficie de PII nueva que hubiera significado descifrar teléfono sobre HTTP.
7. Sin aviso automático al paciente (sección 2). Mejora futura explícita, no implícita.

## 6. Lo que queda a cargo de quien implemente

- Nombre exacto de la clave KV del sync token y de la función nueva en `calendar/client.ts`
  (algo como `syncEventosCancelados(env, calendarId)`).
- Manejo de paginación de la respuesta de `events.list` (puede venir en varias páginas; el
  `nextSyncToken` solo aparece en la última).
- Intervalo exacto del cron nuevo en `wrangler.toml` (esta sesión propone cada 30 minutos; puede
  ajustarse sin cambiar el diseño).
- Forma exacta de la respuesta JSON del endpoint nuevo de `/admin` y su ruta (`/admin/reservas/canceladas-por-sync` es la propuesta, puede renombrarse).
- Tests: primer arranque no cancela nada; `syncToken` válido con un evento `cancelled` cancela la
  reserva correcta y libera el cupo; token `410` no cancela nada y resetea a primer arranque; un
  evento `cancelled` que no corresponde a ninguna reserva `CONFIRMADA` no rompe nada; dos corridas
  seguidas no cancelan dos veces la misma reserva.

## 7. Estado: aprobado

Todas las preguntas abiertas de la revisión se resolvieron (sección 5.6, 5.4). Intervalo del cron
(propuesta: 30 min) y nombre exacto del endpoint quedan como detalle del builder (sección 6), sin
impacto en lo que se construye. Diseño aprobado el 2026-12-01; siguiente paso es el plan ejecutable.
