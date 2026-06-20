import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { manual } from '../docs/manual-ejecutivo/content/manual-data.mjs';

const repoRoot = process.cwd();
const screenshotDir = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'assets', 'screenshots');
const htmlFile = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'build', 'manual.html');
const pdfFile = path.join(repoRoot, 'output', 'pdf', 'manual-ejecutivo-sitio.pdf');

async function requireFile(file, minSize) {
  const info = await stat(file);
  if (info.size < minSize) {
    throw new Error(`${file} is too small: ${info.size}`);
  }
}

const requiredScreenshots = new Set();
for (const page of manual.pages) {
  requiredScreenshots.add(page.screenshot);
  if (page.mobileScreenshot) requiredScreenshots.add(page.mobileScreenshot);
}

for (const filename of requiredScreenshots) {
  await requireFile(path.join(screenshotDir, filename), 10_000);
}

const html = await readFile(htmlFile, 'utf8');
for (const expected of [
  manual.meta.title,
  manual.meta.version,
  'Que debe entender el equipo',
  'Que puede cambiarse y que requiere aprobacion',
  'Criterio final de consistencia',
]) {
  if (!html.includes(expected)) {
    throw new Error(`manual html missing: ${expected}`);
  }
}

await requireFile(pdfFile, 100_000);

console.log('[manual] verification ok');
