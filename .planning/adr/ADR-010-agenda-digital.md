# ADR-010 - Arquitectura De Agenda Digital, Dashboard Y Canal WhatsApp

- Fecha: 2026-08-10
- Estado: recomendado; adopcion pendiente de aprobacion humana
- Decision: motor de citas propio (`appointments-core`) sobre Cloudflare Workers + D1 + KV,
  con Google Calendar como fuente de verdad de disponibilidad. Reemplaza la evaluacion de
  Easy!Appointments abierta en ADR-007.
- Supersede: ADR-007 (evaluacion de Easy!Appointments) — evaluado y descartado, ver Alternativas.
- Documento fuente: `docs/superpowers/specs/2026-08-10-agenda-whatsapp-dashboard-design.md`
  (diseno aprobado en sesion, pendiente de revision humana).

## Motivo

El consultorio agenda por WhatsApp de forma manual: sin registro consultable, sin metricas,
disponibilidad solo en la cabeza de quien contesta. Se requiere agendar desde la web y por
WhatsApp, ver todas las citas en un dashboard permanente, y notificar cada cita al correo del
consultorio — a un volumen de ~30 citas/mes (~1,5/dia habil), 1 sede.

## Decisiones Adoptadas

| # | Decision | Alternativas descartadas | Razon |
|---|---|---|---|
| D1 | WhatsApp Cloud API oficial (Meta) | Baileys/whatsapp-web.js; BSP | Librerias no oficiales violan ToS y arriesgan el numero de un consultorio medico. BSP anade costo y dependencia |
| D2 | Google Calendar = fuente de verdad de citas | BD propia; Easy!Appointments | La doctora ve su agenda en el celular sin aprender nada nuevo. Contingencia manual trivial |
| D3 | Cloudflare Workers + D1 + KV | n8n; VPS; Supabase | El sitio ya va a Cloudflare (ADR-008). Cero costo recurrente, sin servidor que parchear. Cumple `FREE-FIRST-POLICY` |
| D4 | Bot determinista, sin LLM | LLM con herramientas; hibrido | No puede inventar ni dar consejo medico. Auditable, costo cero. IA sigue diferida a Fase 5 |
| D5 | Bot agenda en firme; secretaria supervisa | Bot propone y humano confirma | Hay secretaria dedicada. El paciente sale con hora en mano; ella corrige desde el dashboard |
| D6 | Correo: notificacion + invitacion `.ics` | Solo copia interna; correo como entrada | Cubre consultorio y paciente sin parsear correo libre |
| D7 | ~~Numero nuevo para el bot~~ — **revisada 2026-09-16, ver D7-REVISADA en DECISION-LOG.md** | Migrar el numero actual | Motivo original: un numero migrado a Cloud API por la via clasica deja de funcionar en la app de WhatsApp Business. Revision: se mantiene el numero actual (+57 324 3363349) usando la modalidad *coexistence* de Meta, que conecta el mismo numero a Cloud API sin desconectarlo de la app |
| D8 | Motivo de consulta si se captura, con controles reforzados | No capturarlo | La secretaria lo necesita para organizar la agenda. Dato sensible bajo Ley 1581/2012 arts. 5-6: consentimiento explicito, opcional, cifrado, retencion 30 dias post-cita |
| D9 | `profesional_id` en el modelo desde el inicio | Asumir una sola agenda | `CNT-C07` menciona tres pediatras en estado `verificar`. Llevar el campo con un profesional configurado cuesta casi nada; anadirlo despues obliga a redisenar |

## Alternativas Y Salida

**Easy!Appointments (ADR-007) — evaluado, descartado.** Solucion de terceros autoalojada:
anade una superficie operativa (servidor, actualizaciones, backups) que Cloudflare Workers +
D1 no requiere, y no resuelve por si sola la integracion con WhatsApp Cloud API ni el modelo
de datos de acudiente/menor N-a-N que exige la pediatria. Se prefiere D2+D3 por costo cero
recurrente y por dejar la agenda visible en el Google Calendar que la doctora ya usa.

**Salida:** el core (`appointments-core`) no sabe que es WhatsApp ni Cloudflare; expone
`disponibilidad/crearCita/cancelar/reprogramar`. Si Cloudflare deja de ser viable, el core es
portable a cualquier runtime Node/Workers-compatible; Google Calendar permanece como fuente de
verdad sin cambios. Contingencia manual: la secretaria sigue el calendario directamente si el
sistema cae.

## Nota: Sitio Real Vs. Rediseno Astro (2026-08-10)

El diseno fuente (§5.1, `intake-web`) asume que el formulario web llama al core desde el sitio
Astro de este repositorio. Aclaracion humana: **el sitio publicado en produccion hoy no es
Astro** — es HTML estatico en
`C:\Users\USUARIO\Desktop\BOVEDA\Desarrollo Web\Consultorio Web\Sitio Maria Bernarda Pacheco.html`,
sin control de versiones, sin pipeline de build. El proyecto Astro/GSD de este repositorio es
un rediseno que aun no ha reemplazado nada en produccion (`STATE.md`: "Implementacion del
producto: no iniciada").

**Consecuencia para D3 y `intake-web`:** el canal `web` (formulario que llama a
`appointments-core`) debe integrarse contra el sitio HTML estatico real, no contra el proyecto
Astro. Opciones a decidir antes de Etapa 3 (`§15`): (a) insertar un `<script>` o `<form>` que
llame al Worker por `fetch` directamente desde el HTML actual, sin tocar el resto del sitio;
(b) esperar a que el rediseno Astro reemplace el sitio en produccion y construir `intake-web`
ahi. No bloquea Etapa 1 (`appointments-core` es independiente del canal web), pero **si
bloquea Etapa 3**.

**Alojamiento del sitio real:** desconocido — sin `.git`, sin rastro de proveedor de deploy en
la carpeta `Consultorio Web`. Pendiente de averiguar antes de decidir la integracion del canal
web.

## Fuera De Alcance De Esta ADR

IA de cualquier tipo (Fase 5), historia clinica, pagos/facturacion, atencion de urgencias por
WhatsApp (`CNT-O05` permanece rechazado). D7 revisada 2026-09-16: ya no aplica exclusion de
numero nuevo, se mantiene el numero actual via coexistence — ver DECISION-LOG.md.

## Controles

- Credenciales de Meta, service account de Google y clave de correo en Cloudflare Secrets.
  Nunca en el repositorio.
- Dashboard tras Cloudflare Access (gratis hasta 50 usuarios).
- El bot no diagnostica, no recomienda, no interpreta sintomas; escala ante audio, foto o
  mensaje clinico.
- `motivo_nota` cifrado (AES-GCM), opcional, nunca en Calendar/correo/`.ics`/logs, retencion
  30 dias post-cita.

## Puerta De Entrada De Fase 2 (Roadmap) — Estado

`ROADMAP.md` exige para abrir Fase 2: ADR aprobado (esta ADR, pendiente de aprobacion
humana), alojamiento, responsable operativo, costo total y contingencia manual.

| Requisito | Estado |
|---|---|
| ADR de arquitectura | Redactado en este documento, pendiente de aprobacion humana |
| Alojamiento | Cloudflare Workers + D1 + KV (extiende ADR-008); **sin dominio establecido todavia** (declaracion humana 2026-08-10). Cuenta y dominio bajo control humano designado, sin confirmar |
| Responsable operativo | **Secretaria** (asignado, declaracion humana 2026-08-10) |
| Costo total | Sin estimar formalmente; unico costo variable identificado son las plantillas de WhatsApp (ver `BUDGET.md` escenario D, pendiente) |
| Contingencia manual | Definida arriba (secretaria sigue el calendario directamente) |

**Esta ADR no cierra por si sola la puerta de Fase 2** — faltan aprobacion humana de la ADR,
dominio establecido y costo total estimado. Responsable operativo ya resuelto.

## Preguntas Abiertas Q1/Q2 — Resueltas (2026-08-10)

Declaracion humana:

- **Q1** (una o tres pediatras — `CNT-C07`): **una sola pediatra**. El modelo mantiene
  `profesional_id` (D9) por costo casi nulo, pero la seed de Etapa 1 carga una sola fila en
  `profesionales`.
- **Q2** (duraciones de servicios — `§13`): **maximo 45 minutos por servicio**, aplicado de
  forma uniforme a los 6 servicios activos:
  1. Consulta Pediatrica General
  2. Patologia Respiratoria
  3. Conducta y Desarrollo
  4. Nutricion Pediatrica
  5. Atencion al Recien Nacido
  6. Control de Crecimiento

Con 08:00-18:00 L-V y 08:00-12:00 sabado y slots de 45 min, la capacidad supera con holgura
la demanda declarada de ~1,5 citas/dia (§3.1 del diseno).
