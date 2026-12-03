# Task 2 Report: Screenshot Capture Script

## Scope executed

- Created `scripts/capture-manual-screenshots.mjs`.
- Added npm script `manual:screenshots` to `package.json`.
- Generated the 9 required PNG files in `docs/manual-ejecutivo/assets/screenshots/`.
- Did not modify any other scripts, source files, tests, manual content, plans, or specs.

## Implementation notes

- The capture script looks for the preview HTML in this order:
  1. `MANUAL_PREVIEW_HTML`
  2. `%USERPROFILE%\\Downloads\\preview-fullscreen.html`
  3. `preview-fullscreen.html` at repository root
- It uses Playwright Chromium and captures:
  - `inicio-desktop.png`
  - `servicios-desktop.png`
  - `servicios-mobile.png`
  - `detalle-servicio-desktop.png`
  - `perfil-desktop.png`
  - `perfil-mobile.png`
  - `contacto-desktop.png`
  - `contacto-mobile.png`
  - `avisos-desktop.png`
- To stabilize captures, the script removes the splash overlay before navigation and screenshot capture.

## Commands executed

### 1. Screenshot generation

```powershell
npm run manual:screenshots
```

Result: success.

### 2. Screenshot verification

The PowerShell/Node one-liner from the brief can be fragile because it mixes PowerShell syntax inside `node -e`. I used an equivalent pure Node command that verifies the same 9 PNG files and enforces the same minimum size of 10000 bytes.

```powershell
node -e "const fs=require('fs'); const path=require('path'); const dir='docs/manual-ejecutivo/assets/screenshots'; const names=['inicio-desktop.png','servicios-desktop.png','servicios-mobile.png','detalle-servicio-desktop.png','perfil-desktop.png','perfil-mobile.png','contacto-desktop.png','contacto-mobile.png','avisos-desktop.png']; for (const name of names) { const file=path.join(dir,name); if (!fs.existsSync(file) || fs.statSync(file).size < 10000) throw new Error('missing or small screenshot: ' + file); } console.log('screenshots ok');"
```

Result: `screenshots ok`

## Generated files and sizes

| File | Size (bytes) |
| --- | ---: |
| `avisos-desktop.png` | 162179 |
| `contacto-desktop.png` | 96389 |
| `contacto-mobile.png` | 80942 |
| `detalle-servicio-desktop.png` | 223122 |
| `inicio-desktop.png` | 145042 |
| `perfil-desktop.png` | 293316 |
| `perfil-mobile.png` | 135149 |
| `servicios-desktop.png` | 31702 |
| `servicios-mobile.png` | 33663 |

All 9 screenshots passed the minimum-size threshold.

## Git / staging notes

- `package.json` already had unrelated working-tree changes before this task.
- The commit for this task must stage only the new `manual:screenshots` script entry from `package.json`, plus:
  - `scripts/capture-manual-screenshots.mjs`
  - `docs/manual-ejecutivo/assets/screenshots/*.png`
  - this report file

## Outcome

Task 2 completed successfully: the repository now has an executable screenshot capture script, an npm entry point for it, verified PNG outputs, and a task report with evidence.
