# Roadmap Del Producto

## Fase 0 - Fundacion Y Descubrimiento

**Objetivo:** convertir decisiones preliminares en una base ejecutable y aprobada.

**Entregables:** informacion de negocio, contenido inicial, ADR de stack, politica de datos,
modelo de amenazas, prototipo de contenido, CI documental y backlog trazado.

**Salida:** todas las verificaciones de `.planning/phases/00-foundation/00-VERIFICATION.md`
deben estar aprobadas.

## Fase 1 - Sitio Publico MVP

**Objetivo:** publicar una experiencia profesional completa con contacto humano.

**Incluye:** inicio, perfil, servicios, sedes, contacto, privacidad, SEO, accesibilidad,
rendimiento y analitica privada.

**Excluye:** almacenamiento de solicitudes, reservas reales, dashboard, WhatsApp automatizado e IA.

**Plans:** 9 plans en 6 waves (replanificado con feedback cross-AI de 01-REVIEWS.md).

Plans:

- [ ] 01-01-PLAN.md — Fundacion Astro auditada + CI base endurecido
- [ ] 01-02-PLAN.md — Contrato de contenido + manifiesto de aprobacion a prueba de manipulacion (H1, H5)
- [ ] 01-03-PLAN.md — Sistema visual y layout (lang=es, disclaimer persistente, accesibilidad)
- [ ] 01-04-PLAN.md — Paginas publicas + sedes/horarios + canal alternativo + 404
- [ ] 01-05-PLAN.md — SEO, headers de seguridad y CI anti-hardcodeo de contenido (H2)
- [ ] 01-06-PLAN.md — Calidad automatizada completa + hardening de GitHub Actions + secret scan
- [ ] 01-07-PLAN.md — Revision humana del preview + matriz de accesibilidad manual
- [ ] 01-08-PLAN.md — Sustitucion de contenido + tres puertas de aprobacion + schema medico
- [ ] 01-09-PLAN.md — Despliegue Cloudflare, verificacion post-deploy y rollback (H3, H4)

## Fase 2 - Agenda Digital

**Objetivo:** permitir reservas reales via web y WhatsApp con un motor de citas propio
(Workers + D1 + KV), sin depender de un SaaS de pago.

**Puerta de entrada:** ADR-010 aprobado (reemplaza a ADR-007 -- Easy!Appointments descartado),
alojamiento sin costo recurrente, responsable operativo, costo total y contingencia manual --
cumplida.

**Incluye:** motor de reservas (disponibilidad, creacion, cancelacion, reprogramacion) en
`workers/appointments-core`; bot de WhatsApp conversacional (FSM), detras del flag
`CONVERSATION_ENABLED` y apagado por defecto; deteccion de borrado directo de una cita en
Google Calendar, con reconciliacion en D1 y panel de solo lectura para secretaria en `/admin`.

**Excluye:** notificacion automatica al paciente cuando una cita se cancela por sync de
Calendar (decision explicita); activacion en produccion del bot conversacional (pendiente
checklist de aprobacion humana).

**Plans:** 3 plans, todos ejecutados.

Plans:

- [x] 02-01-PLAN.md — Fundacion del Worker: D1, migraciones y cliente de Google Calendar
- [x] 02-02-PLAN.md — Nucleo del motor de citas: cifrado, reservas y entrypoint
- [x] 02-03-PLAN.md — Pruebas de concurrencia y cobertura del nucleo

**Estado:** implementado en `workers/appointments-core` (145/145 tests). Entregado en el
PR #1 (`feat/whatsapp-conversacional` -> `main`), abierto y pendiente de revision y merge.
Bloqueado temporalmente: CI no corre por un problema de facturacion en la cuenta de GitHub.

## Fase 3 - Operacion Y Observabilidad

**Objetivo:** incorporar visibilidad, auditoria y procedimientos operativos proporcionales
al volumen real.

## Fase 4 - WhatsApp Oficial Y Automatizaciones

**Objetivo:** reducir trabajo repetitivo sin perder control humano.

**Puerta de entrada:** volumen que justifique automatizacion, WhatsApp Cloud API oficial,
consentimiento, plantillas, presupuesto y handoff probado.

## Fase 5 - IA Administrativa En Modo Sombra

**Objetivo:** evaluar si la IA mejora tiempos sin introducir respuestas clinicas o acciones
no autorizadas.

**Puerta de entrada:** caso de negocio, proveedor y costo aprobados, evaluaciones, politica
determinista y revision humana.

## Fase 6 - Piloto Y Produccion Controlada

**Objetivo:** validar operacion real, continuidad y mejora sostenible.

**Salida:** auditoria sin hallazgos altos, responsabilidades activas, recuperacion probada
y metricas dentro de umbral.
