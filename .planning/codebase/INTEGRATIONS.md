# External Integrations

**Analysis Date:** 2026-06-15

## Summary

This is a **fully static site** with minimal external dependencies. There are no backend APIs, no CMS, no database, no analytics platform, and no third-party JavaScript SDKs loaded at runtime. All content is stored as local JSON files versioned in the repository.

---

## APIs & External Services

### None at runtime

No external API calls are made from source code. The site generates static HTML at build time from local content collections.

**Planned but not yet implemented:**
- JSON-LD MedicalBusiness/Physician schema (deferred to phase 01-08, pending credential verification — see `src/components/SeoHead.astro` comments)

---

## Fonts

**Google Fonts CDN:**
- Service: `https://fonts.googleapis.com` / `https://fonts.gstatic.com`
- Font: Josefin Sans (weights 100, 300, 400)
- Load method: CSS `@import` in `src/styles/global.css`
- Preconnect hints: `src/layouts/BaseLayout.astro` lines 52–53
- Privacy note: Google Fonts loads at page render; no consent mechanism currently implemented

---

## Data Storage

**Databases:** None

**Content storage:** Local JSON files in `src/content/site/` and `src/content/*/`:
- `src/content/site/profile.json` — Doctor profile data
- `src/content/site/services.json` — Medical services
- `src/content/site/contact.json` — Contact details
- `src/content/site/locations.json` — Location data
- `src/content/site/hours.json` — Office hours
- Mirror copies in `src/content/{profile,services,contact,locations,hours}/` (Astro collection schema)

All content fields use a placeholder/approval system (`status` field: `pendiente | verificar | rechazado | aprobado`). Blocking placeholder IDs are enforced in `src/lib/placeholders.ts`.

**File Storage:** None (no user uploads, no CDN for assets beyond fonts)

**Caching:** None (no Redis, no in-memory cache — static site, fully cache-controlled by CDN headers)

---

## Authentication & Identity

**Auth Provider:** None — no login, no user accounts, no sessions.

---

## Contact Channels

Contact information is stored as placeholders pending doctor approval. The site supports three channel types (implemented in `src/components/SafeContactCard.astro`):

- **Phone:** `tel:` link — placeholder `PH-PHONE`
- **Email:** `mailto:` link — placeholder `PH-EMAIL`
- **WhatsApp:** External link to `wa.me` with `noopener noreferrer` — placeholder `PH-WHATSAPP`

No contact form, no form submission handler, no email service (Resend, SendGrid, Formspree, etc.).

---

## Analytics & Tracking

**Analytics:** None — no Google Analytics, no Plausible, no Fathom, no tracking pixels.

**Error tracking:** None — no Sentry, no Datadog, no BugSnag.

**Performance monitoring (CI only):**
- Lighthouse CI (`@lhci/cli`) runs against local dev server in CI
- Results uploaded to LHCI temporary public storage (`lighthouserc.json` `upload.target: "temporary-public-storage"`)
- Not a production monitoring service — CI-only performance gate

---

## SEO & Social

**Open Graph:** Basic OG tags emitted by `src/components/SeoHead.astro` (type, title, description, URL, locale `es_CO`)

**Twitter Card:** Basic `summary` card — title and description only, no image

**Sitemap:** Generated at build time via `src/pages/sitemap.xml.ts` (Astro static endpoint)

**Robots.txt:** Generated at build time via `src/pages/robots.txt.ts`

**JSON-LD:** Not emitted (deferred to phase 01-08)

---

## Hosting & Deployment

**Platform:** Cloudflare Pages
- Production URL (planned): `https://doctora-maria-bernarlda.pages.dev`
- Configured as `site` in `astro.config.ts`
- Build output: static files (`output: 'static'`)
- No Cloudflare Workers, no Pages Functions, no KV storage

---

## CI/CD

**CI Platform:** GitHub Actions
- Workflow: `.github/workflows/docs.yml` — planning validation on PR and `main` push
- Node.js version in CI: 24

**Dependency Updates:** GitHub Dependabot
- Config: `.github/dependabot.yml`
- Monitored ecosystems: npm (in `.planning/spikes/astro-static/` and `.planning/spikes/next-static/`)
- Schedule: monthly
- Note: Root project npm dependencies are NOT currently covered by Dependabot

---

## Environment Variables

**No environment variables are required for the current static MVP.**

`.env.example` states: *"The static MVP does not require environment variables."*

There is no `.env` file and no `process.env.*` reads in source code. Any future environment variables must be documented before use (per `.env.example` policy).

---

## Webhooks & Callbacks

**Incoming:** None

**Outgoing:** None

---

## Social Media

No social media accounts are linked in source code. Twitter Card metadata is emitted in `src/components/SeoHead.astro` as a standard SEO tag, but no social account URLs are referenced.

---

## Future Integrations (Planned / Deferred)

These are mentioned in planning docs or code comments but not yet implemented:

| Integration | Trigger | Notes |
|-------------|---------|-------|
| JSON-LD MedicalBusiness schema | Phase 01-08 | After credential verification — see `src/components/SeoHead.astro` |
| Real-field INP monitoring | Future | Field measurement requires real users; LHCI TBT used as proxy — see `lighthouserc.json` |
| OG image | After photo approval | No image currently emitted in OG tags |
| WhatsApp Business link | After PH-WHATSAPP approved | Placeholder in `src/pages/contacto.astro` |

---

*Integration audit: 2026-06-15*
