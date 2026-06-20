# Task 4 Report: PDF Export Pipeline

## Status

- Completed locally on 2026-06-20.
- Scope respected: only `scripts/export-executive-manual.mjs`, `package.json`, `output/pdf/manual-ejecutivo-sitio.pdf`, and this report were changed.

## What Was Implemented

- Added `scripts/export-executive-manual.mjs` to export `docs/manual-ejecutivo/build/manual.html` to PDF with Playwright/Chromium.
- Added `manual:pdf` to `package.json` without touching any other npm scripts.
- Generated `output/pdf/manual-ejecutivo-sitio.pdf`.
- The export uses `printBackground: true`, print emulation, A4 landscape output, zero margins, and `preferCSSPageSize: true`.

## Commands Executed

1. PDF export

```powershell
npm run manual:pdf
```

Result: success.

2. PDF verification

```powershell
$f='output\\pdf\\manual-ejecutivo-sitio.pdf'; if (-not (Test-Path $f)) { throw 'missing pdf' }; $size=(Get-Item $f).Length; if ($size -lt 100000) { throw "pdf too small: $size" }; Write-Output "pdf ok: $size bytes"
```

Result: `pdf ok: 1157085 bytes`

## Output Evidence

- `output/pdf/manual-ejecutivo-sitio.pdf` exists.
- File size: `1157085` bytes.
- Minimum-size threshold from the brief was satisfied.

## Notes

- `package.json` had unrelated pre-existing edits in the worktree.
- The commit for this task must stage only:
  - `scripts/export-executive-manual.mjs`
  - `package.json` 1-line script addition
  - `output/pdf/manual-ejecutivo-sitio.pdf`
- No HTML generator, CSS, screenshots, verify script, `src`, or tests were modified.

## Outcome

Task 4 completed successfully: the repository now has a repeatable PDF export pipeline for the executive manual, and the generated PDF passed the required size check.

## Fix after review

- Date: 2026-06-20
- Reason: visual review found footer overlap on `output/pdf/manual-ejecutivo-sitio.pdf`, page `contacto - 11`, where `Preview en revision` cut into the `03 - Mapa` note card.
- Scope respected for the fix:
  - `docs/manual-ejecutivo/styles/manual.css`
  - `docs/manual-ejecutivo/build/manual.html`
  - `output/pdf/manual-ejecutivo-sitio.pdf`
  - this report

### Root cause

- Annotated manual pages used a fixed-height content grid plus an absolutely positioned footer.
- Dense text pages such as `contacto - 11` left too little bottom clearance, so the last note card could extend into the footer band.

### What changed

- Reduced vertical spacing in annotated blocks (`status-group`, `note-list`, `summary-box`, `note-card`, `pending-callout`).
- Moved the footer slightly lower and reduced its top padding.
- Increased annotated content area height slightly.
- Rebalanced annotated page columns from `4/8` to `5/7` so text wraps less and gains vertical room.
- Reduced annotated page heading/lead sizing slightly to preserve the executive layout while improving fit.

### Commands executed

1. Rebuild HTML

```powershell
npm run manual:html
```

Result: success.

2. Rebuild PDF

```powershell
npm run manual:pdf
```

Result: success.

3. Verify PDF exists and meets size threshold

```powershell
$f='output/pdf/manual-ejecutivo-sitio.pdf'; if (-not (Test-Path $f)) { throw 'missing pdf' }; $size=(Get-Item $f).Length; if ($size -lt 100000) { throw "pdf too small: $size" }; Write-Output "pdf ok: $size bytes"
```

Result: `pdf ok: 1044368 bytes`

4. Geometry check for annotated pages with Playwright against rebuilt `manual.html`

Result:

- `inicio - 3`: clearance `12.17px`
- `servicios - 5`: clearance `29.53px`
- `detalle-servicio - 7`: clearance `43.86px`
- `perfil - 9`: clearance `74.23px`
- `contacto - 11`: clearance `46.89px`
- `avisos - 13`: clearance `160.94px`

5. Visual screenshot review of the problematic page

Result: regenerated screenshot of page `contacto - 11` shows the full `03 - Mapa` card above the footer line, with no visible overlap.

### Outcome after fix

- The overlap on `contacto - 11` is resolved.
- Annotated pages now have measurable clearance before the footer instead of touching or crossing it.
- The PDF export remains valid and above the minimum required file size.
