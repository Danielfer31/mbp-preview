import { test, expect } from '@playwright/test';

test.describe('Landing final — diseño del PDF con contenido vigente', () => {
  test('organiza la landing en las secciones públicas de la versión vigente', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#hero')).toContainText('Desde antes de nacer');
    await expect(page.locator('#enfoque')).toContainText('Cómo puedo acompañar a tu familia');
    await expect(page.locator('#servicios')).toContainText('Neurodesarrollo y crianza respetuosa');
    await expect(page.locator('#dra')).toContainText('Dra. María Bernarda Pacheco');
    await expect(page.locator('#dra')).toContainText('+30 años de experiencia');
    await expect(page.locator('#familias')).toContainText('Lo que cuentan las familias');
    await expect(page.locator('#faq')).toContainText('Antes de la primera consulta');
    await expect(page.locator('#consultorio')).toContainText('Centro Empresarial Las Américas');
    await expect(page.locator('#agendar')).toContainText('Agenda tu cita');
  });

  test('ofrece captura administrativa mínima con consentimiento explícito', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('a[href*="wa.me"]').first()).toBeVisible();
    const form = page.locator('#appointment-form');
    await expect(form).toHaveCount(1);
    await expect(form.locator('input[name="name"]')).toHaveAttribute('maxlength', '80');
    await expect(form.locator('input[name="contact"]')).toHaveAttribute('maxlength', '25');
    await expect(form.locator('select[name="coverage"]')).toBeVisible();
    await expect(form.locator('select[name="schedule"]')).toBeVisible();
    await expect(form.locator('input[name="consent"]')).toBeVisible();
    await expect(form.locator('textarea')).toHaveCount(0);
    await expect(form).toContainText('WhatsApp');
  });

  test('abre WhatsApp con un mensaje administrativo validado y sin contenido clínico', async ({ page }) => {
    await page.goto('/');

    const form = page.locator('#appointment-form');
    await form.locator('input[name="name"]').fill("Ana María O'Neil");
    await form.locator('input[name="contact"]').fill('+57 300 123 4567');
    await form.locator('select[name="coverage"]').selectOption('particular');
    await form.locator('select[name="schedule"]').selectOption('morning');
    await form.locator('input[name="consent"]').check();

    const popupPromise = page.waitForEvent('popup');
    await form.locator('button[type="submit"]').click();
    const popup = await popupPromise;
    const popupUrl = new URL(popup.url());

    expect(['https://wa.me', 'https://api.whatsapp.com']).toContain(popupUrl.origin);
    expect(popupUrl.hash).toBe('');
    await expect(page.locator('#appointment-form-status')).toContainText('WhatsApp');
  });

  test('prioriza pacientes particulares en la información de cobertura', async ({ page }) => {
    await page.goto('/');

    const coverageAnswer = page.locator('#faq details').filter({ hasText: '¿Atienden por medicina prepagada o póliza de salud?' }).locator('p');
    await expect(coverageAnswer).toContainText('pacientes particulares');
    await expect(coverageAnswer).toContainText('pólizas de salud');
    await expect(coverageAnswer).toContainText('medicina prepagada');
    await expect(coverageAnswer).toContainText('damos prioridad a los pacientes particulares');
  });

  test('mantiene bandas visuales diferenciadas en la landing', async ({ page }) => {
    await page.goto('/');

    const bands = page.locator('[data-band]');
    await expect(bands).toHaveCount(7);

    const backgrounds = await bands.evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backgroundColor),
    );

    expect(new Set(backgrounds).size).toBeGreaterThanOrEqual(4);
  });

  test('aplica la textura de referencia a testimonios y muestra la imagen final al agendar', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#familias')).toHaveCSS('background-image', /background\.webp/);
    await expect(page.locator('#agendar .appointment-panel__image img'))
      .toHaveAttribute('src', '/assets/contact-us.webp');
  });

  test('organiza la agenda en panel visual y formulario separado', async ({ page }) => {
    await page.goto('/');

    const appointmentChildren = await page.locator('#agendar > *').evaluateAll((elements) =>
      elements.map((element) => element.className),
    );

    expect(appointmentChildren).toEqual([
      'appointment-panel__image',
      'appointment-panel__form-shell',
      'appointment-panel__copy',
    ]);
  });

  test('mantiene la agenda dentro del viewport móvil', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(390);
  });
});
