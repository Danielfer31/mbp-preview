# Coding Conventions

**Analysis Date:** 2026-06-15

## Naming Patterns

**Files:**
- Astro pages: `kebab-case.astro` → `servicios.astro`, `contacto.astro`, `perfil.astro`
- Astro components: `PascalCase.astro` → `BaseLayout.astro`, `ServiceCard.astro`, `PlaceholderNotice.astro`, `SeoHead.astro`, `SafeContactCard.astro`
- CSS files: `kebab-case.css` → `global.css`, `tokens.css`
- TypeScript lib files: `camelCase.ts` → `placeholders.ts`, `approval.ts`
- Config files: `camelCase.config.ts` → `astro.config.ts`, `vitest.config.ts`, `playwright.config.ts`
- Test files: `kebab-case.test.ts` (unit) and `kebab-case.spec.ts` (E2E)

**CSS Class Names (BEM-style on components, utility classes globally):**
- Block: `.service-card`, `.site-header`, `.placeholder-notice`, `.hero`, `.pillars`, `.cta-final`
- Element: `.service-card__title`, `.service-card__description`, `.hero__content`, `.hero__title`, `.pillars__circle`
- Modifier: `.service-card__description--pending`, `.nav-link--active`, `.placeholder-notice--compact`, `.hero__subtitle--pending`, `.btn--primary`, `.btn--outline`, `.btn--disabled`
- State classes added via JS: `.revealed` (scroll reveal), `.scrolled` (header shadow), `.nav-open` (mobile menu)
- Global utility classes: `.container`, `.sr-only`, `.text-muted`, `.btn`, `.btn-primary`, `.btn-outline-dark`, `.btn-outline-light`, `.skip-link`

**TypeScript Identifiers:**
- Constants: `SCREAMING_SNAKE_CASE` → `BLOCKING_PLACEHOLDER_IDS`, `CONFIRMED_SERVICE_NAMES`
- Functions: `camelCase` → `getField()`, `runValidator()`, `initReveal()`, `computeContentHash()`
- Interfaces: `PascalCase` → `Props`, `ManifestEntry`
- Variables: `camelCase` → `profileEntries`, `isNamePending`, `areDescriptionsBlocked`

**Placeholder IDs (content system):**
- Format: `PH-SCREAMING-KEBAB-CASE` → `PH-PUBLIC-NAME`, `PH-PROFESSIONAL-TITLE`, `PH-PHONE`

**Git Commit Style (Conventional Commits):**
```
feat(scope): description of what was added
fix(scope): description of what was fixed
docs(scope): documentation-only changes
chore: maintenance tasks
```
Examples from history:
- `feat(inner-pages): hero entrance + scroll reveal on servicios, perfil, contacto`
- `feat(pillars): scroll reveal stagger, circle-pop spring, gradient fill, CTA reveal`
- `fix(css): compensate overflow:hidden focus ring clip on btn-primary with box-shadow`
- `feat(tokens): add ease-expo-out and ease-spring animation tokens`
- `docs: add animation system implementation plan`
- `chore: merge executor worktree (worktree-agent-ae7c39311a8900053)`

Scope examples: `hero`, `pillars`, `layout`, `css`, `tokens`, `inner-pages`, `01-06`, `01-07`

---

## Astro Component Patterns

**Frontmatter structure (mandatory order):**
1. JSDoc block comment describing the component
2. Imports (named, then default — local imports use `../` relative paths or `@/*` alias)
3. `export interface Props` — always declared when component accepts props
4. `const { prop, prop = default } = Astro.props;` destructuring
5. Computed variables (logic before render)

```astro
---
/**
 * ComponentName.astro — Short description
 *
 * Bullet-point notes on key design decisions, a11y, etc.
 */

import OtherComponent from '../components/OtherComponent.astro';
import { helperFunction } from '../lib/helpers';

export interface Props {
  /** JSDoc on every prop */
  requiredProp: string;
  optionalProp?: string;
}

const {
  requiredProp,
  optionalProp = 'default value',
} = Astro.props;

const derivedValue = computeSomething(requiredProp);
---
```

**Props interface:**
- Always exported as `export interface Props`
- Every prop documented with JSDoc comment
- Optional props always have default values in destructuring
- Boolean flags use `is-` or `are-` prefix: `isNamePending`, `areDescriptionsBlocked`

**Template patterns:**
- Conditional rendering with Astro `{condition && (<Element />)}` or ternary
- Dynamic class lists with `class:list={['base-class', { 'modifier': condition }]}`
- `aria-current` set dynamically: `aria-current={currentPath === href ? 'page' : undefined}`
- `aria-hidden="true"` on all decorative SVG icons
- `role` attributes on structural elements: `role="banner"`, `role="contentinfo"`, `role="list"`
- Navigation items looped: `{navLinks.map(({ href, label }) => (...))}`

**Slots:**
- `BaseLayout.astro` uses a single default `<slot />` inside `<main id="main-content">`
- Page-level content goes directly in `<slot />`; no named slots in use

**Path alias:**
- `@/*` maps to `src/*` (defined in `tsconfig.json`)
- Current codebase uses `../` relative imports; `@/` alias is configured but not actively used in observed files

**`<style>` scoped blocks:**
- Always at the bottom of the component after the template
- Uses CSS custom properties from `tokens.css` exclusively (no magic numbers)
- Exception for pixel comments inline: `/* 14px */`
- `prefers-reduced-motion: no-preference` guards all animations and hover transitions

**`<script>` blocks:**
- Inline `<script>` for small, self-contained client-side JS (< 1KB rule)
- Written in vanilla JS with `'use strict'` IIFE pattern (not TypeScript)
- All event listeners use passive flag where applicable: `{ passive: true }`
- Astro lifecycle event used: `document.addEventListener('astro:page-load', fn)` for View Transitions compatibility

---

## CSS Patterns

**Architecture:**
- `src/styles/tokens.css` — single source of truth for all design tokens (colors, typography, spacing, animation curves)
- `src/styles/global.css` — imports tokens, defines reset, base styles, global utilities, keyframes
- Per-component `<style>` scoped blocks — layout and visual styles local to each component/page

**Design Token Usage:**
- All colors via `var(--color-*)`: `var(--color-primary)`, `var(--color-lavender)`, `var(--color-cream)`
- All spacing via `var(--space-*)`: `var(--space-sm)`, `var(--space-md)`, `var(--space-xl)`
- All typography via `var(--font-*)`, `var(--text-*)`, `var(--tracking-*)`, `var(--leading-*)`
- Animation curves: `var(--ease-expo-out)`, `var(--ease-spring)`
- Button sizing: `var(--btn-padding)`, `var(--btn-min-height)`
- Layout: `var(--max-content)`, `var(--page-padding-mob)`, `var(--page-padding-desk)`
- NO raw hex values in component CSS (exception: one hover override `#3D4420` in `index.astro`)

**Spacing System (base-8):**
- `--space-xs: 0.25rem` (4px)
- `--space-sm: 0.5rem` (8px)
- `--space-md: 1rem` (16px)
- `--space-lg: 1.5rem` (24px)
- `--space-xl: 2rem` (32px)
- `--space-2xl: 3rem` (48px)
- `--space-3xl: 4rem` (64px)

**Responsive Pattern:**
- Mobile-first: base styles for mobile, `@media (min-width: 768px)` for desktop
- Main breakpoints: `768px` (md) and `1024px` (lg) — matching `--bp-md` and `--bp-lg` tokens
- Padding pattern: `padding-inline: var(--page-padding-mob)` → `var(--page-padding-desk)` at 768px
- Max content width: `max-width: var(--max-content)` with `margin-inline: auto`

**Selector conventions:**
- BEM class selectors only (no tag selectors in component styles except in global.css)
- `margin-inline`, `padding-block`, `padding-inline` (logical properties preferred)
- `flex-direction: column` default → `row` on desktop
- `overflow: hidden` on containers that clip children; noted when it clips focus rings

**No Tailwind CSS** — this project uses pure custom CSS with design tokens. Do not add Tailwind.

---

## Animation Patterns

**Reveal System (scroll-triggered):**
- Add `.reveal` class to any element that should animate on scroll
- JS in `BaseLayout.astro` uses `IntersectionObserver` (threshold: 0.12, rootMargin: -32px) to add `.revealed`
- CSS in `global.css` handles the visual transition inside `@media (prefers-reduced-motion: no-preference)`
- Stagger delays via CSS custom property: `style="--reveal-delay: 120ms"`

```html
<!-- Pattern: reveal with stagger -->
<li class="pillars__item reveal" style="--reveal-delay: 0ms">...</li>
<li class="pillars__item reveal" style="--reveal-delay: 120ms">...</li>
<li class="pillars__item reveal" style="--reveal-delay: 240ms">...</li>
```

**Hero Entrance Animations:**
- Elements animate on page load using CSS `animation` (not JS)
- Custom property `--enter-y` controls slide distance per element
- All uses `var(--ease-expo-out)` timing function
- Delays staggered: eyebrow 0ms → title 150ms → subtitle 380ms → CTA 560ms

```css
/* Pattern: hero entrance */
@media (prefers-reduced-motion: no-preference) {
  .hero__title {
    --enter-y: 40px;
    animation: hero-enter 850ms var(--ease-expo-out) both;
    animation-delay: 150ms;
  }
}
```

**Named Keyframes (in `global.css`):**
- `hero-enter` — fade + slide up for page load entrances
- `orb-drift` — slow background orb movement
- `circle-pop` — spring scale from 0.4 for pillar circles (uses `var(--ease-spring)`)

**Reduced Motion Rule (mandatory):**
- ALL animation, transition, and hover effects MUST be inside `@media (prefers-reduced-motion: no-preference)`
- No motion defaults by design — motion is opt-in, not opt-out

---

## Content Language Conventions

**User-facing content:** Spanish (Colombia)
- All visible text, labels, headings, disclaimers in Spanish
- `<html lang="es">` enforced in `BaseLayout.astro`
- Navigation labels: `Inicio`, `Servicios`, `Perfil`, `Contacto`
- Button labels: `AGENDAR CITA`, `CONOCER MÁS`, `VER FORMAS DE CONTACTO`

**Code identifiers:** English
- Variable names, function names, CSS class names, file names
- Example: `getField()`, `isNamePending`, `.hero__cta-group`, `ServiceCard.astro`

**Comments:** Spanish for high-level context, English for code logic
- Component JSDoc headers: Spanish description of purpose
- Inline code comments explaining "why": Spanish
- A11y and legal references in comments: Spanish

**Commit messages:** English scope names, Spanish or English descriptions (mixed observed)
- Examples: `feat(pillars): scroll reveal stagger`, `fix(css): compensate overflow:hidden`

---

## Import Patterns

**Order in Astro frontmatter:**
1. Astro built-ins: `import { getCollection } from 'astro:content'`
2. Layout imports: `import BaseLayout from '../layouts/BaseLayout.astro'`
3. Component imports: `import ServiceCard from '../components/ServiceCard.astro'`
4. Lib/utility imports: `import { BLOCKING_PLACEHOLDER_IDS } from '../lib/placeholders'`

**In TypeScript files:**
1. Framework types: `import { defineConfig } from 'vitest/config'`
2. Node built-ins: `import { existsSync, readFileSync } from 'node:fs'`
   - Always use `node:` prefix for Node.js core modules
3. Local imports: `import { computeContentHash } from '../../src/lib/approval'`

**Path conventions:**
- Relative paths with `../` (no barrel `index.ts` files observed)
- `@/*` alias configured but not actively used in component files
- Astro content API via `astro:content` namespace

---

## TypeScript Conventions

**Strictness:** `"extends": "astro/tsconfigs/strict"` + `"strict": true` + `"strictNullChecks": true`

**Type assertions:**
- Non-null assertion `!` used only when safe: `box!.width`
- `as any` used at content system boundary when type-safe cast is not available: `descriptionPlaceholderId as any`

**No enums** — `readonly string[]` array constants used instead: `BLOCKING_PLACEHOLDER_IDS`

**Explicit return types:** Not enforced; functions without return type annotation are common in component files

**`interface` over `type`:** Component props use `interface Props` consistently

---

## Component Design Principles

1. **No hardcoded medical data** — all clinical content comes from `getCollection()` or `BLOCKING_PLACEHOLDER_IDS` gate
2. **Placeholder-first** — when data is blocked, show `<PlaceholderNotice>` or `aria-disabled` state
3. **Disabled CTAs as `<span role="link" aria-disabled="true">`** — never `<a>` with placeholder `href`
4. **44px minimum touch target** — all interactive elements meet WCAG 2.2 SC 2.5.8
5. **Decorative SVGs always have `aria-hidden="true"`** — meaningful images need `alt` text
6. **`aria-labelledby` on all `<section>` elements** — points to the section heading `id`
