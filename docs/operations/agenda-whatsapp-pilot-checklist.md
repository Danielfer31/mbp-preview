# Checklist de piloto: agenda web y WhatsApp

Este runbook aplica al Worker `workers/appointments-core`. La página pública oficial y
lista de la consulta no se reemplaza ni se publica como parte de este piloto; su integración
es una decisión separada y requiere aprobación de contenido.

## Puertas humanas antes de activar producción

- [ ] Responsable de privacidad aprueba el plazo de eliminación de 7 días, las categorías
      almacenadas y el canal de solicitudes de eliminación.
- [ ] La doctora aprueba nombres de servicios, horarios, textos de agenda y la plantilla
      que verá la familia.
- [ ] Responsable operativo aprueba el flujo de secretaria, excepciones `PENDIENTE` y
      escalamiento manual.
- [ ] Coordinación técnica aprueba el dominio permitido, Cloudflare Access, rollback y
      responsable de guardia.
- [ ] Persona autorizada configura el número oficial de WhatsApp Cloud API, verificación
      de Meta, plantilla utilitaria aprobada y límite mensual de gasto.
- [ ] Persona autorizada crea la cuenta de servicio de Google Calendar y comparte el
      calendario correcto con permisos mínimos.
- [ ] Ninguna clave, token, archivo `.dev.vars` o credencial queda en el repositorio.

### Puertas humanas de la conversación (`CONVERSATION_ENABLED`)

La capa conversacional queda apagada por defecto (`CONVERSATION_ENABLED` ausente o distinta de
`"true"`). Ningún agente de IA enciende la bandera ni aprueba estos puntos.

- [ ] Responsable de privacidad aprueba por escrito los datos nuevos: edad en meses, tipo de
      paciente (particular, prepagada o póliza) y franja preferida. Se guardan cifrados y se
      purgan con el plazo de 7 días (migración `0004_datos_conversacion.sql`).
- [ ] La doctora lee y aprueba por escrito todas las plantillas de `src/whatsapp/messages.ts` y
      las preguntas frecuentes, incluida la regla de no dar precios por este canal.
- [ ] La doctora confirma duraciones (primera consulta de 1 hora frente a 45 minutos uniformes en
      la base) y la correspondencia entre los 6 servicios de la base y los 8 de la página.
      Mientras tanto la conversación usa el servicio 1 (primera vez) y el 6 (control).
- [ ] Persona autorizada intenta la coexistencia del número +57 324 336 3349 con Meta (app
      Business versión 2.24.17 o superior, sin dispositivos vinculados) y registra el resultado.
      La disponibilidad en Colombia no está confirmada en la documentación oficial. Sin
      coexistencia, la pausa por eco de la secretaria no funciona; queda solo la pausa cuando el
      paciente pide hablar con una persona.
- [ ] Persona autorizada revisa el nombre visible del perfil del número ("Dr Edilberto Imitola")
      y el sitio web asociado antes de abrirlo a pacientes.
- [ ] Operación acuerda que la secretaria revisa `GET /admin/reservas` y cancela con
      `POST /admin/reservas/:id/cancelar` dentro de las 2 horas siguientes a cada cita
      agendada (acuerdo operativo; el código no bloquea la cancelación pasado ese plazo).
- [ ] Una persona designada, no un agente, enciende `CONVERSATION_ENABLED=true` tras recorrer la
      prueba no productiva con el número de prueba.

## Configuración controlada

1. Configurar los secretos del Worker con `wrangler secret put`; no copiar valores reales
   desde `C:\Users\USUARIO\Privado\` a la bóveda.
2. Configurar `ACCESS_TEAM_DOMAIN`, `ACCESS_AUDIENCE` y `ADMIN_EMAIL_ALLOWLIST` en el
   entorno de operación.
3. Aplicar migraciones D1 y comprobar que `reservas_slot_activo` existe.
4. Configurar el Cron diario del Worker y verificar que el nombre de plantilla coincide con
   la plantilla aprobada por Meta.
5. Registrar el dominio del sitio oficial en la política CORS del Worker. No cambiar el
   dominio de la página oficial durante esta prueba.

## Prueba no productiva

Usar un número de prueba y datos administrativos ficticios. No enviar síntomas, diagnósticos,
documentos, EPS, fecha de nacimiento, correo ni motivo de consulta.

1. Crear una reserva desde el adaptador web y comprobar `CONFIRMADA` solo después de crear
   el evento en Google Calendar.
2. Confirmar que el resumen de Calendar contiene únicamente servicio y referencia aleatoria.
3. Abrir el handoff de WhatsApp, completar `VINCULAR:<token>` y ejecutar `MIS_CITAS`.
4. Repetir el webhook con el mismo `message.id`; debe producir una sola respuesta.
5. Intentar `CANCELAR` desde otro número; no debe encontrar la reserva.
6. Simular Calendar caído; la reserva debe quedar `PENDIENTE` y nunca mostrarse como confirmada.
7. Ejecutar dos veces el job de recordatorio; debe enviarse una sola plantilla.
8. Ejecutar purga con reloj controlado; nombres, HMAC y ciphertext deben quedar en `NULL`.
9. Confirmar que `GET /admin/reservas` exige Cloudflare Access y no devuelve contacto cifrado.

## Verificación técnica

Desde `workers/appointments-core`:

```text
npm ci
npm run build
npm test
```

Desde la raíz del sitio, únicamente para validar que la versión pública oficial no se dañó:

```text
npm run verify
```

Conservar la salida de ambos comandos como evidencia del piloto. No desplegar automáticamente
por el hecho de que las pruebas pasen.

## Rollback e incidentes

- Desactivar el Cron y el webhook en Meta; mantener visible el canal humano de la página.
- Si Calendar falla, no confirmar manualmente desde el Worker: resolver la excepción desde
  la operación y registrar la acción sin datos personales en logs.
- Si se detecta exposición de secreto, revocarlo inmediatamente, rotarlo fuera de la bóveda
  y revisar el historial del repositorio.
- Si se detecta un dato clínico en entrada, no copiarlo a tickets, logs, Calendar o dashboard;
  derivar a una persona por el canal aprobado.
- Restaurar la versión anterior del Worker mediante el despliegue versionado de Cloudflare.
- La vuelta a producción requiere las mismas aprobaciones humanas que la activación inicial.

## Evidencia de implementación

| Requisito | Evidencia técnica |
|---|---|
| Unicidad de cupo | `migrations/0003_reservas_efimeras.sql`, `test/reservas-schema.test.ts` |
| Contacto efímero | `src/core/contact.ts`, `test/contact.test.ts` |
| Reserva atómica | `src/core/reservas.ts`, `test/reservas.test.ts` |
| API web | `src/http/routes.ts`, `test/http.test.ts` |
| Firma y deduplicación Meta | `src/whatsapp/webhook.ts`, `test/whatsapp-webhook.test.ts` |
| Autorización por número | `src/whatsapp/fsm.ts`, `test/whatsapp-fsm.test.ts` |
| Recordatorio y purga | `src/jobs/reminders.ts`, `test/reminders.test.ts`, `test/purge.test.ts` |
| Access de secretaria | `src/http/admin-routes.ts`, `test/admin-routes.test.ts` |
