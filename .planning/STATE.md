---
state_version: 1.0
proyecto: doctora-maria-bernarda
objetivo: Reemplazar el sitio HTML estatico actual por un sitio publico en Astro para la consulta pediatrica, por fases y sin costo, sin publicar ningun dato ni contenido no aprobado por la doctora
estado: activo
hito: Fase 1 -- MVP publico
fase: 1 de 2 -- MVP publico (Fase 2, Agenda Digital, esta diferida)
last_updated: 2026-09-09T00:00:00-05:00
progreso: { fases_completas: 0, fases_totales: 2 }
---

# Estado del proyecto

<!--
Migrado al contrato de estado el 2026-08-13, conservando el contenido integro del
formato anterior (encabezados propios: "Estado Actual" / "Decisiones Vigentes" /
"Siguiente Accion", que ningun dialecto del parser reconocia, por lo que este
proyecto aportaba 0 pendientes al radar pese a tenerlos).

`last_updated` es deliberadamente 2026-08-10 y no la fecha de migracion: esa es la
ultima actualizacion real de contenido (la aclaracion humana sobre el sitio en
produccion). Estampar la fecha de hoy habria borrado el desfase que la regla
anti-desfase existe para detectar.
-->

## Hecho

- Auditoria de preparacion aprobada, exclusivamente para iniciar Fase 0.
- Astro estatico seleccionado tecnicamente mediante spike comparativo.
- Privacidad, hosting, analitica y paquete ejecutable de Fase 1 documentados.
- Datos faltantes organizados como placeholders seguros que bloquean produccion, no la construccion local.
- Material legado de `C:\Users\USUARIO\Desktop\Pagina WEB` analizado como antecedente; contenido candidato inventariado, sin aprobacion para publicar.
- Confirmado por declaracion humana: nombre completo, especialidad en Medicina Pediatrica y mas de 15 anos de experiencia regional.
- Confirmados como activos: patologia respiratoria, conducta y desarrollo, nutricion pediatrica, atencion al recien nacido, control de crecimiento y programas pediatricos especiales, todos prestados directamente por la doctora.

## En curso

- Revision final del plan de Fase 1.
- Despliegue del MVP en Cloudflare Pages completado; proyecto `consultorio-mbp` en producción con `https://114b8159.consultorio-mbp.pages.dev`.
- Dominio personalizado `mariabernardapaecheco.com` registrado en Pages y pendiente de configuración DNS.

## Pendiente

- Revisar y aprobar `.planning/phases/01-public-mvp/01-PLAN-REVIEW.md`; tras la aprobacion puede iniciar la construccion local siguiendo `01-PLAN.md`.
- Definir alcances y nombres publicables de los servicios confirmados.
- Investigar donde esta alojado el sitio real en produccion (desconocido).
- Asociar la zona DNS de `mariabernardapaecheco.com` y actualizar los nameservers; el token actual no tiene permiso `com.cloudflare.api.account.zone.create`.

## Bloqueado

- Implementacion Astro -- el MVP ya esta publicado en Cloudflare Pages; permanece pendiente la regularizacion de la auditoria de dependencias.
- Auditoria de salida de Fase 0 -- bloqueada por insumos y responsables humanos pendientes.
- Produccion -- el despliegue en Pages esta realizado; el dominio personalizado permanece bloqueado hasta completar zona DNS y nameservers.

## Decisiones

- Estrategia MVP gratuito y progresivo aprobada.
- Capacidades de agenda, automatizacion e IA permanecen diferidas (Fase 2).
- Antiguos planes externos reemplazados como fuentes operativas; este repositorio es la fuente unica de verdad.
- Ningun servicio pago puede adoptarse sin aprobacion humana.
- 2026-08-10, aclaracion humana: el sitio publicado en produccion hoy **no es este proyecto Astro** -- es HTML estatico sin control de versiones en `C:\Users\USUARIO\Desktop\BOVEDA\Desarrollo Web\Consultorio Web\Sitio Maria Bernarda Pacheco.html`. Este repositorio es un rediseno que aun no ha reemplazado nada en produccion. Ver `ADR-010` para el impacto sobre el canal `intake-web` de la Fase 2.
