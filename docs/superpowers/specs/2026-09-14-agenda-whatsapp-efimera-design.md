# Diseño: Agenda web y WhatsApp con datos efímeros

- **Fecha:** 2026-09-14
- **Estado:** aprobado para planificación por la coordinación del proyecto
- **Ámbito:** agenda automática, WhatsApp oficial, recordatorios, cancelación y reprogramación
- **Sustituye:** para este alcance, el modelo de perfiles y retención permanente de `2026-08-10-agenda-whatsapp-dashboard-design.md`

## Objetivo

Permitir que una familia reserve desde el sitio oficial o desde WhatsApp, reciba confirmación inmediata al confirmar un cupo disponible, y gestione cancelaciones o reprogramaciones por WhatsApp, sin crear un CRM ni acumular datos personales.

## Decisiones confirmadas

- El sitio web y WhatsApp llaman al mismo motor de agenda.
- La cita queda `CONFIRMADA` únicamente cuando D1 reserva el cupo y Google Calendar crea el evento.
- Un acudiente puede reservar para varios niños; una sola pediatra no puede tener dos reservas solapadas.
- El recordatorio automático se envía 24 horas antes mediante plantilla oficial de Meta.
- El paciente puede cancelar o reprogramar desde WhatsApp.
- No se piden ni almacenan síntomas, diagnósticos, documentos, motivo de consulta, fecha de nacimiento, EPS, correo ni conversaciones completas.
- El repositorio oficial contiene el sitio y el Worker. El proyecto `Consultorio Web` solo será referencia de migración hasta poder archivarse sin secretos.

## Arquitectura

```
Sitio Astro ───────────────┐
                            ├─ Worker appointments-core ── D1 temporal
WhatsApp Cloud API ─webhook─┤          │                       │
                            │          ├─ Google Calendar     ├─ KV: tokens y rate limits
Secretaria ─ dashboard ─────┘          └─ Cron: recordatorio y purga
```

El Worker es el único componente que crea, cancela o reprograma reservas. Los adaptadores HTTP, WhatsApp y dashboard validan su entrada y delegan al core; no contienen reglas de disponibilidad.

## Datos y retención

No habrá tablas de pacientes, acudientes ni menores persistentes. Una reserva activa contiene únicamente:

| Campo | Uso | Protección |
|---|---|---|
| Referencia aleatoria | identificar la reserva sin exponer contadores | UUID / código no secuencial |
| Nombre del acudiente y del niño | confirmar a quién corresponde el cupo | purga programada |
| Servicio, inicio, fin y estado | ejecutar la agenda | purga o anonimización programada |
| Hash HMAC del teléfono | buscar reservas del remitente sin indexar el número claro | clave secreta |
| Teléfono cifrado | enviar confirmación y recordatorio cuando exista consentimiento | AES-GCM; purga programada |

- La reserva creada por web se confirma en pantalla. El recordatorio y la autogestión por WhatsApp se habilitan solo cuando el usuario abre WhatsApp mediante un token de un solo uso y acepta enlazar el canal.
- Las reservas creadas dentro de WhatsApp usan el número remitente como canal enlazado.
- Los tokens viven en KV, se almacenan solo como hash y expiran a los 15 minutos.
- Los identificadores de mensajes de Meta se conservan 48 horas para deduplicar reintentos; nunca se conserva el cuerpo del mensaje.
- Los datos personales de una reserva se eliminan 7 días después de terminar la cita. Una cancelación elimina los datos personales al confirmarse, salvo la referencia y un registro técnico anonimizado para impedir reintentos.
- Google Calendar no recibe teléfono, nombre ni datos clínicos. El evento contiene solo la referencia aleatoria y el servicio; puede permanecer como registro operativo sin identificar a la familia.
- Logs y auditoría usan referencias internas, nunca nombres, teléfonos, tokens ni contenido de mensajes.

El plazo de 7 días es el valor de diseño propuesto y requiere aprobación del responsable humano de privacidad antes de producción.

## Flujos

### Reserva desde el sitio

1. La persona elige servicio, día y hora disponibles.
2. Escribe nombre del acudiente y nombre del niño; acepta la política de privacidad.
3. El Worker crea una retención exclusiva en D1 y crea el evento de Calendar.
4. Si ambas operaciones terminan, devuelve `CONFIRMADA`, referencia y un enlace de vinculación a WhatsApp.
5. Si Calendar falla, la reserva queda `PENDIENTE`, bloquea el cupo y el dashboard recibe una excepción; el usuario ve un mensaje administrativo neutro, nunca una confirmación.
6. Si la persona abre el enlace de WhatsApp dentro de 15 minutos, el número remitente queda enlazado a la reserva y recibe confirmación y recordatorio.

### Reserva desde WhatsApp

1. Meta entrega un webhook firmado; el Worker valida `X-Hub-Signature-256` y deduplica el mensaje.
2. Una FSM determinista solicita servicio, día, hora, nombre del acudiente y nombre del niño.
3. El resumen muestra una acción explícita de confirmar.
4. El core confirma la reserva y responde con referencia, fecha y hora. Entrada clínica, audio, imágenes o texto libre no administrativo se derivan a una persona, sin almacenarse.

### Cancelación y reprogramación

- “Mis citas” muestra solo reservas activas asociadas al hash del número remitente.
- Cancelar requiere una segunda confirmación y libera el cupo solo cuando Calendar también registra la cancelación o la excepción queda visible a la secretaria.
- Reprogramar reserva el nuevo cupo antes de liberar el anterior. Si no se puede reservar el nuevo, la reserva original sigue vigente.

### Recordatorio y purga

- Un Cron del Worker busca reservas enlazadas que inician entre 23 h 45 min y 24 h 15 min y aún no tienen `recordatorio_enviado_en`.
- Antes de enviar, marca el recordatorio de forma idempotente; una repetición no puede enviar dos plantillas.
- La plantilla incluye solo el servicio, fecha, hora y referencia. No incluye nombre de menor ni información clínica.
- Un Cron diario purga datos vencidos y deduplicadores vencidos.

## Seguridad y operación

- Solo WhatsApp Cloud API oficial; no WhatsApp Web, emuladores ni bibliotecas no oficiales.
- Secretos en Cloudflare Secrets o en `C:\Users\USUARIO\Privado\`; nunca en el repositorio.
- El webhook valida firma antes de procesar y responde rápidamente a Meta.
- Rate limit separado para API web y webhook, CORS limitado al dominio oficial.
- Dashboard tras Cloudflare Access; secretaria es responsable de excepciones.
- No se despliega ni se activan plantillas sin aprobación humana de privacidad, operación, costo y contenido.

## Criterios de salida

1. Una carrera de 100 confirmaciones del mismo cupo deja exactamente una reserva confirmada.
2. Sitio y WhatsApp muestran la misma disponibilidad.
3. Ninguna respuesta confirma una cita si Calendar falla.
4. El recordatorio se manda una sola vez y solo a un contacto enlazado.
5. La purga elimina todos los campos personales en el plazo aprobado.
6. Las pruebas cubren firma, deduplicación, autorización por número, cancelación, reprogramación, recordatorio y purga.
7. Una prueba real de Meta, Calendar y dashboard es ejecutada por la secretaria antes de producción.

## Fuera de alcance

- Diagnóstico, triage, IA clínica o IA administrativa.
- Historia clínica, pagos, documentos, correo, videoconsulta y perfil persistente de pacientes.
- Información clínica en mensajes, Calendar, logs o dashboard.
