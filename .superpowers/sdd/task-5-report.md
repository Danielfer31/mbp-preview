# Task 5 Report: Manual Verification Script

## Status

- Completed locally on 2026-06-20.
- Commit created: `58da656` (`docs: add manual verification script`).

## What Was Implemented

- Added `scripts/verify-executive-manual.mjs` to validate the manual pipeline outputs.
- Added `manual:verify` to `package.json`.
- Added `manual:build` to `package.json` so the full pipeline runs screenshots, HTML, PDF, and verification in sequence.

## Verification Logic

- Confirms every required screenshot exists and is at least 10 KB.
- Confirms `docs/manual-ejecutivo/build/manual.html` contains:
  - `Manual ejecutivo del sitio web`
  - `Preview en revision`
  - `Que debe entender el equipo`
  - `Que puede cambiarse y que requiere aprobacion`
  - `Criterio final de consistencia`
- Confirms `output/pdf/manual-ejecutivo-sitio.pdf` exists and is at least 100 KB.
- Emits the required success line: `[manual] verification ok`

## Commands Executed

1. Full manual pipeline

```powershell
npm run manual:build
```

Result: success.

## Output Evidence

- Screenshots regenerated successfully.
- HTML regenerated successfully.
- PDF regenerated successfully.
- Verification completed successfully.
- Final verification line present in output: `[manual] verification ok`

## Notes

- Scope respected: only `scripts/verify-executive-manual.mjs`, `package.json`, and this report were changed by this task.
- `package.json` already had unrelated pre-existing edits in the worktree; the new manual scripts were added without reverting any existing content.

## Fix after review

The verifier now blocks the two global constraints that the review required:

- `manual.meta.version` must be exactly `Preview en revision`.
- The sensitive pages `inicio`, `servicios`, `detalle-servicio`, `perfil`, `contacto`, and `avisos` must each have both `status` and `pendingNote`, and both values must appear in the generated HTML.
- The HTML must also include `Pendiente de aprobacion` at least once.

### Commands

```powershell
npm run manual:build
```

### Results

- Manual screenshots regenerated.
- Manual HTML regenerated.
- Manual PDF regenerated.
- Verification passed with the required line: `[manual] verification ok`

## Second fix after review

The review caught two gaps in the first verifier pass:

- Sensitive pages could still pass with `pendingNote` even if their `status` was not one of the two allowed values.
- Checking `html.includes(page.status)` did not prove that a page rendered its own status inside its own section.

This second fix tightened the verifier so sensitive pages must have exactly one of these statuses:

- `Preview en revision`
- `Pendiente de aprobacion`

It also now inspects the HTML around each sensitive page heading and checks that the page's own `title`, `status`, and `pendingNote` all appear in that page's section window.

### Commands

```powershell
npm run manual:build
```

### Results

- Manual screenshots regenerated successfully.
- Manual HTML regenerated successfully.
- Manual PDF regenerated successfully.
- Verification completed successfully.
- Final verification line present in output: `[manual] verification ok`
