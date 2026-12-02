# Frontend Backlog

Estado: direccion A+B seleccionada; backlog visual listo para planificacion. Registro
administrativo de cita agregado como subproyecto condicionado a privacidad, seguridad y
revision legal.

## Convenciones

- Prioridad: P0 critica, P1 alta, P2 media, P3 exploratoria.
- Complejidad: S, M, L.
- Estado: Ready despues de seleccionar direccion; Blocked si depende de privacidad, seguridad
  o contenido humano pendiente.

## Backlog

| ID | Prioridad | Estado | Complejidad | Objetivo | Dependencias | Criterio de aceptacion |
|---|---:|---|---:|---|---|---|
| FE-00 | P0 | Done | S | Seleccionar direccion creativa A+B | Aprobacion humana | Direccion A+B marcada como seleccionada |
| FE-01 | P0 | Ready | M | Extender tokens y resolver fuente | FE-00 | Tokens compatibles y politica de fuente documentada |
| FE-02 | P1 | Ready | M | Crear `SectionHeader`, `TrustStrip`, `FaqList` | FE-01 | Componentes accesibles sin contenido medico inventado |
| FE-03 | P0 | Ready | M | Crear `HomeHero` | FE-01 | H1 unico, CTA seguro, hero responsive |
| FE-04 | P0 | Ready | M | Crear seccion home `#servicios` | FE-02 | Header navega a servicios y cards renderizan |
| FE-05 | P1 | Ready | M | Crear seccion home `#perfil` | FE-02 | Perfil preview no inventa credenciales |
| FE-06 | P0 | Ready | M | Crear seccion home `#contacto` | FE-02 | Sin formularios clinicos, sin links ficticios |
| FE-07 | P0 | Ready | S | Corregir navegacion header | FE-04 FE-05 FE-06 | No quedan anchors inexistentes |
| FE-08 | P1 | Ready | M | Mejorar iconografia de servicios | FE-01 | Seis iconos diferenciados inline |
| FE-09 | P1 | Ready | M | Mejorar paginas internas | FE-02 | Servicios, perfil, contacto y 404 coherentes |
| FE-10 | P1 | Ready | S | FAQ administrativa | FE-02 | Preguntas sin diagnostico ni triage |
| FE-11 | P2 | Ready | M | CTA movil contextual | FE-06 | No cubre contenido y respeta estados pendientes |
| FE-12 | P2 | Ready | M | Motion polish | FE-01 | Motion solo en no-preference |
| FE-13 | P2 | Ready | M | Tratamiento de imagenes | FE-00 | Aspect ratios, lazy loading, placeholders |
| FE-14 | P0 | Ready | M | QA accesibilidad y navegacion | FE-03 FE-07 | Axe y Playwright sin hallazgos altos |
| FE-15 | P0 | Ready | M | Verificacion completa | FE-14 | `npm run verify` pasa o bloqueo documentado |
| REG-00 | P0 | Ready | S | Especificar registro administrativo de cita | Decision humana A+B y CTA registro | Documento de alcance, datos minimos y puertas de privacidad |
| REG-01 | P0 | Blocked | M | Disenar flujo `/registro` o `/solicitar-cita` | REG-00, revision legal | No solicita datos clinicos ni menores sin base legal clara |
| REG-02 | P0 | Blocked | L | Definir almacenamiento o entrega segura | REG-00, responsable humano | No hay base de datos sin seguridad, retencion y acceso definidos |
| REG-03 | P0 | Blocked | M | Consentimiento y politica de privacidad | REG-00, legal | Autorizacion expresa y derechos del titular visibles |
| REG-04 | P0 | Blocked | M | Antiabuso y operacion humana | REG-01 REG-02 | Turnstile/cupo/procedimiento definidos antes de publicar |

## P0 - Critico

### FE-00 - Seleccionar direccion creativa

**Objetivo:** escoger una direccion de `DESIGN_DIRECTIONS.md`.

**Archivos afectados:** documentos solamente.

**Estado:** completado con seleccion A+B el 2026-06-17.

**Riesgo cerrado:** implementar sin direccion generaria incoherencia visual.

### FE-03 - Hero de home

**Objetivo:** primera pantalla memorable, clara y segura.

**Archivos afectados:**

- `src/components/HomeHero.astro`
- `src/pages/index.astro`

**Riesgo:** inventar especialidad o contacto.

### FE-04 - Servicios en home

**Objetivo:** resolver el anchor `#servicios` y mostrar servicios confirmados.

**Archivos afectados:**

- `src/components/ServiceGrid.astro`
- `src/components/ServiceCard.astro`
- `src/pages/index.astro`

**Riesgo:** descripciones no aprobadas.

### FE-06 - Contacto seguro en home

**Objetivo:** resolver el anchor `#contacto` y reforzar privacidad.

**Archivos afectados:**

- `src/components/ContactPreview.astro`
- `src/pages/index.astro`

**Riesgo:** enlaces ficticios, CTA que parezca reserva real o registro sin privacidad aprobada.

### FE-07 - Header coherente

**Objetivo:** que la navegacion no prometa secciones inexistentes.

**Archivos afectados:**

- `src/components/Header.astro`

**Riesgo:** mala experiencia movil y anchors rotos.

### FE-14 - QA accesibilidad

**Objetivo:** verificar teclado, foco, reduced motion, contraste y landmarks.

**Archivos afectados:** pruebas existentes si aplica.

**Riesgo:** regresiones silenciosas.

## P1 - Alto

### FE-02 - Componentes base

**Objetivo:** evitar duplicacion y mantener coherencia entre home e internas.

### FE-05 - Perfil preview

**Objetivo:** aumentar confianza sin inventar credenciales.

### FE-08 - Iconografia de servicios

**Objetivo:** reducir repeticion y mejorar reconocimiento.

### FE-09 - Paginas internas

**Objetivo:** que rutas existentes se alineen con la nueva direccion.

### FE-10 - FAQ administrativa

**Objetivo:** responder dudas practicas sin entrar en consejo medico.

## P2 - Medio

### FE-11 - CTA movil contextual

**Objetivo:** facilitar contacto en movil cuando los canales esten aprobados.

**Condicion:** si contacto sigue pendiente, usar solo enlace a `/contacto` o texto seguro.

### FE-12 - Motion polish

**Objetivo:** dar dinamismo sin afectar accesibilidad.

### FE-13 - Imagenes

**Objetivo:** preparar soporte para fotografia real aprobada.

## P3 - Exploratorio

| ID | Objetivo | Nota |
|---|---|---|
| FE-X1 | Mini linea de tiempo de consulta | Solo con contenido aprobado |
| FE-X2 | Galeria de instalaciones | Requiere fotos reales y consentimiento |
| FE-X3 | Schema medico ampliado | Depende de fase 01-08 |
| FE-X4 | Microcopy por servicio | Requiere aprobacion de la doctora |

## Registro Administrativo De Cita

### REG-00 - Especificar registro administrativo

**Objetivo:** documentar el alcance del nuevo espacio de registro antes de implementar
formularios o almacenamiento.

**Datos permitidos inicialmente:** nombre del responsable, correo, telefono, medio preferido
de contacto, sede o ciudad de interes si aplica, autorizacion de tratamiento de datos y
aceptacion de politica de privacidad.

**Datos prohibidos inicialmente:** sintomas, diagnosticos, examenes, documentos medicos,
imagenes, historia clinica, formulas, urgencias y descripcion clinica detallada.

**Criterio de aceptacion:** el flujo queda definido como administrativo, con privacidad y
seguridad marcadas como bloqueantes de produccion.

### REG-01 - Disenar flujo de registro

**Objetivo:** definir UX, copy, estados y ruta de formulario.

**Riesgo:** formularios de salud mal delimitados pueden inducir envio de datos sensibles.

### REG-02 - Almacenamiento o entrega segura

**Objetivo:** decidir si los datos se guardan en base de datos, se envian por correo seguro,
o se gestionan con proveedor externo aprobado.

**Riesgo:** almacenar datos personales sin controles convierte el sitio estatico en sistema
operativo con obligaciones de seguridad y privacidad.

### REG-03 - Consentimiento y privacidad

**Objetivo:** redactar consentimiento, finalidad, derechos del titular, responsable,
retencion y canal para solicitudes de datos.

### REG-04 - Antiabuso y operacion

**Objetivo:** evitar spam, automatizacion abusiva y solicitudes sin responsable humano.

## Definition of Ready

Una tarea queda lista para ejecutar cuando:

- Hay direccion creativa seleccionada.
- No requiere contenido medico no aprobado.
- Tiene archivos afectados claros.
- Tiene criterio de aceptacion verificable.
- No introduce servicio pago ni dependencia pesada.
- Si captura datos personales, cuenta con privacidad, seguridad, responsable humano y revision
  legal definidas.

## Definition of Done

Una tarea queda completada cuando:

- Compila.
- Pasa pruebas aplicables.
- No rompe privacidad ni placeholders.
- Es navegable por teclado.
- Se reviso en movil y desktop.
- Se actualizo documentacion si cambio el sistema.
