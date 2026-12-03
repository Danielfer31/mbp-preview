# Testing Patterns

**Analysis Date:** 2026-06-15

## Test Framework

**Unit Test Runner:**
- Vitest `4.1.8`
- Config: `vitest.config.ts`
- Environment: `node` (no DOM/browser)
- Globals: `false` — explicit `import { describe, it, expect }` required
- Test discovery: `tests/**/*.test.ts`

**E2E Test Runner:**
- Playwright `^1.60.0`
- Config: `playwright.config.ts`
- Test discovery: `tests/e2e/*.spec.ts`
- Browsers: Chromium desktop + Pixel 5 mobile (Chrome)
- Retries: 2 on CI, 0 locally
- Workers: 1 on CI (sequential), auto locally

**Accessibility Auditing:**
- `@axe-core/playwright` `^4.11.3` — automated WCAG 2.1 AA scanning in E2E tests

**Performance Auditing:**
- `@lhci/cli` `^0.15.1` (Lighthouse CI) — run locally or in a separate pipeline job
- Config: `lighthouserc.json`

**Run Commands:**
```bash
npm test               # Vitest unit tests (vitest run — one-shot, no watch)
npm run test:e2e       # Playwright E2E tests (starts Astro dev server automatically)
npm run lhci           # Lighthouse CI performance audit (requires preview server)
npm run verify         # Full quality gate: audit + validate + check + test + e2e + build
```

---

## Test File Organization

**Location:**
```
tests/
├── unit/                        # Vitest unit tests
│   ├── smoke.test.ts            # File existence and config assertions
│   ├── placeholders.test.ts     # Content validation script tests
│   ├── approval.test.ts         # Content approval hash logic tests
│   └── seo.test.ts              # Hardcoded content detection tests
└── e2e/                         # Playwright E2E tests
    ├── layout.spec.ts           # BaseLayout, skip link, landmarks, responsive
    ├── a11y.spec.ts             # axe-core WCAG 2.1 AA per-route audit
    ├── public-pages.spec.ts     # All 6 public routes, CTAs, disclaimer
    └── privacy.spec.ts          # Privacy page content
```

**Naming:**
- Unit tests: `kebab-case.test.ts`
- E2E tests: `kebab-case.spec.ts`
- Not co-located — all tests are in `tests/` (separate from `src/`)

---

## Unit Test Structure

**Imports (explicit, no globals):**
```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
```

**Suite organization:**
```typescript
describe('ModuleName — specific functionality', () => {
  it('description in Spanish (what it should do)', () => {
    // arrange
    // act
    // assert
    expect(result).toBe(expected);
  });
});
```

**Describe block naming:**
- Format: `'ClassName — description'` or `'function-name mode'`
- Examples: `'Smoke tests - fundacion Astro'`, `'validate-content preview mode'`, `'computeContentHash'`

**Pattern for testing CLI scripts (`.mjs` files):**
- Scripts are invoked as child processes via `spawnSync('node', [SCRIPT_PATH, ...args])`
- `CONTENT_DIR` and `MANIFEST_PATH` passed via `env` override
- Test outcome via `result.status` exit code
- Output inspected via `result.stdout + result.stderr` concatenation

```typescript
function runValidator(mode: string, contentDir: string, manifestPath?: string) {
  const env = { ...process.env, CONTENT_DIR: contentDir, ... };
  const result = spawnSync('node', [VALIDATOR, mode], { env, encoding: 'utf8' });
  return result;
}
```

---

## E2E Test Structure

**Imports:**
```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
```

**Suite organization:**
```typescript
test.describe('Feature — what is tested', () => {
  test('description of expected behavior', async ({ page }) => {
    await page.goto('/route');
    // locator → assertion
    await expect(page.locator('selector')).toBeVisible();
  });
});
```

**Locator strategy (priority order):**
1. Role + name: `page.locator('header[role="banner"]')`
2. ARIA label: `page.locator('[aria-label="Sedes y horarios de atención"]')`
3. Semantic selector: `page.locator('main#main-content')`
4. ID: `page.locator('#nav-toggle')`
5. Class (last resort): `page.locator('.skip-link')`

**Viewport testing pattern:**
```typescript
// Mobile
await page.setViewportSize({ width: 375, height: 812 });
// Desktop
await page.setViewportSize({ width: 1280, height: 800 });
```

**Parameterized tests (route loops):**
```typescript
const PUBLIC_ROUTES = ['/', '/perfil', '/servicios', '/contacto', '/privacidad', '/404'];
for (const route of PUBLIC_ROUTES) {
  test(`${route} — description`, async ({ page }) => { ... });
}
```

---

## Accessibility Testing

**Automated (axe-core in E2E):**
- File: `tests/e2e/a11y.spec.ts`
- Every public route gets a full `@axe-core/playwright` scan
- Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`
- Failures: only `serious` and `critical` violations fail the test
- Disabled rules: `color-contrast` (deferred — placeholder content uses OS system colors)
- Pattern:
```typescript
const results = await new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
  .disableRules(['color-contrast'])
  .analyze();

const seriousOrCritical = results.violations.filter(
  (v) => v.impact === 'serious' || v.impact === 'critical',
);
expect(seriousOrCritical).toHaveLength(0);
```

**Manual a11y checks (in layout.spec.ts):**
- `lang="es"` on `<html>` element
- Skip link: present, offscreen by default, focusable on first Tab
- ARIA landmarks: `header[role="banner"]`, `main#main-content`, `footer[role="contentinfo"]`
- `nav[aria-label="Navegación principal"]` present
- Hamburger toggle: `aria-expanded` attribute updated on open/close
- Escape key closes mobile menu and returns focus to toggle
- Touch target: `>= 44px` width and height for interactive elements

**A11y patterns coded into components:**
- `tabindex="-1"` on `<main>` to allow programmatic focus from skip link
- `aria-current="page"` on active nav link
- `role="status" aria-live="polite"` on `<PlaceholderNotice>`
- `aria-disabled="true"` on disabled CTAs (using `<span role="link">` not `<a>`)
- `aria-labelledby` on all `<section>` elements pointing to `h1`/`h2` inside
- `aria-hidden="true"` on all decorative SVGs
- `.sr-only` utility class for screen-reader-only text

---

## Mocking

**No mock framework** — unit tests avoid mocking in favor of:
- File system fixtures via `mkdtempSync` (temp directories)
- Child process invocation of actual scripts with fixture content
- Direct import of pure functions

**Temp directory pattern (placeholders.test.ts, seo.test.ts):**
```typescript
let tmpDir: string;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), 'mbp-test-'));
});

afterEach(() => {
  rmSync(tmpDir, { recursive: true, force: true });
});
```

---

## Quality Gates (CI Pipeline)

**CI file:** `.github/workflows/ci.yml`

**Gate execution order (all must pass):**
1. `npm run audit` — `npm audit --audit-level=high` (blocks on high/critical CVEs)
2. `npm run validate:preview` — content system integrity (placeholder IDs, JSON structure, URL schemes)
3. `npm run check:hardcoded` — prevents hardcoded phone/email/medical data in `.astro`/`.ts` files
4. `npm test` — Vitest unit tests
5. `npm run test:e2e` — Playwright E2E (Chromium desktop + Pixel 5 mobile)
6. `npm run build:preview` — full Astro static build must succeed
7. `test -f dist/index.html` — dist output verified

**What blocks production builds (content gates):**
- `npm run build:production` runs `validate:production` which fails if any `BLOCKING_PLACEHOLDER_IDS` are not `status: "aprobado"` with matching hash in manifest
- Blocking IDs hardcoded in `src/lib/placeholders.ts` — not overridable by content data

**Secret Scanning:**
- `.github/workflows/secret-scan.yml` — runs Gitleaks on every push/PR
- SHA-pinned actions only (supply chain integrity: `T-01-SC`)
- Minimum privilege: `contents: read` only on all workflows

**Playwright on CI:**
- `forbidOnly: true` — test.only() blocks CI
- `retries: 2` on CI
- `workers: 1` on CI (sequential to avoid port conflicts)
- Playwright report uploaded as artifact on failure (7-day retention)

---

## Type Checking

**Setup:**
- TypeScript `5.8.3`
- Extends `astro/tsconfigs/strict`
- `"strict": true`, `"strictNullChecks": true`
- All `src/**/*.ts`, `src/**/*.tsx`, `src/**/*.astro`, `tests/**/*.ts` type-checked

**Command:**
```bash
npm run check   # astro check — type-checks all .astro files and TypeScript
```

**Included in CI:** `astro check` is available but not listed as a separate CI step — `astro build` performs type checking implicitly

---

## Performance Budget

**Config:** `lighthouserc.json` (warn-level assertions, not errors)

| Metric | Threshold | Mode |
|--------|-----------|------|
| Largest Contentful Paint (LCP) | < 2500ms | warn |
| Cumulative Layout Shift (CLS) | < 0.1 | warn |
| Total Blocking Time (TBT) | < 300ms | warn |
| First Contentful Paint (FCP) | < 1800ms | warn |
| Time to Interactive (TTI) | < 3800ms | warn |
| Performance score | > 0.80 | warn |
| Accessibility score | > 0.90 | warn |
| Best Practices score | > 0.90 | warn |
| SEO score | > 0.90 | warn |

**Note:** Lighthouse CI runs against `http://localhost:4321/` (homepage only). Not included in the main CI job — intended for local pre-deploy or a separate pipeline job. INP (Interaction to Next Paint) is approximated by TBT in lab conditions.

---

## Content Validation Scripts

**Scripts directory:** `scripts/`

| Script | Purpose | Run via |
|--------|---------|---------|
| `validate-content.mjs` | Validates content JSON integrity, placeholder IDs, URL schemes | `npm run validate:preview` / `npm run validate:production` |
| `check-hardcoded-content.mjs` | Scans `.astro`/`.ts` for hardcoded phone/email/medical data | `npm run check:hardcoded` |
| `hash-content.mjs` | Computes SHA-256 hex hash of a given string value | `node scripts/hash-content.mjs <value>` |

**Validate modes:**
- `preview` — allows blocking placeholders to be unresolved (normal pre-production state)
- `production` — fails if any `BLOCKING_PLACEHOLDER_IDS` are unresolved OR if hash does not match manifest

**Environment variables used by scripts:**
- `CONTENT_DIR` — override content directory (used in tests for fixtures)
- `MANIFEST_PATH` — override manifest file path (used in tests for fixtures)
- `CHECK_SCAN_DIR` — override scan directory for `check-hardcoded-content.mjs` (used in tests)

---

## Test Coverage Strategy

**Coverage:** Not configured (no `coverage` script in `package.json`). No minimum thresholds enforced.

**Tested areas:**
- Content validation logic: `tests/unit/placeholders.test.ts` (unit)
- Content approval hashing: `tests/unit/approval.test.ts` (unit)
- Hardcoded content detection: `tests/unit/seo.test.ts` (unit)
- Project file existence/config: `tests/unit/smoke.test.ts` (unit)
- All 6 public routes (layout, ARIA, responsive): `tests/e2e/layout.spec.ts`, `tests/e2e/public-pages.spec.ts`
- WCAG 2.1 AA per route: `tests/e2e/a11y.spec.ts`
- Privacy page: `tests/e2e/privacy.spec.ts`

**Not covered by automated tests:**
- CSS visual output (no visual regression tooling)
- Animation behavior (animation presence tested implicitly by class existence)
- Lighthouse scores in CI (manual / separate pipeline)
- Real INP measurement (requires field data from real users)
