# Design System Extension

Estado: propuesta. No implementar hasta seleccionar direccion creativa.

## 1. Objetivo

Extender el sistema actual sin reemplazarlo. La base sigue siendo `src/styles/tokens.css` y `src/styles/global.css`; esta propuesta define tokens, reglas y componentes esperados para la siguiente iteracion visual.

## 2. Elementos existentes que deben conservarse

- Paleta real MBP:
  - `--color-primary: #2D320F`
  - `--color-lavender: #DCCDFF`
  - `--color-sage: #C8CD91`
  - `--color-teal: #87AAAF`
  - `--color-cream: #F0F0E6`
  - `--color-white: #FFFFFF`
- Disclaimer clinico persistente.
- CTAs deshabilitados sin `href` cuando hay placeholders.
- `prefers-reduced-motion` como puerta de movimiento.
- Skip link, focus visible y touch target minimo.
- Componentes Astro nativos.

## 3. Elementos que deben refinarse

| Elemento | Problema | Refinamiento |
|---|---|---|
| Google Fonts remoto | Posible choque con privacidad/rendimiento | Servir Josefin localmente o registrar decision de dependencia externa |
| Tracking amplio | Riesgo de legibilidad movil | Definir tracking por rol y reducir en botones largos |
| Radios | `14px` y `22px` pueden sentirse demasiado suaves | Limitar cards operativas a 8-12px; reservar 14px para marca |
| Iconos | Placeholder generico repetido | Crear set de 6 iconos lineales inline |
| Hero | Plano y sin anclas de narrativa | Agregar layout modular y soporte para foto/placeholder |
| Motion | Tokens existen, pero catalogo incompleto | Normalizar reveal, hover, accordion, nav y CTA |

## 4. Elementos nuevos que deben anadirse

### Tokens de color semantico

```css
:root {
  --color-bg-page: var(--color-cream);
  --color-bg-soft: #F7F6EF;
  --color-bg-lavender: var(--color-lavender);
  --color-bg-sage: #E4E7C6;
  --color-bg-teal: #D9E8EA;
  --color-action: var(--color-primary);
  --color-action-hover: #3D4420;
  --color-warning-bg: #FFF7E6;
  --color-warning-border: #E6C977;
  --color-shadow: 45 50 15;
}
```

### Tokens de tipografia

```css
:root {
  --tracking-display: 0.28em;
  --tracking-section: 0.20em;
  --tracking-label: 0.35em;
  --tracking-button: 0.22em;
  --tracking-body: 0.01em;

  --text-kicker: 0.75rem;
  --text-body-lg: 1.125rem;
  --text-meta: 0.8125rem;
}
```

Regla: ningun parrafo debe usar tracking mayor a `0.02em`. Ningun boton en movil debe exceder `0.18em` si el texto supera 16 caracteres.

### Tokens de elevacion

```css
:root {
  --shadow-card: 0 8px 24px rgb(var(--color-shadow) / 0.08);
  --shadow-card-hover: 0 14px 36px rgb(var(--color-shadow) / 0.12);
  --shadow-nav: 0 1px 8px rgb(var(--color-shadow) / 0.08);
}
```

### Tokens de movimiento

```css
:root {
  --motion-fast: 160ms;
  --motion-base: 240ms;
  --motion-slow: 520ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.16, 1, 0.3, 1);
}
```

Regla: por defecto no hay motion. Solo dentro de `@media (prefers-reduced-motion: no-preference)`.

### Breakpoints y contenedores

Conservar:

- `--bp-sm: 480px`
- `--bp-md: 768px`
- `--bp-lg: 1024px`

Agregar:

```css
:root {
  --max-reading: 680px;
  --max-narrow: 880px;
  --max-wide: 1280px;
}
```

## 5. Reglas de composicion

- Cada pagina debe tener un H1 unico.
- La home debe tener secciones con ids reales: `servicios`, `perfil`, `contacto`.
- Las secciones no deben ser cards dentro de cards.
- Usar bandas full-width con contenido centrado.
- Las cards son para servicios, contacto, FAQ o estados, no para envolver secciones completas.
- La primera pantalla debe mostrar la marca o nombre de la doctora de forma clara.
- En movil, contacto y seguridad deben aparecer antes que contenido largo.

## 6. Componentes propuestos

### `HomeHero`

Responsabilidad: hero modular con nombre, especialidad, CTA seguro, microdisclaimer y media visual.

Estados:

- Datos aprobados.
- Especialidad pendiente.
- Contacto pendiente.
- Sin imagen real.

Accesibilidad:

- H1 unico.
- CTA deshabilitado sin `href`.
- Imagen decorativa con `alt=""` si no aporta informacion.

### `TrustStrip`

Responsabilidad: mostrar senales verificables: experiencia, especialidad, ciudad, enfoque. Solo renderiza items aprobados o placeholders seguros.

### `ServiceGrid`

Responsabilidad: listar servicios confirmados con iconos diferenciados.

Regla: no mostrar descripciones medicas no aprobadas.

### `ProfilePreview`

Responsabilidad: resumen de perfil para home, enlazando a `/perfil`.

### `ContactPreview`

Responsabilidad: contacto seguro para home, enlazando a `/contacto` y mostrando limites clinicos.

### `FaqList`

Responsabilidad: FAQ administrativa con `<details>`.

Contenido permitido:

- Como agendar cuando haya canal.
- Que datos no enviar.
- Donde revisar horario.
- Que hacer en urgencia.

Contenido prohibido:

- Recomendaciones clinicas.
- Sintomas.
- Diagnostico.
- Triage.

### `SectionHeader`

Responsabilidad: kicker, titulo y texto introductorio consistente.

## 7. Estados interactivos

| Estado | Regla |
|---|---|
| Hover | Solo mejora visual; nunca debe revelar informacion esencial |
| Focus | Outline visible de 3px minimo |
| Active | Feedback breve, sin movimiento si reduced motion |
| Disabled | Visible, con razon textual, sin `href` ficticio |
| Loading | Evitar en MVP estatico salvo imagenes |
| Error | Usar `--color-destructive` con texto claro |

## 8. Tratamiento de imagenes

- Preferir imagenes reales aprobadas del consultorio o detalles no identificables.
- No usar fotos de pacientes reales sin consentimiento documentado.
- Evitar stock medico generico.
- Definir dimensiones con `aspect-ratio`.
- Usar `loading="lazy"` fuera del hero.
- Hero: usar imagen local optimizada si existe; si no, placeholder de marca.

## 9. Iconografia

- SVG inline, sin libreria nueva.
- Estilo lineal, stroke redondeado, 1.5-1.75px.
- Un icono por servicio:
  - Consulta general: estetoscopio.
  - Respiratorio: pulmones.
  - Conducta y desarrollo: cerebro o camino.
  - Nutricion: manzana.
  - Recien nacido: bebe/sonrisa.
  - Crecimiento: grafica ascendente.
- SVG decorativos con `aria-hidden="true"`.

## 10. Motion

Catalogo permitido:

- `hero-enter`: entrada inicial de texto.
- `reveal`: contenido entra en viewport.
- `card-hover`: elevacion sutil.
- `accordion-open`: nativo con details, sin animacion obligatoria.
- `nav-shadow`: sombra al scroll.

Catalogo prohibido:

- Scrolljacking.
- Parallax pesado.
- Video autoplay.
- Animaciones infinitas visibles junto a texto largo.
- Orbs decorativos como recurso principal.

## 11. Elementos actuales que deberian eliminarse o reemplazarse

- Referencias terracota de documentos antiguos.
- Icono generico repetido en todos los servicios.
- Anchors de header que no existen en la home.
- Import remoto de Google Fonts si no queda aprobado.
- Cualquier transicion declarada fuera de `prefers-reduced-motion`.

## 12. Criterios de aceptacion

- El sitio conserva la identidad MBP y elimina contradicciones con el UI-SPEC antiguo.
- La home contiene secciones reales para navegacion principal.
- Ningun componente captura datos clinicos.
- No se agregan dependencias pagas ni librerias pesadas.
- Todos los estados interactivos tienen foco visible.
- Lighthouse/axe/playwright se mantienen dentro de las metas de Fase 1.
