# Modulo 5 - Componentes De SERVICIOS-SEC-03

Fecha: 2026-06-17

## Alcance

Este documento registra la especificacion conceptual de componentes para:

- Pagina: Servicios.
- Ruta propuesta: `/servicios`.
- Imagen de escritorio: `IMG-02`.
- Imagen movil: `IMG-05`.
- Seccion analizada: `SERVICIOS-SEC-03` - Areas de atencion y servicios pediatricos.

No analiza en profundidad Header, Hero, Contacto, Avisos, Footer ni otras paginas. No genera
codigo, no define arquitectura de carpetas y no selecciona framework.

## 1. Validacion De Entrada

| Dato | Resultado | Estado | Observaciones |
|---|---|---|---|
| Pagina | Servicios | Disponible | Confirmada por segmentacion. |
| Ruta | `/servicios` | Disponible | Confirmada. |
| Imagenes | `IMG-02`, `IMG-05` | Disponible | Escritorio y movil. |
| Seccion incluida | `SERVICIOS-SEC-03` | Disponible | Unica seccion con analisis detallado de Modulo 4. |
| Resultados Modulo 4 | Analisis de `SERVICIOS-SEC-03` | Disponible | Suficiente para definir componentes de esta seccion. |
| Otras paginas de referencia | No entregadas | Ausente | No se confirma reutilizacion fuera de Servicios. |

## 2. Inventario Aprobado De Componentes

| ID | Nombre sugerido | Categoria | Responsabilidad | Reutilizacion | Prioridad |
|---|---|---|---|---|---|
| `CMP-SERVICIOS-001` | `ServicesSection` | Especifico / Layout | Contener y delimitar el catalogo de servicios pediatricos. | Dentro de pagina | Critica |
| `CMP-SERVICIOS-002` | `ServicesGrid` | Layout | Organizar las tarjetas en grilla escritorio y lista movil. | Potencialmente reutilizable | Alta |
| `CMP-SERVICIOS-003` | `ServiceCard` | Contenido / Interactivo potencial | Presentar un servicio mediante icono, titulo, descripcion, estado editorial y accion aparente. | Potencial entre paginas | Critica |
| `CMP-SERVICIOS-004` | `EditorialStatusBadge` | Contenido | Mostrar que la descripcion esta pendiente de aprobacion. | Compartido potencial | Alta |
| `CMP-SERVICIOS-005` | `MobileServiceRevealControl` | Interactivo / Responsive | Permitir ver servicios ocultos inicialmente en movil. | Exclusivo o condicional | Alta |

## 3. Limites De Componente

| Candidato | Decision | Justificacion |
|---|---|---|
| Fondo claro de seccion | Integrar en `ServicesSection` | No tiene responsabilidad propia fuera del contenedor. |
| Grupo de tarjetas | Crear `ServicesGrid` | Organiza una coleccion repetida y cambia entre escritorio/movil. |
| Tarjeta individual | Crear `ServiceCard` | Se repite 6 veces, tiene datos variables y accion aparente. |
| Icono circular | Mantener interno de `ServiceCard` | No hay evidencia de uso independiente. |
| Badge de aprobacion | Crear `EditorialStatusBadge` | Se repite y expresa un estado editorial relevante. |
| Flecha de tarjeta | Mantener interna por ahora | La accion no esta definida; puede ser parte de `ServiceCard`. |
| `VER MAS SERVICIOS` | Crear `MobileServiceRevealControl` | Control movil con estado pendiente de expansion. |

## 4. Fichas Resumidas

### `CMP-SERVICIOS-001` - `ServicesSection`

**Responsabilidad:** delimitar la seccion de areas pediatricas y contener el listado de
servicios.

**Origen visual:** `SERVICIOS-SEC-03`, `IMG-02`, `IMG-05`.

**Componentes hijos:** `ServicesGrid`; opcionalmente `MobileServiceRevealControl` en movil.

**Estado:** listo para especificacion tecnica parcial.

**Nivel de certeza:** Alto.

### `CMP-SERVICIOS-002` - `ServicesGrid`

**Responsabilidad:** organizar `ServiceCard` como grilla 3x2 en escritorio y listado vertical
en movil.

**Datos necesarios:** lista de servicios.

**Responsive observado:** 6 tarjetas visibles en escritorio; 4 visibles inicialmente en movil.

**Riesgo:** ocultamiento movil de servicios 5 y 6 sin regla confirmada.

**Nivel de certeza:** Alto para estructura; medio para movil expandido.

### `CMP-SERVICIOS-003` - `ServiceCard`

**Responsabilidad:** presentar un servicio pediatrico individual.

**Elementos internos obligatorios:**

- Icono.
- Titulo.
- Descripcion.
- Badge editorial.
- Indicador de accion.

**Datos necesarios:** `id`, titulo, descripcion escritorio, descripcion movil opcional,
icono, estado editorial y accion/destino pendiente.

**Estados:** default visible; hover, focus y active son necesarios si la tarjeta o flecha es
interactiva, pero no estan representados.

**Nivel de certeza:** Alto para estructura; medio para interaccion.

### `CMP-SERVICIOS-004` - `EditorialStatusBadge`

**Responsabilidad:** comunicar que el contenido esta pendiente de aprobacion.

**Contenido visible:**

- "Descripcion detallada pendiente de aprobacion".
- "Descripcion pendiente de aprobacion".

**Riesgo:** copy inconsistente entre escritorio y movil.

**Estado:** requiere decision de copy canonico.

**Nivel de certeza:** Alto.

### `CMP-SERVICIOS-005` - `MobileServiceRevealControl`

**Responsabilidad:** mostrar mas servicios en movil.

**Origen visual:** `SERVICIOS-SEC-03-MOB-EL-01`.

**Estados necesarios:** default/cerrado y expandido.

**Aspecto no representado:** el estado expandido no aparece en las imagenes recibidas.

**Decision pendiente:** confirmar si revela tarjetas 5 y 6 y si cambia a "Ver menos servicios".

**Nivel de certeza:** Medio.

## 5. Modelo Conceptual Principal

| Campo | Proposito | Obligatorio | Multiplicidad | Estado |
|---|---|---|---|---|
| `id` | Identificar cada servicio | Si | Unico | Deducido |
| `title` | Nombre del servicio | Si | Unico | Visible |
| `description` | Descripcion aprobable | Si | Unico | Pendiente de validacion medica |
| `mobileDescription` | Variante textual movil | No | Opcional | Visible en IT-01 e IT-02 |
| `icon` | Apoyo visual del servicio | Si | Unico | Visible |
| `approvalStatus` | Estado editorial | Si | Unico | Visible |
| `actionTarget` | Destino de flecha/tarjeta | Pendiente | Opcional | No definido |
| `initiallyHiddenOnMobile` | Controlar visibilidad movil | No | Booleano conceptual | Deducido |

## 6. Arbol De Composicion

```text
ServicesSection
`-- ServicesGrid
    |-- ServiceCard x 6
    |   `-- EditorialStatusBadge
    `-- MobileServiceRevealControl
```

## 7. Responsive

| Componente | Escritorio | Movil | Tipo de cambio | Mismo componente |
|---|---|---|---|---|
| `ServicesSection` | Bloque completo bajo hero | Bloque bajo hero | Sin cambio estructural mayor | Si |
| `ServicesGrid` | Grilla 3x2 | Lista vertical, 4 visibles | Apilamiento y cantidad visible | Si |
| `ServiceCard` | Tarjeta en grilla | Tarjeta ancho completo | Cambio de orientacion/flujo | Si |
| `EditorialStatusBadge` | Texto largo | Texto mas corto | Cambio de copy | Si, con contenido pendiente |
| `MobileServiceRevealControl` | No aparece | Aparece bajo cuarta tarjeta | Exclusivo movil | Componente condicional |

## 8. Decisiones Pendientes Criticas

| Decision | Componentes afectados | Impacto | Prioridad | Responsable sugerido |
|---|---|---|---|---|
| Definir destino de flechas | `ServiceCard` | Cambia interaccion y requisitos | Alta | UX / Frontend / Producto |
| Confirmar comportamiento de `VER MAS SERVICIOS` | `ServicesGrid`, `MobileServiceRevealControl` | Define estado movil | Alta | UX / Frontend |
| Aprobar descripciones medicas | `ServiceCard` | Bloquea publicacion definitiva | Critica | Profesional medico |
| Unificar copy del badge | `EditorialStatusBadge` | Consistencia editorial | Media | Contenido / Profesional medico |
| Confirmar si tarjetas 5 y 6 deben ocultarse en movil | `ServicesGrid` | Visibilidad de servicios | Media | UX / Producto |

## 9. Componentes Descartados

| Elemento | Motivo | Tratamiento |
|---|---|---|
| Fondo claro | No tiene responsabilidad propia | Estilo de `ServicesSection` |
| Bordes/sombras | Decoracion estructural | Estilo de `ServiceCard` |
| Circulo de icono | Parte del patron de tarjeta | Elemento interno |
| Flecha individual | Accion no definida | Elemento interno pendiente |
| Titulo y descripcion aislados | Son contenido de tarjeta | Datos internos |

## 10. Resumen Ejecutivo

**Componentes identificados:** 5.

**Globales:** 0 confirmados en este alcance.

**Compartidos potenciales:** 2 (`ServiceCard`, `EditorialStatusBadge`).

**Especificos:** 1 (`ServicesSection`).

**Layout:** 2 (`ServicesSection`, `ServicesGrid`).

**Interactivos potenciales:** 2 (`ServiceCard`, `MobileServiceRevealControl`).

**Bloqueados:** comportamiento de flechas, expansion movil y aprobacion medica del contenido.

No se genero codigo, no se definieron carpetas y no se eligio framework.
