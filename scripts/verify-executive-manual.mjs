import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { manual } from '../docs/manual-ejecutivo/content/manual-data.mjs';

const repoRoot = process.cwd();
const screenshotDir = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'assets', 'screenshots');
const htmlFile = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'build', 'manual.html');
const pdfFile = path.join(repoRoot, 'output', 'pdf', 'manual-ejecutivo-sitio.pdf');
const sensitivePageIds = ['inicio', 'servicios', 'detalle-servicio', 'perfil', 'contacto', 'avisos'];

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

if (manual.meta.version !== 'Preview en revision') {
  throw new Error(`manual meta version must be exactly "Preview en revision", got: ${manual.meta.version}`);
}

const pagesById = new Map(manual.pages.map((page) => [page.id, page]));
for (const pageId of sensitivePageIds) {
  const page = pagesById.get(pageId);
  if (!page) {
    throw new Error(`manual missing sensitive page: ${pageId}`);
  }
  if (!page.status) {
    throw new Error(`manual page missing status: ${pageId}`);
  }
  if (!page.pendingNote) {
    throw new Error(`manual page missing pendingNote: ${pageId}`);
  }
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

for (const pageId of sensitivePageIds) {
  const page = pagesById.get(pageId);
  if (!html.includes(page.status)) {
    throw new Error(`manual html missing status for ${pageId}: ${page.status}`);
  }
  if (!html.includes(page.pendingNote)) {
    throw new Error(`manual html missing pending note for ${pageId}: ${page.pendingNote}`);
  }
}

if (!html.includes('Pendiente de aprobacion')) {
  throw new Error('manual html missing global pending approval marker');
}

await requireFile(pdfFile, 100_000);

console.log('[manual] verification ok');
