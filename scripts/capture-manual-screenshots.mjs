import { chromium, devices } from '@playwright/test';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { manual } from '../docs/manual-ejecutivo/content/manual-data.mjs';

const repoRoot = process.cwd();
const defaultPreviewPaths = [
  process.env.MANUAL_PREVIEW_HTML,
  path.join(process.env.USERPROFILE || '', 'Downloads', 'preview-fullscreen.html'),
  path.join(repoRoot, 'docs', 'referencias', 'legado-estatico', 'preview-fullscreen.html'),
].filter(Boolean);

const outputDir = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'assets', 'screenshots');
const desktop = { width: 1440, height: 1000 };
const mobile = devices['Pixel 5'].viewport;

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
  await page.setViewportSize(desktop);
  await openPreview(page, previewFile);
  await goTo(page, 'servicios');

  const firstService = page.locator('#page-servicios article[data-service]').first();
  await firstService.click();
  await page.waitForTimeout(600);
  const detailPage = manual.pages.find((entry) => entry.id === 'detalle-servicio');
  await captureActivePage(page, detailPage?.screenshot ?? 'detalle-servicio-desktop.png');
}

function getCaptureTasks() {
  return manual.pages.flatMap((entry) => {
    const tasks = [];

    if (entry.screenshot) {
      tasks.push({
        pageId: entry.id,
        filename: entry.screenshot,
        viewport: desktop,
        mode: entry.id === 'detalle-servicio' ? 'service-detail' : 'default',
      });
    }

    if (entry.mobileScreenshot) {
      tasks.push({
        pageId: entry.id,
        filename: entry.mobileScreenshot,
        viewport: mobile,
        mode: 'default',
      });
    }

    return tasks;
  });
}

async function main() {
  const previewFile = await firstExisting(defaultPreviewPaths);
  await mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const task of getCaptureTasks()) {
    if (task.mode === 'service-detail') {
      await captureServiceDetail(page, previewFile);
      continue;
    }

    await capture(page, previewFile, task.pageId, task.filename, task.viewport);
  }

  await browser.close();
  console.log(`[manual] screenshots written to ${outputDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
