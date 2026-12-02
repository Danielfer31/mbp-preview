# Frontend Implementation Plan

Estado: direccion creativa seleccionada; implementacion de frontend visual lista para
planificacion. El registro administrativo de cita queda como subproyecto separado con puertas
de privacidad, seguridad y revision legal antes de implementar captura de datos.

Direccion seleccionada: A+B - Consulta Serena y Familiar con narrativa editorial preventiva.

> Para implementar este plan: primero crear plan de ejecucion. No iniciar captura o
> almacenamiento de datos personales hasta aprobar la especificacion del registro
> administrativo de cita.

## Goal

Elevar el frontend del sitio publico MVP de la Doctora Maria Bernarlda con una direccion visual seleccionada, manteniendo privacidad, accesibilidad, rendimiento y placeholders seguros.

## Architecture

Astro estatico con componentes `.astro` reutilizables, CSS custom properties y JS minimo. La home se convierte en experiencia completa con secciones ancladas reales. Las paginas internas reutilizan componentes de seccion, cards, contacto y FAQ.

## Tech Stack

- Astro 6.4.6.
- CSS custom properties.
- JavaScript nativo pequeno para nav/reveal.
- Playwright, Vitest, axe y Lighthouse CI existentes.

## Global Constraints

- No almacenar datos clinicos, sintomas, documentos medicos ni conversaciones completas.
- No automatizar diagnostico, triage o recomendaciones medicas.
- No formularios clinicos ni agenda real automatizada en el MVP publico.
- El nuevo registro administrativo de cita solo puede pedir datos personales minimos para
  contacto y requiere consentimiento, politica de privacidad, responsable humano, seguridad
  operativa y revision legal antes de produccion.
- No tracking ni analytics en el lanzamiento inicial.
- No servicios pagos sin aprobacion humana.
- Produccion permanece bloqueada por placeholders.
- Motion solo con `prefers-reduced-motion: no-preference`.

## Precondiciones

- Direccion creativa A+B seleccionada en `DESIGN_DIRECTIONS.md`.
- Coherencia aprobada entre `referencias/insumos-diseno/FRONTEND_RESEARCH.md`, `DESIGN_DIRECTIONS.md`, `referencias/insumos-diseno/DESIGN_SYSTEM_EXTENSION.md`, este plan y el codigo actual.
- Decidir fuente: Josefin Sans local, Google Fonts aprobado o stack del sistema.
- Aprobar si el CTA "Agendar cita" apuntara provisionalmente a `/registro` o
  `/solicitar-cita`.
- Aprobar especificacion del registro administrativo de cita antes de crear formularios,
  almacenamiento o integraciones.

## Inventario actual

### Reutilizar

- `src/layouts/BaseLayout.astro`
- `src/components/Header.astro`
- `src/components/Footer.astro`
- `src/components/PlaceholderNotice.astro`
- `src/components/SafeContactCard.astro`
- `src/components/LocationsHours.astro`
- `src/components/SeoHead.astro`
- `src/lib/placeholders.ts`
- `src/lib/approval.ts`

### Refactorizar

- `src/pages/index.astro`: convertir en home completa.
- `src/components/ServiceCard.astro`: iconos especificos, variantes y estados.
- `src/styles/tokens.css`: agregar tokens semanticos.
- `src/styles/global.css`: revisar fuente externa, motion y utilidades.
- `src/components/Header.astro`: corregir links a anchors o rutas reales.

### Crear

- `src/components/SectionHeader.astro`
- `src/components/HomeHero.astro`
- `src/components/TrustStrip.astro`
- `src/components/ServiceGrid.astro`
- `src/components/ProfilePreview.astro`
- `src/components/ContactPreview.astro`
- `src/components/FaqList.astro`
- `src/components/icons/ServiceIcons.astro` o SVG inline por componente

### Crear en subproyecto de registro, despues de aprobacion especifica

- Pagina de registro administrativo de cita (`/registro` o `/solicitar-cita`).
- Componentes de formulario administrativo.
- Texto legal de consentimiento y autorizacion de tratamiento de datos personales.
- Mecanismo de almacenamiento o entrega segura a operador humano.
- Validaciones, antiabuso, auditoria y procedimiento de eliminacion/conservacion.

## Revision de coherencia previa

| Documento/codigo | Estado | Accion requerida |
|---|---|---|
| `referencias/insumos-diseno/FRONTEND_RESEARCH.md` | Nuevo | Usar como evidencia, no como implementacion |
| `DESIGN_DIRECTIONS.md` | Nuevo | Seleccionar una direccion |
| `referencias/insumos-diseno/DESIGN_SYSTEM_EXTENSION.md` | Nuevo | Aplicar solo tokens de la direccion seleccionada |
| `01-UI-SPEC.md` | Parcialmente obsoleto | No reintroducir terracota ni sistema de fuentes antiguo |
| `tokens.css` | Actualizado a marca real | Extender sin romper variables existentes |
| `index.astro` | Incompleto para nav actual | Crear secciones con ids reales |
| `Header.astro` | Apunta a anchors home | Corregir segun nueva home |

## Tasks

### Task FE-00: Gate de seleccion creativa

**Objetivo:** registrar la direccion elegida antes de tocar codigo.

**Archivos afectados:**

- Modificar: `DESIGN_DIRECTIONS.md`
- Modificar: `FRONTEND_IMPLEMENTATION_PLAN.md`

**Implementacion:**

- Marcar la direccion A+B seleccionada.
- Registrar fecha y aprobador humano.
- Registrar que el flujo de registro administrativo de cita es subproyecto separado.

**Criterios de aceptacion:**

- El documento indica una unica direccion seleccionada.
- El plan ya no queda bloqueado por decision creativa.
- El plan mantiene bloqueada la captura de datos personales hasta aprobacion de privacidad y
  seguridad.
- No se modifica codigo en esta tarea.

**Pruebas:**

- Revision manual.

**Prioridad:** critica.

### Task FE-01: Tokens y coherencia global

**Objetivo:** extender tokens sin romper el sistema actual.

**Archivos afectados:**

- Modificar: `src/styles/tokens.css`
- Modificar: `src/styles/global.css`

**Implementacion:**

- Agregar tokens semanticos de color, contenedor, sombra y motion.
- Reducir tracking movil en botones y headings largos.
- Decidir y aplicar politica de fuente.
- Mantener motion dentro de `prefers-reduced-motion`.

**Criterios de aceptacion:**

- No se elimina ninguna variable usada por componentes actuales.
- No hay transiciones fuera de `prefers-reduced-motion`.
- El contraste de texto principal se mantiene AA.

**Pruebas:**

- `npm run check`
- `npm run test`
- Inspeccion visual movil/desktop.

**Prioridad:** critica.

### Task FE-02: Componentes base de seccion

**Objetivo:** crear bloques reutilizables para la nueva home.

**Archivos afectados:**

- Crear: `src/components/SectionHeader.astro`
- Crear: `src/components/TrustStrip.astro`
- Crear: `src/components/FaqList.astro`

**Implementacion:**

- `SectionHeader`: kicker, titulo, descripcion opcional.
- `TrustStrip`: items aprobados o placeholders seguros.
- `FaqList`: `<details>` con preguntas administrativas.

**Criterios de aceptacion:**

- Componentes no hardcodean afirmaciones medicas no aprobadas.
- FAQ no incluye diagnostico, sintomas o triage.
- Navegacion por teclado funciona.

**Pruebas:**

- `npm run check`
- Axe en pagina que los use.

**Prioridad:** alta.

### Task FE-03: Hero y narrativa de home

**Objetivo:** reemplazar el hero plano por el hero de la direccion seleccionada.

**Archivos afectados:**

- Crear: `src/components/HomeHero.astro`
- Modificar: `src/pages/index.astro`

**Implementacion:**

- Nombre y especialidad desde contenido existente.
- CTA "Agendar cita" dirigido al flujo de registro aprobado o deshabilitado si el flujo no
  tiene privacidad y seguridad aprobadas.
- Media visual con placeholder si no hay foto aprobada.
- Microdisclaimer visible.

**Criterios de aceptacion:**

- H1 unico.
- CTA sin `href` si el flujo de registro o contacto esta bloqueado.
- Hero no depende de JS.
- Mobile no tiene texto sobre imagen que comprometa legibilidad.

**Pruebas:**

- Playwright screenshot desktop y mobile.
- Axe home.

**Prioridad:** critica.

### Task FE-04: Servicios en home y tarjetas mejoradas

**Objetivo:** crear seccion `id="servicios"` y mejorar `ServiceCard`.

**Archivos afectados:**

- Crear: `src/components/ServiceGrid.astro`
- Modificar: `src/components/ServiceCard.astro`
- Modificar: `src/pages/index.astro`

**Implementacion:**

- Renderizar 6 servicios confirmados.
- Usar iconos diferenciados.
- Mantener placeholder para descripciones.
- Evitar contenido medico no aprobado.

**Criterios de aceptacion:**

- `Header` puede navegar a `/#servicios`.
- Cada servicio tiene titulo visible.
- Descripciones pendientes se muestran como pendientes.

**Pruebas:**

- Playwright: click en nav servicios.
- Axe.

**Prioridad:** critica.

### Task FE-05: Perfil y confianza

**Objetivo:** crear seccion `id="perfil"` en home con preview profesional.

**Archivos afectados:**

- Crear: `src/components/ProfilePreview.astro`
- Modificar: `src/pages/index.astro`

**Implementacion:**

- Mostrar nombre, enfoque y credenciales aprobadas.
- Si faltan credenciales, mostrar placeholder seguro.
- Enlazar a `/perfil`.

**Criterios de aceptacion:**

- No inventa registro profesional.
- El bloque explica limites de informacion pendiente.
- `Header` puede navegar a `/#perfil`.

**Pruebas:**

- Playwright: click en nav perfil.
- Revision de contenido contra placeholders.

**Prioridad:** alta.

### Task FE-06: Contacto seguro en home

**Objetivo:** crear seccion `id="contacto"` sin formularios clinicos y con ruta clara hacia
contacto o registro administrativo aprobado.

**Archivos afectados:**

- Crear: `src/components/ContactPreview.astro`
- Modificar: `src/pages/index.astro`

**Implementacion:**

- Reutilizar `SafeContactCard` o link a pagina contacto.
- Mostrar aviso de no enviar informacion clinica.
- Mostrar ruta a `/contacto`.
- Si existe registro administrativo aprobado, mostrar CTA secundario hacia la ruta de registro.

**Criterios de aceptacion:**

- No hay inputs clinicos.
- No se piden sintomas, diagnosticos, resultados, documentos medicos ni historia clinica.
- No hay enlaces ficticios.
- `Header` puede navegar a `/#contacto`.

**Pruebas:**

- Playwright: click en nav contacto.
- Axe.

**Prioridad:** critica.

### Task FE-07: Header y navegacion

**Objetivo:** alinear navegacion con la nueva home y rutas internas.

**Archivos afectados:**

- Modificar: `src/components/Header.astro`

**Implementacion:**

- Confirmar comportamiento para home e internas.
- Cerrar menu movil al navegar.
- Mantener Escape y `aria-expanded`.
- Definir si "Agendar cita" aparece en desktop y menu movil como enlace a registro aprobado,
  o como CTA deshabilitado con razon visible.

**Criterios de aceptacion:**

- Links no apuntan a anchors inexistentes.
- Focus vuelve al toggle al cerrar con Escape.
- CTA no contradice estado de contacto, registro o privacidad pendiente.

**Pruebas:**

- Playwright menu movil.
- Axe header.

**Prioridad:** critica.

### Task FE-08: Paginas internas y 404

**Objetivo:** llevar lenguaje visual seleccionado a servicios, perfil, contacto y 404.

**Archivos afectados:**

- Modificar: `src/pages/servicios.astro`
- Modificar: `src/pages/perfil.astro`
- Modificar: `src/pages/contacto.astro`
- Modificar: `src/pages/404.astro`

**Implementacion:**

- Reutilizar `SectionHeader`.
- Unificar bandas, cards y CTAs.
- Mantener disclaimers.

**Criterios de aceptacion:**

- Paginas internas se sienten parte del mismo sistema.
- No aparecen formularios.
- 404 ofrece salida clara.

**Pruebas:**

- Playwright rutas principales.
- Axe rutas principales.

**Prioridad:** media.

### Task FE-09: QA visual, accesibilidad y rendimiento

**Objetivo:** verificar que la extension cumple Fase 1.

**Archivos afectados:**

- Modificar tests existentes si aplica.
- No crear snapshots fragiles salvo decision explicita.

**Implementacion:**

- Ejecutar suite local.
- Revisar mobile y desktop.
- Validar reduced motion.
- Revisar contraste.

**Criterios de aceptacion:**

- `npm run verify` pasa o se documenta bloqueo externo.
- No hay hallazgos altos de accesibilidad.
- No hay regresion obvia de LCP/CLS/INP.

**Pruebas:**

- `npm run verify`
- Capturas Playwright.

**Prioridad:** critica.

## Riesgos tecnicos

- Fuente externa puede afectar privacidad/rendimiento.
- Fotografias reales pueden requerir consentimiento y optimizacion.
- Mucho tracking puede romper movil.
- Animaciones nuevas pueden crear regresiones si no se encapsulan.
- La home puede duplicar contenido de paginas internas; usar previews, no copias completas.

## Criterios de aceptacion globales

- La direccion seleccionada se reconoce visualmente.
- La marca MBP se conserva.
- La home tiene anchors reales para header.
- No se capturan datos personales en el sitio publico base.
- Si se habilita el subproyecto de registro, captura solo datos administrativos minimos con
  consentimiento, politica de privacidad, responsable humano y controles aprobados.
- No se agregan dependencias innecesarias.
- El sitio sigue siendo estatico y verificable.
