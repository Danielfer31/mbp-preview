# Technology Stack

**Analysis Date:** 2026-06-15

## Languages

**Primary:**
- TypeScript 5.8.3 — All source files (`src/**/*.ts`, `src/**/*.astro` frontmatter)

**Secondary:**
- HTML (Astro templates) — Page and component markup
- CSS (vanilla, custom properties) — `src/styles/global.css`, `src/styles/tokens.css`

## Runtime

**Environment:**
- Node.js >=24.0.0 (enforced via `package.json` `engines` field)
- npm >=10.0.0

**Package Manager:**
- npm (version >=10.0.0 required)
- Lockfile: `package-lock.json` — present and committed

## Frameworks

**Core:**
- Astro 6.4.6 — Static site generator, output mode: `static`
  - Config: `astro.config.ts`
  - Content system: `astro:content` (typed collections via `src/content.config.ts`)
  - View Transitions: `astro/components/ClientRouter.astro` (built-in, fade between pages)

**Testing:**
- Vitest 4.1.8 — Unit test runner
  - Config: `vitest.config.ts`
  - Environment: `node`
  - Test files: `tests/**/*.test.ts`
- Playwright `^1.60.0` — E2E browser testing
  - Config: `playwright.config.ts`
  - Browsers: Chromium desktop + Pixel 5 mobile Chrome
  - E2E tests: `tests/e2e/`
  - Dev server auto-started at `http://localhost:4321` during E2E runs
- `@axe-core/playwright` `^4.11.3` — Accessibility assertions within Playwright tests

**Build/Dev:**
- Astro CLI — `astro dev` (port 4321), `astro build`, `astro preview`, `astro check`
- `@lhci/cli` `^0.15.1` — Lighthouse CI performance audits
  - Config: `lighthouserc.json`
  - Run: `npm run lhci`

## Key Dependencies

**Critical (runtime `dependencies`):**
- `astro` 6.4.6 — The entire framework. No other runtime npm dependencies.

**Critical (dev `devDependencies`):**
- `typescript` 5.8.3 — Type checking (`npm run check` via `astro check`)
- `vitest` 4.1.8 — Unit tests
- `@playwright/test` `^1.60.0` — E2E tests
- `@axe-core/playwright` `^4.11.3` — Accessibility testing in E2E suite
- `@lhci/cli` `^0.15.1` — Lighthouse performance CI gate

**Overrides:**
- `esbuild` pinned to `0.28.1` (via `overrides` in `package.json` — security/stability pin)

## CSS Approach

**No CSS framework** (no Tailwind, UnoCSS, or similar).

CSS is hand-authored using:
- CSS custom properties (design tokens) defined in `src/styles/tokens.css`
- Global base styles in `src/styles/global.css`
- Component-scoped `<style>` blocks inside `.astro` files
- Google Fonts CDN: Josefin Sans (weights 100, 300, 400) via `@import` in `global.css`
- `prefers-reduced-motion` media query respected globally

## TypeScript Configuration

- Extends: `astro/tsconfigs/strict`
- Strict mode: `true` with `strictNullChecks: true`
- Path alias: `@/*` → `src/*` (configured in `tsconfig.json`)
- Included: `src/**/*.ts`, `src/**/*.tsx`, `src/**/*.astro`, `tests/**/*.ts`

## Build Scripts

```bash
npm run dev              # Astro dev server (localhost:4321)
npm run build            # Astro production build
npm run preview          # Preview production build locally
npm run check            # TypeScript + Astro type-check
npm run test             # Vitest unit tests (single run)
npm run test:e2e         # Playwright E2E tests
npm run audit            # npm security audit (high severity)
npm run lhci             # Lighthouse CI performance audit
npm run validate:preview # Content validation (preview env)
npm run build:preview    # validate:preview + astro build
npm run build:production # validate:production + check:hardcoded + astro build
npm run verify           # Full gate: audit + validate + check + test + test:e2e + build:preview
```

## Platform Requirements

**Development:**
- Node.js >=24.0.0
- npm >=10.0.0
- Chromium browser (for Playwright E2E tests; auto-installed via `npx playwright install`)

**Production:**
- Static HTML output (`output: 'static'` in `astro.config.ts`)
- Deployment target: Cloudflare Pages (`https://doctora-maria-bernarlda.pages.dev` — configured as `site` in `astro.config.ts`)
- No server-side runtime required post-build

## Dependency Update Policy

Quarterly review cycle (January/April/July/October). See `_dep-update-policy` key in `package.json` for procedure details.

---

*Stack analysis: 2026-06-15*
