import { chromium } from '@playwright/test';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { manuals } from './manual-registry.mjs';

const manualId = process.argv[2] || 'sitio';
const config = manuals[manualId];
if (!config) {
  throw new Error(`unknown manual: ${manualId}`);
}

const repoRoot = process.cwd();
const htmlFile = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'build', `${manualId}.html`);
const pdfDir = path.join(repoRoot, 'output', 'pdf');
const pdfFile = path.join(pdfDir, config.output);

await stat(htmlFile);
await mkdir(pdfDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1600, height: 1131 },
  deviceScaleFactor: 1,
});

await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle' });
await page.emulateMedia({ media: 'print' });
await page.pdf({
  path: pdfFile,
  format: 'A4',
  landscape: true,
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: '0', right: '0', bottom: '0', left: '0' },
});

await browser.close();
console.log(`[manual] pdf written to ${pdfFile}`);
