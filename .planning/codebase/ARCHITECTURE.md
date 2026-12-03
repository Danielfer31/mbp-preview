<!-- refreshed: 2026-06-15 -->
# Architecture

**Analysis Date:** 2026-06-15

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                             │
│   Astro View Transitions (ClientRouter) — soft navigation SPA-like   │
└──────────────┬────────────────────┬─────────────────────────────────┘
               │ HTML response      │ astro:page-load event
               ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       Pages Layer (src/pages/)                       │
│  index.astro  servicios.astro  perfil.astro  contacto.astro          │
│  privacidad.astro  404.astro  robots.txt.ts  sitemap.xml.ts          │
└──────────────┬──────────────────────────────────────────────────────┘
               │ extends
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Layout Layer (src/layouts/)                        │
│                      BaseLayout.astro                                │
│  <html lang="es"> + <head> + Header + <main><slot/></main> + Footer  │
└──────┬──────────────────────────────────────────┬───────────────────┘
       │ imports                                   │ imports
       ▼                                           ▼
┌──────────────────────┐              ┌────────────────────────────────┐
│  Components Layer    │              │  Styles Layer (src/styles/)     │
│  src/components/     │              │  tokens.css — design tokens     │
│  Header.astro        │              │  global.css — reset + utilities  │
│  Footer.astro        │              │  (imported in BaseLayout <head>) │
│  ServiceCard.astro   │              └────────────────────────────────┘
│  SafeContactCard.astro│
│  LocationsHours.astro│
│  PlaceholderNotice   │
│  SeoHead.astro       │
└──────┬───────────────┘
       │ reads via getCollection()
       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                  Content Layer (src/content/)                         │
│  site/profile.json    site/services.json    site/contact.json        │
│  site/locations.json  site/hours.json                                │
│  (legacy mirrors in content/profile/, content/services/, etc.)       │
│  Validated by content.config.ts — z.array(contentFieldSchema)        │
└──────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| `BaseLayout` | HTML shell, `<head>`, skip link, Header+Footer mount, reveal script, View Transitions | `src/layouts/BaseLayout.astro` |
| `Header` | Sticky nav bar, hamburger toggle (mobile), scroll-shadow, active link indicator | `src/components/Header.astro` |
| `Footer` | Clinical disclaimer (persistent, legally required), secondary nav, copyright | `src/components/Footer.astro` |
| `ServiceCard` | Renders a single service with title and optional description; respects blocking placeholders | `src/components/ServiceCard.astro` |
| `SafeContactCard` | Contact CTA that is disabled when placeholder is blocking; never emits a fake href | `src/components/SafeContactCard.astro` |
| `LocationsHours` | Reads locations + hours collections; renders "pending" text when values are not approved | `src/components/LocationsHours.astro` |
| `PlaceholderNotice` | Yellow/warning banner surfacing unverified content to site editors | `src/components/PlaceholderNotice.astro` |
| `SeoHead` | (Unused in current pages — meta tags are inlined in BaseLayout) | `src/components/SeoHead.astro` |

## Pattern Overview

**Overall:** Static Site Generation (SSG) with Astro Content Collections + placeholder/approval gate at build time.

**Key Characteristics:**
- Zero JavaScript frameworks on client. All interactivity is vanilla JS injected via `<script>` in `.astro` files.
- Content is stored in JSON files inside `src/content/site/` and read at build time via `getCollection()`.
- A **placeholder system** (`src/lib/placeholders.ts`, `BLOCKING_PLACEHOLDER_IDS`) gates rendering of unverified medical/contact data. Components check blocking status before rendering real values.
- All pages use a single layout (`BaseLayout.astro`) — no page-specific layouts exist.
- `robots="noindex, nofollow"` is the default on every page; the site is pre-production.

## Layers

**Pages Layer:**
- Purpose: One `.astro` file per URL route; orchestrates sections and pulls content via `getCollection()`
- Location: `src/pages/`
- Contains: Page-level sections as `<section>` elements with inline `<style>` blocks; two endpoint files (`.ts`)
- Depends on: `BaseLayout`, components, content collections, `src/lib/placeholders.ts`
- Used by: Astro router (file-based)

**Layout Layer:**
- Purpose: Shared HTML document shell with `<head>`, accessibility landmarks, and global scripts
- Location: `src/layouts/BaseLayout.astro`
- Contains: `<html>`, `<head>` (meta, fonts, styles), skip link, `Header`, `<main>`, `Footer`, IntersectionObserver reveal script
- Depends on: `Header.astro`, `Footer.astro`, `src/styles/global.css`
- Used by: All pages

**Components Layer:**
- Purpose: Reusable UI fragments with self-contained styles
- Location: `src/components/`
- Contains: `.astro` files with typed `Props` interfaces; each has a `<style>` block scoped to the component
- Depends on: `src/lib/placeholders.ts` (for `BLOCKING_PLACEHOLDER_IDS`), design tokens via CSS custom properties
- Used by: Pages and layouts

**Styles Layer:**
- Purpose: Global CSS custom properties (design tokens) and site-wide utility classes
- Location: `src/styles/tokens.css`, `src/styles/global.css`
- Contains: CSS custom properties, reset, typography base, `.reveal`/`.revealed` animation classes, `.btn` variants, `.container`, `.sr-only`, keyframes
- Depends on: Google Fonts CDN (Josefin Sans)
- Used by: `global.css` imports `tokens.css`; `BaseLayout` links `global.css` in `<head>`

**Content Layer:**
- Purpose: Structured data for all site content that requires doctor approval before display
- Location: `src/content/site/` (canonical) and `src/content/` (collection subdirs)
- Contains: JSON files with shape `[{ id, value, status, source }]`
- Depends on: `src/content.config.ts` (Zod schema validation)
- Used by: Pages and components via `getCollection('profile' | 'services' | 'contact' | 'locations' | 'hours')`

**Lib Layer:**
- Purpose: Shared TypeScript utilities
- Location: `src/lib/`
- Contains: `placeholders.ts` (exports `BLOCKING_PLACEHOLDER_IDS` — array of content field IDs that must NOT render), `approval.ts`
- Used by: Pages and components that gate content on approval status

## Routing Strategy

Astro file-based routing. Each `.astro` file in `src/pages/` maps directly to a URL:

| File | URL | Purpose |
|------|-----|---------|
| `src/pages/index.astro` | `/` | Home — hero, pillars, CTA |
| `src/pages/servicios.astro` | `/servicios` | Services grid |
| `src/pages/perfil.astro` | `/perfil` | Doctor profile + credentials |
| `src/pages/contacto.astro` | `/contacto` | Contact channels, locations, hours |
| `src/pages/privacidad.astro` | `/privacidad` | Privacy policy + clinical notice |
| `src/pages/404.astro` | `/404` | Custom error page |
| `src/pages/robots.txt.ts` | `/robots.txt` | Endpoint — disallows all crawlers |
| `src/pages/sitemap.xml.ts` | `/sitemap.xml` | Endpoint — XML sitemap (only `/`) |

No dynamic routes (`[slug].astro`) exist. No SSR endpoints; the site is fully static.

## Data Flow

### Content → Page (primary path)

1. JSON file in `src/content/site/*.json` — field shape `{ id, value, status, source }`
2. `src/content.config.ts` declares collection with Zod schema — `z.array(contentFieldSchema)`
3. Page frontmatter calls `await getCollection('profile')` (or other collection)
4. Page flatmaps entries: `entries.flatMap((e) => e.data)` to get all fields
5. Checks field against `BLOCKING_PLACEHOLDER_IDS` from `src/lib/placeholders.ts`
6. If not blocking and `status === 'aprobado'`: renders real value
7. If blocking or not approved: renders safe fallback text or `<PlaceholderNotice>`

### Navigation State

The `currentPath` prop is passed from each page to `BaseLayout`, which passes it to `Header`. `Header` applies `nav-link--active` class and `aria-current="page"` to the matching link.

```astro
<!-- In a page file -->
<BaseLayout currentPath="/perfil" ...>

<!-- BaseLayout passes it down -->
<Header currentPath={currentPath} />

<!-- Header uses it -->
class:list={['nav-link', { 'nav-link--active': currentPath === href }]}
```

### View Transitions

`ClientRouter` (from `astro/components/ClientRouter.astro`) is mounted in `BaseLayout <head>`. This enables Astro's built-in View Transitions API — page navigations are intercepted client-side and produce a soft fade between pages without a full reload.

The `astro:page-load` event fires after each transition and is used to re-initialize the IntersectionObserver (see Animation System below).

## Animation System

Two independent animation mechanisms are used, both gated behind `@media (prefers-reduced-motion: no-preference)`:

### 1. Hero Entrance Animations (CSS keyframe, fires on load)

Applied to hero section elements in `index.astro`, `perfil.astro`, `contacto.astro` via CSS classes `page-eyebrow--enter` and `page-title--enter`:

```css
/* In global.css */
@keyframes hero-enter {
  from { opacity: 0; transform: translateY(var(--enter-y, 28px)); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Usage in page <style> */
.page-eyebrow--enter {
  --enter-y: 16px;
  animation: hero-enter 550ms var(--ease-expo-out) both;
  animation-delay: 0ms;
}
.page-title--enter {
  --enter-y: 32px;
  animation: hero-enter 750ms var(--ease-expo-out) both;
  animation-delay: 120ms;
}
```

Each element uses a CSS custom property `--enter-y` to control its vertical travel distance. Stagger is achieved via `animation-delay`.

### 2. Scroll Reveal (IntersectionObserver + class toggle)

Elements that should animate on scroll receive the `.reveal` class in HTML. Optional stagger is set with `style="--reveal-delay: 100ms"`.

**JS (in BaseLayout):**
```js
function initReveal() {
  const elements = document.querySelectorAll('.reveal:not(.revealed)');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '-32px 0px' });
  elements.forEach(el => observer.observe(el));
}
document.addEventListener('astro:page-load', initReveal);
```

**CSS (in global.css):**
```css
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    opacity: 0;
    transform: translateY(28px);
    transition: opacity 700ms var(--ease-expo-out),
                transform 700ms var(--ease-expo-out);
    transition-delay: var(--reveal-delay, 0ms);
  }
  .reveal.revealed {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Result:** Without motion preference, `.reveal` elements start invisible+translated and transition to visible when 12% of the element enters the viewport (minus 32px top margin). The `.revealed` class is added once and the element is unobserved.

### 3. Secondary Keyframes

- `orb-drift` — Hero background radial gradient pseudo-element drifts slowly (`animation: orb-drift 9s ease-in-out infinite alternate`)
- `circle-pop` — Pillar circles spring-scale in when `.reveal.revealed` is applied (`animation: circle-pop 550ms var(--ease-spring) both`)

### Easing Tokens

```css
--ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1);   /* Fast deceleration */
--ease-spring:   cubic-bezier(0.34, 1.56, 0.64, 1); /* Slight overshoot */
```

## CSS Architecture

### Token System (`src/styles/tokens.css`)

All visual constants are CSS custom properties on `:root`. Categories:

| Category | Token prefix | Example |
|----------|-------------|---------|
| Colors | `--color-*` | `--color-primary: #2D320F` |
| Semantic colors | `--color-text-*`, `--color-surface-*`, `--color-nav`, `--color-footer` | `--color-text-muted: #4A5020` |
| Typography | `--font-*`, `--text-*`, `--tracking-*`, `--leading-*` | `--font-sans`, `--text-h1` |
| Spacing | `--space-xs` through `--space-3xl` | `--space-md: 1rem` |
| Radii | `--radius-*` | `--radius-pill: 9999px` |
| Layout | `--max-content`, `--page-padding-mob`, `--page-padding-desk`, `--nav-height` | `--max-content: 1280px` |
| Transitions | `--transition-btn`, `--transition-card`, `--ease-expo-out`, `--ease-spring` | |
| Buttons | `--btn-padding`, `--btn-min-height` | |

### Global Utilities (`src/styles/global.css`)

Imports `tokens.css` and Google Fonts. Defines:
- Minimal reset (`box-sizing: border-box`, margin/padding zero)
- Base element styles (html, body, h1–h6, p, a, ul, img)
- `:focus-visible` ring (3px solid `--color-primary`)
- `.skip-link` (keyboard accessibility)
- `.btn`, `.btn-primary`, `.btn-outline-dark`, `.btn-outline-light` (base button variants)
- `.container` (max-width centered wrapper)
- `.text-muted`, `.sr-only`
- `.reveal` / `.reveal.revealed` (scroll animation states)
- `@keyframes hero-enter`, `orb-drift`, `circle-pop`
- All transitions wrapped in `@media (prefers-reduced-motion: no-preference)`
- Reduced tracking override `@media (max-width: 379px)`

### Page-Scoped Styles

Each page file has its own `<style>` block. Styles defined in page `<style>` are scoped only to that page (Astro default behavior). Components also carry self-contained `<style>` blocks.

**Note:** Button classes (`.btn`, `.btn--primary`, `.btn--outline`, `.btn--outline-light`) are re-declared locally in several pages rather than relying purely on global. This is a mild duplication concern but preserves component isolation.

## Client-Side JavaScript Patterns

### Pattern 1: IIFE in `<script>` (Header mobile toggle)

The hamburger menu toggle lives in `Header.astro` as an immediately-invoked function expression wrapped in `<script>`. Under 1KB, no external dependencies:

```js
(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var toggle = document.getElementById('nav-toggle');
  // click → classList.toggle('nav-open')
  // Escape key → close
  // scroll → classList.toggle('scrolled', window.scrollY > 8)
}());
```

### Pattern 2: `astro:page-load` event listener (Reveal, BaseLayout)

```js
document.addEventListener('astro:page-load', initReveal);
```

Hooks into Astro's View Transitions lifecycle. Called on both initial load and after every client-side navigation. Ensures `.reveal` elements on newly-rendered pages are observed.

### Constraints

- No React, Vue, Svelte, or other client frameworks.
- No third-party analytics, tracking, or chat widgets.
- All scripts use `var` (no `let`/`const`) in the Header IIFE for broad compatibility.
- All client JS is inline in `.astro` files — no separate `.js` bundles in `src/`.

## Accessibility Architecture

- `lang="es"` on `<html>`
- Skip link `.skip-link` (off-screen, visible on `:focus-visible`) → `#main-content`
- `<main id="main-content" tabindex="-1">` (programmatic focus target)
- ARIA landmarks: `<header role="banner">`, `<nav aria-label="...">`, `<main>`, `<footer role="contentinfo">`
- `aria-current="page"` on active nav link
- `aria-expanded` toggled on hamburger button
- `aria-disabled="true"` on disabled CTAs (never `disabled` attribute on non-button elements)
- `aria-label` on logo link, nav landmark, footer nav
- `aria-hidden="true"` on all decorative SVGs
- `role="status"` on dynamic "pending" status messages
- Minimum touch target 44×44px on all interactive elements (WCAG 2.2 SC 2.5.8)
- `prefers-reduced-motion` respected: all animations and transitions are inside `@media (prefers-reduced-motion: no-preference)` blocks

## Placeholder / Approval Gate System

All unverified content is protected by a two-layer gate:

**Layer 1 — `BLOCKING_PLACEHOLDER_IDS` (`src/lib/placeholders.ts`):**
A typed array of string IDs. Any ID present here causes the corresponding content to be replaced with safe fallback text at build time, regardless of the JSON `status` field.

**Layer 2 — JSON `status` field:**
Each content field in `src/content/site/*.json` has `"status": "pendiente" | "aprobado"`. Even if a field is NOT in `BLOCKING_PLACEHOLDER_IDS`, it must have `status === 'aprobado'` to render its value.

```ts
// Pattern used in every page
const isTitleBlocking = BLOCKING_PLACEHOLDER_IDS.includes('PH-PROFESSIONAL-TITLE' as any);
const titleApproved = !isTitleBlocking && titleField?.status === 'aprobado'
  ? titleField.value
  : null;
```

**Visual indicator:** `<PlaceholderNotice>` component renders a banner when a page-level field is pending, visible only to editors (site is noindex during Phase 1).

## Anti-Patterns

### Button styles duplicated across pages

**What happens:** `.btn`, `.btn--primary`, `.btn--outline` are re-declared in `<style>` blocks of `index.astro`, `perfil.astro`, `404.astro`, and others, in addition to existing in `global.css`.

**Why it's wrong:** Changes to button appearance must be made in multiple files. Risk of visual inconsistency between pages.

**Do this instead:** Rely on the `.btn`, `.btn-primary`, `.btn-outline-*` classes already defined in `src/styles/global.css`. Remove the per-page redeclarations.

### `navLinks` still points to hash anchors on homepage

**What happens:** In `src/components/Header.astro`, `navLinks` uses `/#servicios`, `/#perfil`, `/#contacto` — these are in-page anchors on the homepage, not the actual separate pages `/servicios`, `/perfil`, `/contacto`.

**Why it's wrong:** The `currentPath` comparison (`currentPath === href`) never matches `/servicios` for these links, so the active state never fires for those pages. Navigation also feels inconsistent.

**Do this instead:** Update nav links to `/servicios`, `/perfil`, `/contacto` now that those pages exist. Mirror the update in `Footer.astro`.

---

*Architecture analysis: 2026-06-15*
