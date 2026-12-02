# Registro De Decisiones

| ID | Fecha | Decision | Estado | Motivo |
|---|---|---|---|---|
| ADR-001 | 2026-06-12 | Este repositorio es la unica fuente operativa | Aprobada | Evitar planes incompatibles |
| ADR-002 | 2026-06-12 | Adoptar estrategia MVP gratuito y progresivo | Aprobada | Reducir costo y sobrearquitectura |
| ADR-003 | 2026-06-12 | Excluir IA, Chatwoot, Redis y orquestador complejo del MVP | Aprobada | No existe necesidad validada |
| ADR-004 | 2026-06-12 | Usar contenido en Git por defecto | Aprobada | Costo cero y trazabilidad |
| ADR-005 | 2026-06-12 | Seleccionar generador web definitivo mediante prototipo en Fase 0 | Pendiente | Comparar Astro y exportacion estatica de Next.js |
| ADR-006 | 2026-06-12 | No almacenar solicitudes de contacto en el MVP inicial | Aprobada | Minimizar datos y operacion |
| ADR-007 | 2026-06-12 | Evaluar Easy!Appointments antes de agenda digital | Resuelta, superada por ADR-010 | Easy!Appointments descartado: anade superficie operativa que Cloudflare Workers+D1 no requiere |
| ADR-010 | 2026-08-10 | Motor de citas propio (Workers+D1+KV) con Google Calendar como fuente de verdad | Recomendada, pendiente de aprobacion humana | Costo cero recurrente, agenda visible donde la doctora ya la usa; ver documento de diseno del 2026-08-10 |
| Q1-RESUELTA | 2026-08-10 | Una sola pediatra atiende (no tres) | Aprobada | Declaracion humana |
| Q2-RESUELTA | 2026-08-10 | Duracion uniforme de 45 min para los 6 servicios activos | Aprobada | Declaracion humana |
| RACI-AGENDA | 2026-08-10 | Responsable operativo de la agenda digital: la secretaria | Aprobada | Declaracion humana |
| D7-REVISADA | 2026-09-16 | Revierte D7 (ADR-010): el numero actual (+57 324 3363349) se mantiene, no se compra numero nuevo | Aprobada | Declaracion humana via WhatsApp. Se conecta via modalidad coexistence de Meta (WhatsApp Business App + Cloud API sobre el mismo numero), no via migracion clasica. Pendiente verificar en el flujo de registro que coexistence este disponible para esta WABA antes de vincular |

