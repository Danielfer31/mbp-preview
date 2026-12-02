import { expect, test } from '@playwright/test';

test('la portada identifica la marca y la ubicación para los buscadores', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Dra. María Bernarda Pacheco | Pediatra en Barranquilla');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    'content',
    'Dra. María Bernarda Pacheco',
  );

  const metadata = await page.locator('script[type="application/ld+json"]').textContent();
  const website = JSON.parse(metadata ?? '{}');
  expect(website['@type']).toBe('WebSite');
  expect(website.name).toBe('Dra. María Bernarda Pacheco');
  expect(website.alternateName).toBe('María Bernarda Pacheco');
  expect(website.url).toBe('https://doctora-maria-bernarda.pages.dev/');
});

test('el favicon es una imagen pública cuadrada de 96 píxeles', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.png');

  const response = await request.get('/favicon.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
  const bytes = await response.body();
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(96);
  expect(bytes.readUInt32BE(20)).toBe(96);
});
