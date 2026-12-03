import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { manuals } from './manual-registry.mjs';

const manualId = process.argv[2] || 'sitio';
const config = manuals[manualId];
if (!config) {
  throw new Error(`unknown manual: ${manualId}`);
}
const { manual } = await import(config.content);

const repoRoot = process.cwd();
const screenshotDir = path.join(repoRoot, config.screenshotDir);
const htmlFile = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'build', `${manualId}.html`);
const pdfFile = path.join(repoRoot, 'output', 'pdf', config.output);
const allowedSensitiveStatuses = new Set(config.allowedStatuses);

async function requireFile(file, minSize) {
  const info = await stat(file);
  if (info.size < minSize) {
    throw new Error(`${file} too small: ${info.size}`);
  }
}

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function sectionSlice(html, page, followingPages) {
  const heading = `<h2>${esc(page.title)}</h2>`;
  const start = html.indexOf(heading);
  if (start === -1) {
    throw new Error(`manual html missing title section for ${page.id}: ${page.title}`);
  }

  const nextHeadings = followingPages.map((nextPage) => `<h2>${esc(nextPage.title)}</h2>`);
  const endCandidates = nextHeadings
    .map((marker) => html.indexOf(marker, start + heading.length))
    .filter((index) => index !== -1);
  const end = endCandidates.length > 0 ? Math.min(...endCandidates) : html.length;

  return html.slice(start, end);
}

const requiredScreenshots = new Set();
for (const page of manual.pages) {
  requiredScreenshots.add(page.screenshot);
  if (page.mobileScreenshot) requiredScreenshots.add(page.mobileScreenshot);
}

for (const filename of requiredScreenshots) {
  await requireFile(path.join(screenshotDir, filename), 10_000);
}

if (manual.meta.version !== config.metaVersion) {
  throw new Error(`manual meta version must be exactly "${config.metaVersion}", got: ${manual.meta.version}`);
}

const pagesById = new Map(manual.pages.map((page) => [page.id, page]));
for (const pageId of config.sensitiveIds) {
  const page = pagesById.get(pageId);
  if (!page) {
    throw new Error(`manual missing sensitive page: ${pageId}`);
  }
  if (!page.status) {
    throw new Error(`manual page missing status: ${pageId}`);
  }
  if (!allowedSensitiveStatuses.has(page.status)) {
    throw new Error(`manual sensitive page has invalid status for ${pageId}: ${page.status}`);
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

const sensitivePages = manual.pages.filter((page) => config.sensitiveIds.includes(page.id));
for (let index = 0; index < sensitivePages.length; index += 1) {
  const page = sensitivePages[index];
  const section = sectionSlice(html, page, sensitivePages.slice(index + 1));

  if (!section.includes(`<h2>${esc(page.title)}</h2>`)) {
    throw new Error(`manual html missing title inside section for ${page.id}: ${page.title}`);
  }
  if (!section.includes(esc(page.status))) {
    throw new Error(`manual html missing status inside section for ${page.id}: ${page.status}`);
  }
  if (!section.includes(esc(page.pendingNote))) {
    throw new Error(`manual html missing pending note inside section for ${page.id}: ${page.pendingNote}`);
  }
}

if (!html.includes(config.globalMarker)) {
  throw new Error('manual html missing global pending marker');
}

await requireFile(pdfFile, 100_000);

console.log('[manual] verification ok');
