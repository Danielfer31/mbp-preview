# WhatsApp conversacional sobre appointments-core — Plan de extensión

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (elegido por el usuario: ejecución nativa) para implementar este plan tarea por tarea. Los pasos usan casillas `- [ ]`.

**Goal:** Que el WhatsApp del consultorio conduzca el agendamiento como una conversación (cualquier primer mensaje, preguntas frecuentes, datos de paciente, horas ofrecidas), reutilizando el motor existente `workers/appointments-core`.

**Architecture:** Se conserva todo lo existente (D1, reservas efímeras con purga a 7 días, cliente de Calendar, webhook con firma y deduplicación, rutas `/admin` con Cloudflare Access, comandos `AGENDAR`, `MIS_CITAS`, `CANCELAR`, `REPROGRAMAR`, `VINCULAR:`). Se agrega una capa conversacional en `src/whatsapp/` que decide qué responder y llama a `crearReserva`, `disponibilidad`, `cancelarReserva` y `reprogramarReserva`. Todo lo nuevo queda detrás de una bandera apagada hasta que se cumplan las puertas humanas.

**Tech Stack:** TypeScript, Cloudflare Workers + D1 + KV, Vitest (`@cloudflare/vitest-pool-workers`), Google Calendar (cuenta de servicio), API de WhatsApp Cloud.

**Spec:** `docs/superpowers/specs/2026-11-09-bot-conversacional-whatsapp-design.md` (aprobado 2026-11-09). Las secciones 5, 7 y 9 de ese documento quedan **reemplazadas** por la sección "Rulings de arranque" de este plan, porque el sistema existente ya resuelve la plataforma, el aviso a la secretaria y la privacidad.
Contexto existente: `docs/superpowers/specs/2026-09-14-agenda-whatsapp-efimera-design.md`, `.planning/adr/ADR-010-agenda-digital.md`, `docs/operations/agenda-whatsapp-pilot-checklist.md`, `workers/appointments-core/README.md`.

## Global Constraints

- Trabajar solo en `workers/appointments-core/` y en `docs/`. No tocar `src/` (sitio Astro), `Consultorio Web/` ni `Consultorio Web V2/`. Un subproyecto por sesión.
- No sobrescribir ni revertir los cambios sin guardar de la rama `codex/manual-ejecutivo-pdf`. Antes de la primera edición se crea una rama nueva de trabajo (`propose_branch`) y solo se agregan archivos nuevos o se editan los de `workers/appointments-core/`.
- Los comandos existentes (`AGENDAR`, `MIS_CITAS`, `CANCELAR <ref>`, `REPROGRAMAR <ref>`, `VINCULAR:<token>`) y todas las pruebas actuales (`test/whatsapp-fsm.test.ts`, `whatsapp-webhook.test.ts`, `concurrency.test.ts`, `purge.test.ts`, `reminders.test.ts`) siguen pasando sin cambios.
- Calendar solo recibe servicio y referencia aleatoria. Ningún nombre, edad ni tipo de paciente va a Calendar, logs ni al dashboard.
- Los datos nuevos (edad en meses, tipo de paciente, franja) se guardan solo cifrados o en la sesión efímera, y se purgan con la misma regla de 7 días tras la cita. Nunca síntomas, diagnósticos ni documentos.
- La conversación nueva se activa con la variable `CONVERSATION_ENABLED` (por defecto `"false"`). Con la bandera apagada el comportamiento es idéntico al actual.
- Plantillas en español colombiano, fijas y revisadas por una persona; preguntas frecuentes con textos curados.
- Ningún agente de IA aprueba contenido médico, privacidad ni producción. No se despliega ni se activa la bandera sin las puertas humanas del checklist de piloto.
- `npm run build` y `npm test` desde `workers/appointments-core` son el gate de cada tarea; mostrar su salida como evidencia.

## Rulings de arranque

1. **Plataforma:** el bot es una extensión de `appointments-core`, no un Worker nuevo (decidido por el usuario el 2026-11-09).
2. **Aviso y cancelación por la secretaria:** se usa lo existente, `GET /admin/reservas` y `POST /admin/reservas/:id/cancelar` con Cloudflare Access. No se implementa detección de borrado en Calendar. La ventana de 2 horas del diseño queda como acuerdo operativo, no como regla de código. *Costo si es incorrecto:* una tarea posterior que bloquee la cancelación pasado el plazo.
3. **Datos nuevos:** tipo de paciente, edad en meses y franja requieren aprobación del responsable de privacidad (puerta humana nueva en el checklist de piloto). Mientras tanto la bandera permanece apagada.
4. **Duración y horario:** el repositorio hoy dice L–V 08:00–18:00 y sábado 08:00–12:00, con 45 min uniformes; la página pública dice lunes y miércoles 14:00–18:00, martes y viernes 08:30–12:30, con primera consulta de 1 hora. **No se cambia `schedule-config.ts` ni `0002_seed.sql` hasta que la doctora confirme cuál es el horario real** (Task 1). *Costo si es incorrecto:* el bot ofrecería horas en las que la doctora no atiende.
5. **Servicios:** la base tiene 6 servicios y la página describe 8. La conversación se apoya en la lista de la base; la correspondencia con la página se confirma con la doctora (Task 1).

## Review Focus

1. El paciente escribe audio, imagen, sticker o documento: respuesta de solo texto y regla de no enviar documentos médicos, sin romper el flujo.
2. Meta entrega dos veces el mismo mensaje: una sola respuesta (ya cubierto por la deduplicación; la capa nueva no debe romperlo).
3. Sesión abandonada y retomada pasadas las 24 horas del KV: no mezcla datos de dos solicitudes ni ofrece confirmar algo expirado.
4. Edad en formatos libres ("8 meses", "dos años y medio"): se acepta o se vuelve a preguntar; no se guarda texto sin interpretar.
5. Mensaje clínico o urgente en cualquier paso: aviso sin guardar el texto, y el flujo no se pierde.
6. La secretaria escribe en el chat desde su app: el bot deja de responder en ese chat.

---

## File Structure (todo bajo `workers/appointments-core/`)

```
src/whatsapp/messages.ts       # plantillas fijas + FAQ (nuevo)
src/whatsapp/parse.ts          # interpretar edad, tipo, franja, elección, texto clínico/urgente (nuevo)
src/whatsapp/conversation.ts   # capa conversacional pura + efectos (nuevo)
src/whatsapp/fsm.ts            # modificar: delegar a conversation.ts cuando la bandera está activa
src/whatsapp/webhook.ts        # modificar: leer ecos de la secretaria y marcar pausa por chat
src/types.ts                   # modificar: CONVERSATION_ENABLED en Env
migrations/0004_datos_conversacion.sql   # columnas cifradas para tipo y edad (nuevo)
test/messages.test.ts, parse.test.ts, conversation.test.ts, handoff.test.ts, conversation-sim.test.ts
scripts/spellcheck.ts          # revisión ortográfica de plantillas (nuevo)
docs/operations/agenda-whatsapp-pilot-checklist.md   # agregar puertas nuevas
```

---

### Task 1: Alinear horario, duraciones y servicios con la doctora

**Files:**
- Modify (solo tras confirmación): `workers/appointments-core/src/core/schedule-config.ts`, `migrations/0002_seed.sql` mediante una migración nueva `0005_ajuste_horario.sql` (no se reescribe una migración ya aplicada)
- Test: `workers/appointments-core/test/schedule-config.test.ts`

**Interfaces:**
- Produces: `PLANTILLA_SEMANAL: BloqueHorario[]` con el horario confirmado; duraciones por servicio en D1.

- [ ] **Step 1:** Pedir a la doctora (a través del usuario) confirmar horario real, duración de la primera consulta y control, y correspondencia de servicios con la página. Registrar la respuesta en `.planning/DECISION-LOG.md` como decisión de la doctora, no del agente. **Detener la tarea hasta tener respuesta.**
- [ ] **Step 2:** Escribir `schedule-config.test.ts` con el horario confirmado (por ejemplo, `PLANTILLA_SEMANAL` contiene exactamente lunes y miércoles 14:00–18:00, martes y viernes 08:30–12:30 si esa es la respuesta) y que jueves, sábado y domingo no tienen bloques.
- [ ] **Step 3:** `npm test -- schedule-config`. Esperado: FALLA.
- [ ] **Step 4:** Ajustar `schedule-config.ts` y, si cambian duraciones o servicios, escribir `0005_ajuste_horario.sql`.
- [ ] **Step 5:** `npm test`. Esperado: todas las pruebas, nuevas y existentes, PASAN. Commit `feat: align schedule with doctor-confirmed hours`.

### Task 2: Plantillas, preguntas frecuentes y ortografía

**Files:**
- Create: `src/whatsapp/messages.ts`, `scripts/spellcheck.ts`
- Test: `test/messages.test.ts`

**Interfaces:**
- Produces: `export const MSG: Record<MsgKey, (v?: Record<string, string>) => string>`; `export type MsgKey = 'saludo' | 'consentimiento' | 'pregunta_nuevo_o_control' | 'pregunta_acudiente' | 'pregunta_menor' | 'pregunta_edad' | 'pregunta_tipo' | 'pregunta_franja' | 'oferta_horas' | 'confirmacion' | 'reintento_dato' | 'aviso_clinico' | 'urgencia' | 'solo_texto' | 'sin_horas' | 'derivado_a_secretaria' | 'no_se' | 'retomar' | 'sesion_vencida'`; `export const FAQ: { id: string; keywords: string[]; answer: string }[]`; `export function matchFaq(text: string): string | null`.

- [ ] **Step 1: Pruebas:** `ninguna_plantilla_deja_llaves_sin_reemplazar`; `confirmacion_incluye_fecha_hora_referencia_direccion_y_que_llevar`; `aviso_clinico_menciona_urgencias_y_no_enviar_documentos`; `faq_responde_duracion_y_que_llevar`; `faq_responde_prepagada_y_poliza`; `faq_responde_horarios_confirmados`; `faq_sin_coincidencia_devuelve_null`; `ortografia_sin_errores` (`nspell` + `dictionary-es`, con lista blanca de nombres propios).
- [ ] **Step 2:** `npm test -- messages`. Esperado: FALLA.
- [ ] **Step 3:** Redactar plantillas y FAQ con la información de la sección 3 de la spec y los horarios confirmados en Task 1. Cada texto de FAQ cita su origen en un comentario.
- [ ] **Step 4:** `npm test -- messages`. Esperado: PASA.
- [ ] **Step 5:** Commit `feat: spanish templates and faq for conversational whatsapp`.

### Task 3: Interpretación de datos libres

**Files:**
- Create: `src/whatsapp/parse.ts`
- Test: `test/parse.test.ts`

**Interfaces:**
- Produces: `parseAge(text: string): { months: number } | null`; `parseTipo(text: string): 'particular' | 'prepagada' | 'poliza' | null`; `parseFranja(text: string): 'manana' | 'tarde' | null`; `parseYesNo(text: string): boolean | null`; `parseNuevoControl(text: string): 'primera' | 'control' | null`; `looksClinical(text: string): boolean`; `looksUrgent(text: string): boolean`; `parseChoice(text: string, n: number): number | null`.
- `looksClinical` amplía la lista actual de `resemblesClinicalText` en `fsm.ts`; `fsm.ts` pasa a usar esta función para no tener dos listas.

- [ ] **Step 1: Pruebas:** edad ("8 meses" → 8, "2 años" → 24, "dos años y medio" → 30, "3" → 36, "recién nacido" → 0, "abc" → null, "200 años" → null); tipo ("prepago" → prepagada, "póliza" → poliza, "particular" → particular, "no sé" → null); franja ("en la mañana" → manana, "por la tarde" → tarde); elección ("la 2", "2", "segunda" → 2; "5" con n=3 → null); clínico ("tiene fiebre desde ayer" → true; "quiero una cita" → false); urgente ("no respira bien", "convulsiona" → true).
- [ ] **Step 2:** `npm test -- parse`. Esperado: FALLA.
- [ ] **Step 3:** Implementar con normalización de tildes y mayúsculas, sin modelo de lenguaje.
- [ ] **Step 4:** `npm test -- parse && npm test -- whatsapp-fsm`. Esperado: PASAN ambas (la prueba existente no cambia).
- [ ] **Step 5:** Commit `feat: free-text parsing for whatsapp conversation`.

### Task 4: Capa conversacional

**Files:**
- Create: `src/whatsapp/conversation.ts`, `migrations/0004_datos_conversacion.sql`
- Modify: `src/whatsapp/fsm.ts` (delegar cuando `CONVERSATION_ENABLED === "true"`), `src/types.ts`
- Test: `test/conversation.test.ts`

**Interfaces:**
- Consumes: `MSG`, `matchFaq`, `parse*`, `disponibilidad`, `crearReserva`.
- Produces: `export type Draft = { consent?: boolean; kind?: 'primera' | 'control'; acudiente?: string; menor?: string; edadMeses?: number; tipo?: 'particular' | 'prepagada' | 'poliza'; franja?: 'manana' | 'tarde'; ofrecidas?: Slot[]; rechazadas?: string[]; updatedAt: string }`; `export async function conversar(env: Env, waId: string, text: string, now: Date): Promise<OutboundMessage[]>`.
- La migración agrega a `reservas` las columnas `tipo_cifrado` y `edad_cifrada` (nulas), incluidas en la purga existente.

- [ ] **Step 1: Pruebas:** `camino_feliz_primer_mensaje_cualquiera_recoge_todo_y_confirma`; `sin_consentimiento_no_recoge_datos`; `dato_invalido_repite_la_misma_pregunta`; `dato_dado_antes_no_se_vuelve_a_pedir`; `ofrece_3_horas_de_la_franja_sin_pedir_fecha`; `rechaza_las_3_pide_otras_sin_repetirlas`; `pregunta_frecuente_en_medio_responde_y_repite_la_pregunta_pendiente`; `sintomas_responden_aviso_y_no_guardan_el_texto`; `urgencia_responde_urgencias`; `retoma_antes_de_24h_y_pide_empezar_de_nuevo_despues`; `hora_ocupada_al_confirmar_ofrece_otra` (reutiliza `ConflictoError`); `bandera_apagada_conserva_el_comportamiento_actual`; `los_comandos_existentes_siguen_funcionando_con_la_bandera_encendida`.
- [ ] **Step 2:** `npm test -- conversation`. Esperado: FALLA.
- [ ] **Step 3:** Implementar `conversar`: el borrador vive en KV con la misma clave hash y TTL de 24 horas que usa hoy la sesión; cada dato se guarda antes de responder; las horas salen de `disponibilidad` y la reserva se crea con `crearReserva` (que ya vuelve a comprobar Calendar).
- [ ] **Step 4:** `npm test`. Esperado: TODAS PASAN, incluidas las existentes.
- [ ] **Step 5:** Commit `feat: conversational layer behind feature flag`.

### Task 5: Pausa cuando escribe la secretaria

**Files:**
- Modify: `src/whatsapp/webhook.ts`
- Test: `test/handoff.test.ts`

**Interfaces:**
- Produces: `parseEcho(payload: unknown): { to: string } | null`; clave KV `pausa:<hash del número>` con TTL de 12 horas.

- [ ] **Step 1: Pruebas:** `eco_de_la_app_marca_pausa_para_ese_paciente`; `chat_en_pausa_no_recibe_respuesta_automatica`; `pausa_vence_a_las_12_horas`; `paciente_pide_secretaria_activa_pausa_y_responde_derivado`; `payload_desconocido_no_falla`.
- [ ] **Step 2:** `npm test -- handoff`. Esperado: FALLA.
- [ ] **Step 3:** Leer el evento de eco de la coexistencia (`smb_message_echoes`) en el webhook; esta tarea solo sirve si Meta acepta la coexistencia del número (pendiente humano). Si no, la pausa por palabra clave sigue funcionando.
- [ ] **Step 4:** `npm test`. Esperado: PASA.
- [ ] **Step 5:** Commit `feat: pause bot when staff replies`.

### Task 6: Simulación completa y puertas humanas

**Files:**
- Create: `test/conversation-sim.test.ts`
- Modify: `docs/operations/agenda-whatsapp-pilot-checklist.md`

- [ ] **Step 1: Pruebas de conversación completa:** paciente nuevo de principio a fin; cambia de idea y rechaza horas dos veces; se va y vuelve al día siguiente; dos pacientes por la misma hora (una cita, el otro recibe otra oferta); envía síntomas y una foto; escribe en inglés (respuesta en español y el flujo sigue); la secretaria cancela desde `/admin` y el paciente consulta `MIS_CITAS`.
- [ ] **Step 2:** `npm test -- conversation-sim`. Esperado: FALLA hasta completar el resto.
- [ ] **Step 3:** Agregar al checklist de piloto las puertas nuevas: aprobación de privacidad para edad, tipo y franja; la doctora aprueba plantillas y FAQ; intento de coexistencia del número con Meta y su resultado; revisión del nombre visible de la cuenta ("Dr Edilberto Imitola") y del sitio web del perfil; persona designada que enciende `CONVERSATION_ENABLED`.
- [ ] **Step 4:** Desde `workers/appointments-core`: `npm ci && npm run build && npm test`. Esperado: sin errores y todas las pruebas PASAN. Desde la raíz del sitio, `npm run verify` para confirmar que el sitio público no se dañó. Guardar ambas salidas como evidencia.
- [ ] **Step 5:** Commit `test: end-to-end conversation simulation and pilot gates`. Una persona lee todas las plantillas de `messages.ts` y las aprueba por escrito antes de cualquier prueba con pacientes.

---

## Self-Review

- **Cobertura de la spec:** flujo (sección 4) → Tasks 2–4; antimetas (sección 6) → Tasks 3–5 y las pruebas existentes de concurrencia; aviso y cancelación por la secretaria (sección 7) → ruling 2; reglas de agenda (sección 8) → Task 1 y ruling 4; privacidad (sección 9) → ruling 3 y restricciones globales; pruebas (sección 10) → Task 6; pendientes (sección 11) → Task 1 y Task 6.
- **Lo que no se cubre a propósito:** detección de borrado en Calendar y aviso por invitación (sustituidos por `/admin`), cola propia de sincronización, base nueva (se usa D1 y KV existentes).
- **Tipos:** `Draft`, `Slot`, `OutboundMessage`, `MsgKey` se definen una vez; `Slot` y `OutboundMessage` ya existen en `fsm.ts` y se importan, no se redefinen.
- **Riesgo abierto:** el horario y los servicios del repositorio no coinciden con la página; Task 1 se detiene hasta que la doctora confirme.
