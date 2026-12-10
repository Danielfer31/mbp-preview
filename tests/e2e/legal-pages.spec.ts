import { expect, test } from '@playwright/test';

test.describe('Páginas legales y errores públicos', () => {
  test('la política describe los datos del formulario y queda marcada como borrador', async ({ page }) => {
    await page.goto('/privacidad');

    await expect(page.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeVisible();
    await expect(page.getByText('Borrador para revisión; no vigente.', { exact: true })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');

    const policy = page.locator('main');
    await expect(policy).toContainText('nombre de quien agenda');
    await expect(policy).toContainText('nombre del menor');
    await expect(policy).toContainText('servicio');
    await expect(policy).toContainText('fecha y horario');
    await expect(policy).toContainText(/plazo de conservación pendiente/i);
  });

  test('hay términos separados que delimitan el uso informativo y las urgencias', async ({ page }) => {
    await page.goto('/terminos-y-condiciones');

    await expect(page.getByRole('heading', { level: 1, name: 'Términos y condiciones' })).toBeVisible();
    await expect(page.getByText('Borrador para revisión; no vigente.', { exact: true })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('main')).toContainText(/sitio.*informativo/i);
    await expect(page.locator('main')).toContainText(/no.*relación médico-paciente/i);
    await expect(page.locator('main')).toContainText(/urgencia/i);
  });

  test('el pie enlaza ambas páginas legales', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute('href', '/privacidad');
    await expect(footer.getByRole('link', { name: 'Términos y condiciones' })).toHaveAttribute('href', '/terminos-y-condiciones');
  });

  test('el formulario de agenda conserva los campos administrativos y el consentimiento', async ({ page }) => {
    await page.goto('/consultorio');

    const form = page.locator('#appointment-form');
    await expect(form).toBeVisible();
    await expect(form.locator('[name="name"]')).toHaveCount(1);
    await expect(form.locator('[name="childName"]')).toHaveCount(1);
    await expect(form.locator('[name="serviceId"]')).toHaveCount(1);
    await expect(form.locator('[name="date"]')).toHaveCount(1);
    await expect(form.locator('[name="start"]')).toHaveCount(1);
    await expect(form.locator('[name="consent"]')).toHaveCount(1);
  });

  test('una ruta inexistente responde HTTP 404 y ofrece volver al inicio', async ({ page }) => {
    const response = await page.goto('/ruta-inexistente-para-verificar-404');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'PÁGINA NO ENCONTRADA' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'VOLVER AL INICIO' })).toHaveAttribute('href', '/');
  });
});
