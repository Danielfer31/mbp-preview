# Codebase Concerns — UX & Content Audit

**Analysis Date:** 2026-06-15
**Project:** Sitio profesional Dra. María Bernarda Pacheco Martelo — Pediatra
**Framework:** Astro 5 (static), Cloudflare Pages
**Scope:** Pre-production site. All pages currently carry `noindex, nofollow`.

---

## Severity Legend

- 🔴 **Critical** — Blocks launch or creates legal/professional risk
- 🟡 **Medium** — Degrades UX or SEO once the site goes live
- 🟢 **Minor** — Polish and quality-of-life improvements

---

## 1. Content Audit (Per Page)

### `/` — Index (Home)

**Present content:**
- Doctor name (from `PH-PUBLIC-NAME`, status `pendiente`) — rendered with fallback `'Dra. María Bernarda Pacheco Martelo'`
- Four value pillars (hardcoded from branding): Ciencia, Calidez, Confianza, Cuidado
- Single CTA "AGENDAR CITA" — **disabled** (aria-disabled, role="link") because `PH-PHONE/PH-WHATSAPP` are blocking
- Final CTA section pointing to `/contacto`

**Missing / Placeholder:**
- Professional title (`PH-PROFESSIONAL-TITLE`, status `verificar`) — blocked, not shown
- No hero subtitle or description beyond the doctor's name
- No photograph or professional image of the doctor
- No teaser of services on the home page

**Heading hierarchy:** `h1` = doctor name → `h2` = pillars section → `h2` = final CTA. Correct.

**CTAs:** "AGENDAR CITA" (disabled), "VER CONTACTO" (active). Only one functional CTA above the fold.

---

### `/servicios` — Services

**Present content:**
- Six service names (hardcoded from branding `CONFIRMED_SERVICE_NAMES`): Consulta Pediátrica General, Patología Respiratoria, Conducta y Desarrollo, Nutrición Pediátrica, Atención al Recién Nacido, Control de Crecimiento
- `PlaceholderNotice` banner informing descriptions are pending

**Missing / Placeholder:**
- Service descriptions (`PH-SERVICE-DESCRIPTIONS`, blocking) — not shown, only names displayed
- Service icons: `ServiceCard` renders a generic SVG placeholder circle — no real icon per specialty
- No pricing/fee information (may be intentional)
- No "special programs" (`PH-SPECIAL-PROGRAM-NAMES`, blocking) — entire section absent
- No link from each card to a detail page (no sub-pages exist)

**Heading hierarchy:** `h1` = "SERVICIOS" → `h2` (sr-only) = "Lista de servicios pediátricos". Correct but h2 is screen-reader only, no visible sub-heading.

**CTAs:** "VER CONTACTO" at bottom. Only one CTA, no per-service CTA.

---

### `/perfil` — Professional Profile

**Present content:**
- Doctor name (same fallback as index)
- Credentials section with `PlaceholderNotice` ("Credenciales verificadas se publicarán próximamente") because ALL credential fields are blocking (`PH-PROFESSIONAL-TITLE`, `PH-PROFESSIONAL-REGISTRY`, `PH-AGE-RANGE`, `PH-CARE-MODALITY`)
- Four value pillars (hardcoded branding, same as home)
- CTA "¿DESEAS AGENDAR UNA CITA?" → points to `/contacto`

**Missing / Placeholder:**
- Professional title — blocked
- Medical registry number — blocked
- Patient age range served — blocked
- Care modality (in-person / teleconsulta) — blocked
- Biography or narrative text about the doctor's background
- "15+ years experience" claim (mentioned in project context) — absent from code
- Professional photo
- Publications, certifications, hospital affiliations

**Heading hierarchy:** `h1` = doctor name → `h2` = "FORMACIÓN Y CREDENCIALES" → `h2` = "PILARES" → `h2` = CTA section. Correct.

**CTAs:** "AGENDAR CITA" → `/contacto`.

---

### `/contacto` — Contact

**Present content:**
- `PlaceholderNotice` banner: all contact data pending
- Three disabled contact cards (Phone, Email, WhatsApp) — all `PH-*` blocking
- `LocationsHours` component showing "Información disponible próximamente" for address, city, hours
- Clinical disclaimer ("No envíe información clínica")
- Emergency notice directing to local emergency services

**Missing / Placeholder:**
- All actual contact data (phone, email, WhatsApp) — 100% blocked
- Physical address — blocked (`PH-ADDRESS`)
- City — blocked (`PH-CITY`, listed as "Barranquilla, pendiente de confirmacion final")
- Business hours — blocked (`PH-PUBLIC-HOURS`)
- Alternate channel — blocked (`PH-ALTERNATE-CHANNEL`)
- No embedded map (Google Maps, OpenStreetMap)
- No appointment booking form or external booking widget

**Heading hierarchy:** `h1` = "CONTACTO" → `h2` = "CANALES DE CONTACTO" → `h2` = "UBICACIÓN Y HORARIO" → `h2` = clinical notice. Correct.

**CTAs:** All three channel CTAs disabled. No functional CTA on this page.

---

### `/privacidad` — Privacy Policy

**Present content:**
- 6 numbered sections: Condiciones de uso, Advertencia clínica, Responsable de datos (placeholder), Procedimiento ante mensajes clínicos, Urgencias, Actualización
- References Ley 23/1981 (Ética Médica, Colombia)

**Missing / Placeholder:**
- Privacy controller name (`PH-PRIVACY-OWNER`, blocking) — shown as placeholder notice
- Last review date — hardcoded as "en proceso de revisión y aprobación formal" (not a real date)
- No formal reference to **Ley 1581 de 2012** (Colombia's data protection law — Habeas Data) — only Ley 23/1981 is cited
- No cookie policy (currently no cookies are set, but should be explicit)
- Domain field (`PH-DOMAIN`) read but never rendered in the page

---

## 2. UX / User Journey

### First-Time Visitor Experience

A first-time visitor landing on `/` sees:
1. **Header** with placeholder SVG logo (4-petal shape) + navigation links
2. **Hero section**: Doctor name (unverified, shown with a `PlaceholderNotice` warning) + a disabled "AGENDAR CITA" button with a tooltip saying the link is unavailable
3. **Four pillars** with animated circles and text labels
4. **Final CTA** banner → "VER CONTACTO" (the only active CTA above the footer)
5. **Footer** with a clinical disclaimer, navigation links, and copyright

**Key problem:** The primary user intent on a medical professional site — booking an appointment or getting contact info — is blocked entirely. A visitor who needs a pediatrician leaves with zero actionable information. This is architecturally intentional (pre-production gate), but creates a fundamentally empty user experience that risks no-return visits once launched.

### Navigation Flow

- Header: Inicio → Servicios → Perfil → Contacto (4 links, all active)
- Footer: mirrors header navigation + Privacidad link
- No breadcrumbs (not needed for a 4-page flat site)
- No search function (appropriate for this size)
- `/privacidad` is only reachable via the footer — not in main nav

### Mobile Responsiveness Indicators

- Grid breakpoints defined in CSS: 1 col (default) → 2 col at 640px → 3 col at 1024px (`src/pages/servicios.astro`)
- `page-container` uses responsive `padding-inline` switching at 768px
- Header has a hamburger menu with JS toggle (`src/components/Header.astro`)
- No explicit mobile-first viewport test found in code, but responsive utilities are present
- Google Fonts loaded via a single `@import` at the top of `global.css` — this blocks rendering until the font resolves (see concerns below)

### Load Order / Above-Fold Content

- Google Fonts `@import` in `src/styles/global.css` line 6 is **render-blocking** — the entire stylesheet parse stalls until the font is fetched
- Astro View Transitions enabled (`src/layouts/BaseLayout.astro`) — good for perceived speed between pages
- IntersectionObserver reveal script is inline in `BaseLayout.astro` — fires after DOM ready, appropriate
- No `<link rel="preload">` for the font — compound issue with the blocking `@import`
- No lazy loading hints for future images (none exist yet, but should be planned)

---

## 3. Technical Concerns

### 🔴 Critical

**Name typo in content data — "Bernarlda" vs "Bernarda"**
- Issue: `src/content/profile/profile.json` and `src/content/site/profile.json` both store `"Dra. Maria Bernarlda Pacheco Martelo"` (with `rl` transposition in "Bernarda"). The page code uses a hardcoded fallback `'Dra. María Bernarda Pacheco Martelo'` (correct spelling) but the JSON value is wrong.
- Files: `src/content/profile/profile.json:4`, `src/content/site/profile.json:4`
- Impact: When `PH-PUBLIC-NAME` status changes to `aprobado`, the rendered name will be misspelled on every page that uses `nameField?.value`.
- Fix: Correct the `value` field in both JSON files to `"Dra. María Bernarda Pacheco Martelo"` before approving the placeholder.

**Site domain is a Cloudflare Pages preview URL — not production domain**
- Issue: `astro.config.ts` sets `site: 'https://doctora-maria-bernarlda.pages.dev'` — this URL contains the same "Bernarlda" typo and is a preview URL, not a custom domain.
- Files: `astro.config.ts:6`, `src/lib/placeholders.ts:34` (`PH-DOMAIN` blocking)
- Impact: Canonical URLs, sitemap, and OG tags all point to the wrong/temporary domain. When a custom domain is purchased, `astro.config.ts` and all canonical references must be updated.
- Fix: Keep `PH-DOMAIN` blocking until a real custom domain is set; update `astro.config.ts` at that time.

**Zero functional contact methods — complete contact wall**
- Issue: All 6 contact data points (`PH-PHONE`, `PH-EMAIL`, `PH-WHATSAPP`, `PH-ALTERNATE-CHANNEL`, `PH-ADDRESS`, `PH-PUBLIC-HOURS`) are in `BLOCKING_PLACEHOLDER_IDS` with status `pendiente`. The `/contacto` page renders 3 disabled buttons and no address.
- Files: `src/content/contact/contact.json`, `src/content/site/contact.json`, `src/lib/placeholders.ts`
- Impact: The site cannot fulfill its primary business purpose. This is the most urgent content gap to resolve with the client.
- Fix: Collect and verify at least one contact method (WhatsApp is typical for Colombian medical practices) and one address/city confirmation from the doctor.

---

### 🟡 Medium

**Duplicate content collections — two parallel JSON sets**
- Issue: There are two parallel directory trees for content: `src/content/contact/`, `src/content/hours/`, `src/content/locations/`, `src/content/profile/`, `src/content/services/` AND `src/content/site/contact.json`, `src/content/site/hours.json`, etc. Both contain identical data. Different pages import from different sources (`getCollection('contact')` vs `getCollection('contact')` from `src/content/site/`).
- Files: All files under `src/content/` (10 JSON files, 2 directory structures)
- Impact: Data drift risk — a value updated in one location may not be updated in the other. `privacidad.astro` uses `getCollection('profile')` and `getCollection('contact')` which resolve from `src/content/profile/` and `src/content/contact/`, while other pages use `src/content/site/*`. This is a maintenance trap.
- Fix: Consolidate to a single directory structure. Remove either the top-level subdirectories or the `site/` subdirectory.

**Render-blocking Google Fonts import**
- Issue: `src/styles/global.css` line 6 uses `@import url('https://fonts.googleapis.com/...')`. CSS `@import` is render-blocking — the browser must download and parse this external stylesheet before any styles apply.
- Files: `src/styles/global.css:6`
- Impact: Measurable FCP (First Contentful Paint) delay on slow connections, especially on mobile in Colombia.
- Fix: Replace with `<link rel="preconnect">` + `<link rel="stylesheet">` tags in `BaseLayout.astro`'s `<head>`, and add `<link rel="preload" as="style">`. Alternatively, self-host the font subset.

**Button styles re-declared in every page file**
- Issue: `.btn`, `.btn--primary`, `.btn--outline` CSS rules are defined independently inside `<style>` blocks in `src/pages/index.astro`, `src/pages/servicios.astro`, `src/pages/404.astro` (and likely `contacto.astro`, `perfil.astro`). There is no shared button component or global button style.
- Files: `src/pages/index.astro:263-330`, `src/pages/servicios.astro:254-287`, `src/pages/404.astro:105-157`
- Impact: Visual inconsistencies will emerge (the hover color in `servicios.astro` is `#3D4420` hardcoded, while `index.astro` uses a different hover). Maintenance burden when the design token changes.
- Fix: Extract button styles to `src/styles/global.css` (where a partial `.btn-primary` already exists at line ~230) and remove page-level `.btn` declarations.

**`page-container`, `page-eyebrow`, `page-title` re-declared on every inner page**
- Issue: Identical CSS for `.page-container`, `.page-eyebrow`, `.page-title`, and `@media (min-width: 768px)` breakpoints are copy-pasted verbatim into `servicios.astro`, `perfil.astro`, `contacto.astro`, and `privacidad.astro`.
- Files: All 4 inner page `.astro` files under `src/pages/`
- Impact: ~40-60 lines of duplicated CSS per page. A padding-inline token change requires editing 4+ files. Risk of drift already present: `privacidad.astro` overrides `.page-title` with `font-size: var(--text-h2)` at 768px while other pages use `var(--text-display)`.
- Fix: Move `.page-container`, `.page-eyebrow`, `.page-title` (base styles) to `src/styles/global.css` or a shared layout-scoped CSS file. Keep only per-page overrides in scoped `<style>` blocks.

**No OG image / Social share image**
- Issue: `src/components/SeoHead.astro` deliberately omits `og:image` (comment at line 90: "No incluimos imagen OG hasta tener imagen profesional aprobada"). `twitter:image` is also absent.
- Files: `src/components/SeoHead.astro:90-94`
- Impact: When the site is shared on WhatsApp, Facebook, or LinkedIn, no preview card image will appear — just text. For a professional medical site, this significantly reduces perceived credibility.
- Fix: Plan a professional headshot or branded card image as a required deliverable before launch. Add `og:image` once available. A temporary branded placeholder (logo on cream background) could be used at launch.

**Missing structured data (JSON-LD schema)**
- Issue: `SeoHead.astro` comment explicitly defers schema markup: "Se habilitará en 01-08 tras verificación de credenciales de la doctora." No `MedicalOrganization`, `Physician`, `LocalBusiness`, or `BreadcrumbList` JSON-LD exists.
- Files: `src/components/SeoHead.astro:97-99`
- Impact: Google cannot display rich results (doctor profile card, address, hours in search). This is a significant SEO loss for a local medical practice.
- Fix: Once credentials are verified, add JSON-LD `Physician` + `LocalBusiness` schema in `SeoHead.astro`. This is already planned as phase `01-08`.

**`PH-DOMAIN` is never rendered but is in BLOCKING list**
- Issue: `privacidad.astro` reads `domainField` from profile but never renders it in any visible element. The variable is fetched and assigned but unused in the template.
- Files: `src/pages/privacidad.astro:36`
- Impact: Dead code — minor bloat, but also signals the privacy page needs a domain reference section that was not yet built.
- Fix: Either render the domain in the privacy page (e.g., "Este sitio opera bajo el dominio [domain]") or remove the unused variable if it won't be used.

**Colombia privacy law citation incomplete**
- Issue: `privacidad.astro` cites only Ley 23/1981 (medical ethics). Colombia's data protection framework for personal data handling is **Ley 1581 de 2012** (Estatutaria de Protección de Datos Personales) + Decreto 1377 de 2013.
- Files: `src/pages/privacidad.astro:96-98`
- Impact: The privacy policy is legally incomplete for GDPR-equivalent Colombian compliance. A practice handling patient appointment requests is a data controller under Ley 1581.
- Fix: Add a section citing Ley 1581 de 2012, data subject rights (acceso, corrección, supresión, revocación), and the Superintendencia de Industria y Comercio as the supervisory authority. Requires legal review (`PH-LEGAL-REVIEW`).

---

### 🟢 Minor

**Hardcoded hover color in servicios.astro**
- Issue: `.btn--primary:hover { background-color: #3D4420; }` in `src/pages/servicios.astro:279` uses a raw hex instead of a CSS token.
- Files: `src/pages/servicios.astro:279`
- Impact: If the primary color changes, this hover won't update.
- Fix: Use `color-mix(in srgb, var(--color-primary) 85%, black)` or define a `--color-primary-dark` token in `tokens.css`.

**`console.*` usage — clean (none found)**
- No `console.log`, `console.warn`, or `console.error` calls in source. No concern.

**No `lang` fallback sub-tag**
- Issue: The `<html lang="es">` is set in `BaseLayout.astro` (confirmed via SeoHead locale `es_CO`), but `og:locale` is `es_CO` while `html[lang]` is `es`. Consistent use of `es-CO` would be more precise.
- Files: `src/layouts/BaseLayout.astro`, `src/components/SeoHead.astro:85`
- Impact: Minor — screen readers and locale-aware browsers may get inconsistent signals.
- Fix: Set `<html lang="es-CO">` in `BaseLayout.astro`.

**`<strong>` styled globally in privacidad.astro**
- Issue: `privacidad.astro` scoped style contains `strong { font-weight: var(--font-regular); }`. This is in a scoped `<style>` block but targets a generic tag, which in Astro scoped CSS still applies only within the component scope — acceptable, but unusual.
- Files: `src/pages/privacidad.astro:337-339`
- Impact: None functionally, but it's semantically odd to reset `<strong>` to non-bold weight. The visual "bold" for emphasis will appear the same as regular text.
- Fix: Use a `<span class="emphasis">` pattern or keep `font-weight: var(--font-regular)` but verify the visual contrast is adequate for the warning sections.

**`IntersectionObserver` reveal script fires on every View Transition**
- Issue: The reveal script in `BaseLayout.astro` (line ~100) is wrapped in `document.addEventListener('astro:page-load', ...)` which re-runs on every navigation. Elements that were already `.revealed` are excluded by the `:not(.revealed)` selector, which is correct — but if a user navigates back to a previously visited page, elements that have already revealed will not re-animate (they retain `.revealed`). This is intentional but means the animation only fires once per element across the session.
- Files: `src/layouts/BaseLayout.astro:98-115`
- Impact: Minor UX inconsistency — reveal animations don't replay on back-navigation. Acceptable behavior but worth documenting as a known limitation.

**robots.txt blocks ALL crawlers including search engines (intentional but time-sensitive)**
- Issue: `src/pages/robots.txt.ts` serves `Disallow: /` for all user agents. This is intentional while content is pending.
- Files: `src/pages/robots.txt.ts`
- Impact: If the site accidentally goes live at a real domain before being updated, Google will never index it. This `Disallow: /` must be the **last change** before launch — it is easy to forget.
- Fix: Create a launch checklist item that explicitly requires changing `Disallow: /` to `Allow: /` and removing `noindex, nofollow` from all BaseLayout page props simultaneously.

---

## 4. Architecture Concerns

### 🟡 Medium

**Duplicate content directory structure (see also §3)**
- `src/content/services/services.json` and `src/content/site/services.json` are identical in schema and content. Same for `contact`, `hours`, `locations`, `profile`. This creates 10 files where 5 should exist.
- Files: `src/content/` (all subdirectories)
- Impact: `content.config.ts` must define collections for both trees. Any content update requires editing two files.

**`getCollection` called independently per page — no shared data layer**
- Issue: Each page (`index.astro`, `perfil.astro`, `contacto.astro`, `privacidad.astro`) repeats the same `await getCollection(...)` calls and `.flatMap((e) => e.data)` transformation.
- Files: `src/pages/index.astro:14-20`, `src/pages/perfil.astro:14-20`, `src/pages/contacto.astro:14-20`, `src/pages/privacidad.astro:20-27`
- Impact: Code duplication; if the collection schema changes, all pages must be updated. In Astro static builds this has no runtime cost (all resolved at build time) but is an unnecessary maintenance burden.
- Fix: Extract a `src/lib/content.ts` module with typed helper functions: `getProfileField(id)`, `getContactField(id)`, etc. This pattern is already partially implemented in `privacidad.astro` as local inline functions.

**`approval.ts` is imported nowhere in page code**
- Issue: `src/lib/approval.ts` exports `verifyApproval()` and `computeContentHash()` but no page or component imports them. The approval system is not wired into the rendering pipeline.
- Files: `src/lib/approval.ts`
- Impact: The approval hash-verification mechanism is dead code. The current content gate relies only on `BLOCKING_PLACEHOLDER_IDS` + `status === 'aprobado'` checks in page code, which do not verify content integrity hashes.
- Fix: Either wire `verifyApproval()` into the build (e.g., a pre-build script or Astro integration that validates manifest entries) or remove `approval.ts` if the simpler status-check approach is the chosen architecture.

---

## 5. Missing Features — Medical Website Specific

### 🔴 Critical

**No appointment booking mechanism of any kind**
- What's missing: No online booking form, no external booking widget (Calendly, SimplyBook, Doctolib), no WhatsApp direct-link for appointment requests. The "AGENDAR CITA" CTA is disabled and points to a contact page that is also 100% disabled.
- Impact: The core conversion action for a medical practice website is completely absent. A parent looking for a pediatrician cannot take any action.
- Needed: At minimum, a WhatsApp link (`https://wa.me/57XXXXXXXXXX`) or phone number. Ideally an embedded booking widget for phase 2.

**No professional photo**
- What's missing: No image of the doctor anywhere on the site (`src/components/SeoHead.astro:90` explicitly defers this). The profile page has a credentials placeholder but no visual element representing the doctor.
- Impact: Trust and credibility are significantly lower without a professional headshot. For a new-to-digital medical professional, this is the primary humanizing element of the site.
- Needed: Professional photograph from the doctor, approved for web use. Should appear on `/perfil` and potentially `/` hero.

### 🟡 Medium

**No "emergency" quick-reference in navigation or hero**
- What's missing: No persistent, prominent emergency contact information (e.g., the national emergency number in Colombia is 123 or 125). The emergency notice exists only in `/privacidad` and `/contacto`.
- Impact: A concerned parent in a medical situation visits a pediatrician's site and cannot quickly find emergency guidance.
- Fix: Add a compact persistent emergency note in the footer (already has a disclaimer area) or header.

**No patient age range or care scope**
- What's missing: `PH-AGE-RANGE` and `PH-CARE-MODALITY` are both blocking. A parent cannot determine if the doctor serves newborns, teens, or both, or whether teleconsultation is available.
- Impact: Qualification mismatch — a user may contact and then learn the doctor doesn't serve their child's age group.

**No testimonials or social proof**
- What's missing: No patient testimonials (may be intentional — ethically sensitive in medicine), no recognition, awards, or hospital affiliations. The `/perfil` page's value pillars are branding copy, not verifiable claims.
- Note: Testimonials from patients raise privacy and regulatory concerns (Ley 1581, Ley 23/1981). However, institutional affiliations, certifications, and professional associations are standard content for Colombian medical websites.

**No "Frequently Asked Questions" section**
- What's missing: No FAQ addressing common parent questions (first consultation, what to bring, vaccination questions, school health certificates).
- Impact: Increases potential contact volume for routine questions.

**No sitemap link in footer**
- What's missing: The `sitemap.xml` endpoint exists (`src/pages/sitemap.xml.ts`) and is referenced in `robots.txt`, but there is no user-visible link to it in the footer or anywhere on the site.
- Files: `src/pages/sitemap.xml.ts`, `src/components/Footer.astro`
- Impact: Minor SEO consideration; main impact is discoverability for crawlers (already handled by robots.txt reference).

**Google Maps / location embed absent**
- What's missing: No embedded map on `/contacto`. Even if the address is pending, the map embed infrastructure should be planned.
- Impact: Users cannot get directions once the address is published without leaving the site.

### 🟢 Minor

**No 404 back-link to specific pages**
- `src/pages/404.astro` has two buttons: "VOLVER AL INICIO" and "VER SERVICIOS". It does not offer "CONTACTAR" which may be the most useful recovery action if a user navigated to a wrong URL.

**Footer copyright name**
- `src/components/Footer.astro:79` hardcodes `© {currentYear} María Bernarda Pacheco Martelo.` This name is correct but is not driven by the content system — if the branding name changes it requires a code edit.
- Files: `src/components/Footer.astro:79`

**`privacidad.astro` not in main navigation**
- The privacy page is only accessible via the footer. For a site handling personal data (appointment requests), the privacy policy should also be reachable from the contact page.
- Files: `src/components/Header.astro`, `src/pages/contacto.astro`

---

## 6. Summary — Top Priorities Before Launch

| # | Concern | Severity | File(s) |
|---|---------|----------|---------|
| 1 | Name typo "Bernarlda" in JSON content | 🔴 | `src/content/profile/profile.json`, `src/content/site/profile.json` |
| 2 | Zero functional contact methods — all blocking | 🔴 | `src/content/contact/contact.json` |
| 3 | No appointment booking mechanism | 🔴 | `src/pages/contacto.astro`, `src/pages/index.astro` |
| 4 | No professional photo | 🔴 | `src/pages/perfil.astro`, `src/components/SeoHead.astro` |
| 5 | Privacy policy missing Ley 1581 de 2012 reference | 🔴 | `src/pages/privacidad.astro` |
| 6 | Production domain is a preview URL with typo | 🔴 | `astro.config.ts` |
| 7 | Duplicate content directories (drift risk) | 🟡 | `src/content/` |
| 8 | Render-blocking Google Fonts `@import` | 🟡 | `src/styles/global.css:6` |
| 9 | Button CSS duplicated across all pages | 🟡 | `src/pages/*.astro` |
| 10 | No OG image for social sharing | 🟡 | `src/components/SeoHead.astro` |
| 11 | No JSON-LD structured data (Physician schema) | 🟡 | `src/components/SeoHead.astro` |
| 12 | `approval.ts` is dead code — not wired up | 🟡 | `src/lib/approval.ts` |
| 13 | `robots.txt` Disallow must be removed at launch | 🟢 | `src/pages/robots.txt.ts` |
| 14 | `html[lang]` should be `es-CO` not `es` | 🟢 | `src/layouts/BaseLayout.astro` |
| 15 | Link to `/privacidad` should appear on `/contacto` | 🟢 | `src/pages/contacto.astro` |

---

*Concerns audit: 2026-06-15*
