import { chromium, devices } from '@playwright/test';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const repoRoot = process.cwd();
const defaultPreviewPaths = [
  process.env.MANUAL_PREVIEW_HTML,
  path.join(process.env.USERPROFILE || '', 'Downloads', 'preview-fullscreen.html'),
  path.join(repoRoot, 'preview-fullscreen.html'),
].filter(Boolean);

const outputDir = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'assets', 'screenshots');

async function firstExisting(paths) {
  for (const candidate of paths) {
    try {
      await stat(candidate);
      return candidate;
    } catch {
      // Keep looking.
    }
  }

  throw new Error(`No preview HTML found. Tried: ${paths.join(', ')}`);
}

async function openPreview(page, previewFile) {
  await page.goto(pathToFileURL(previewFile).href, { waitUntil: 'load' });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    const splash = document.querySelector('#splash');
    if (splash) {
      splash.remove();
    }

    const overlays = ['#splash-noise', '.sp-wind-petal'];
    document.querySelectorAll(overlays.join(',')).forEach((node) => node.remove());

    if (typeof window.__startAmbient === 'function') {
      window.__startAmbient = () => {};
    }

    document.querySelectorAll('style').forEach((style) => {
      if (style.textContent?.includes('Ambient page nature animations')) {
        style.remove();
      }
    });
  });
}

async function goTo(page, pageId) {
  await page.evaluate((target) => {
    if (typeof window.goTo === 'function') {
      window.goTo(target);
      return;
    }

    document.querySelectorAll('.page').forEach((node) => node.classList.remove('active'));
    const next = document.querySelector(`#page-${target}`);
    if (next) {
      next.classList.add('active');
    }
  }, pageId);
  await page.waitForTimeout(450);
}

async function captureActivePage(page, filename) {
  const active = page.locator('main.page.active').first();
  await active.screenshot({
    path: path.join(outputDir, filename),
    animations: 'disabled',
  });
}

async function capture(page, previewFile, target, filename, viewport) {
  await page.setViewportSize(viewport);
  await openPreview(page, previewFile);
  await goTo(page, target);
  await captureActivePage(page, filename);
}

async function captureServiceDetail(page, previewFile) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPreview(page, previewFile);
  await goTo(page, 'servicios');

  const firstService = page.locator('#page-servicios article[data-service]').first();
  await firstService.click();
  await page.waitForTimeout(600);
  await captureActivePage(page, 'detalle-servicio-desktop.png');
}

async function main() {
  const previewFile = await firstExisting(defaultPreviewPaths);
  await mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  const desktop = { width: 1440, height: 1000 };
  const mobile = devices['Pixel 5'].viewport;

  await capture(page, previewFile, 'inicio', 'inicio-desktop.png', desktop);
  await capture(page, previewFile, 'servicios', 'servicios-desktop.png', desktop);
  await capture(page, previewFile, 'servicios', 'servicios-mobile.png', mobile);
  await captureServiceDetail(page, previewFile);
  await capture(page, previewFile, 'perfil', 'perfil-desktop.png', desktop);
  await capture(page, previewFile, 'perfil', 'perfil-mobile.png', mobile);
  await capture(page, previewFile, 'contacto', 'contacto-desktop.png', desktop);
  await capture(page, previewFile, 'contacto', 'contacto-mobile.png', mobile);
  await capture(page, previewFile, 'avisos', 'avisos-desktop.png', desktop);

  await browser.close();
  console.log(`[manual] screenshots written to ${outputDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
