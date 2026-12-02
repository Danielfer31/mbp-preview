import { test, expect } from '@playwright/test';

test.describe('Landing final — diseño del PDF con contenido vigente', () => {
  test('organiza la landing en las secciones públicas de la versión vigente', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#hero')).toContainText('Desde antes de nacer');
    await expect(page.locator('#enfoque')).toContainText('Estoy contigo en cada etapa');
    await expect(page.locator('#enfoque')).toContainText('Antes de que nazca');
    await expect(page.locator('#servicios')).toContainText('CRIANZA Y DESARROLLO');
    await expect(page.locator('#servicios')).not.toContainText('Nutrición pediátrica');
    await expect(page.locator('#integral')).toContainText('UNA MIRADA INTEGRAL');
    await expect(page.locator('#dra')).toContainText('Soy la Dra. María Bernarda Pacheco.');
    await expect(page.locator('#dra')).toContainText('Más de 30 años acompañando a niños y familias.');
    await expect(page.locator('#familias')).toContainText('Lo que dicen las familias');
    await expect(page.locator('#faq')).toContainText('Preguntas frecuentes');
    await expect(page.locator('#consultorio')).toContainText('Calle 77B #57-141');
    await expect(page.locator('#consultorio')).toContainText('Centro Empresarial Las Américas 1');
    await expect(page.locator('#consultorio')).toContainText('Vigilancia · Ascensor · Parqueaderos');
    await expect(page.locator('#consultorio')).toContainText('¿Nos conocemos?');
    await expect(page.getByText('Calle 77B #57-141', { exact: true })).toHaveCount(1);
    await expect(page.locator('#agendar')).toContainText('Agenda tu cita');
  });

  test('ofrece captura administrativa mínima con consentimiento explícito', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('a[href*="wa.me"]').first()).toBeVisible();
    const form = page.locator('#appointment-form');
    await expect(form).toHaveCount(1);
    await expect(form.locator('input[name="name"]')).toHaveAttribute('maxlength', '80');
    await expect(form.locator('input[name="childName"]')).toHaveAttribute('maxlength', '80');
    await expect(form.locator('select[name="serviceId"]')).toBeVisible();
    await expect(form.locator('input[name="date"]')).toBeVisible();
    await expect(form.locator('select[name="start"]')).toBeVisible();
    await expect(form.locator('input[name="consent"]')).toBeVisible();
    await expect(form.locator('textarea')).toHaveCount(0);
    await expect(form).toContainText('WhatsApp');
  });

  test('envía una reserva mínima y muestra la referencia confirmada', async ({ page }) => {
    let reservationBody: Record<string, unknown> | undefined;
    await page.route('**/api/servicios', (route) => route.fulfill({
      json: { servicios: [{ id: 1, nombre: 'Consulta pediátrica', duracionMin: 45 }] },
    }));
    await page.route('**/api/disponibilidad**', (route) => route.fulfill({
      json: {
        slots: [{
          profesionalId: 1,
          servicioId: 1,
          inicio: '2030-01-02T14:00:00.000Z',
          fin: '2030-01-02T14:45:00.000Z',
        }],
      },
    }));
    await page.route('**/api/reservas', async (route) => {
      reservationBody = JSON.parse(route.request().postData() ?? '{}') as Record<string, unknown>;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          reserva: {
            referencia: 'AB12CD34',
            inicio: '2030-01-02T14:00:00.000Z',
            fin: '2030-01-02T14:45:00.000Z',
            estado: 'CONFIRMADA',
          },
          whatsappHandoffUrl: 'https://wa.me/?text=VINCULAR%3Atest-token',
        }),
      });
    });
    await page.goto('/');
    await page.locator('#splash').evaluate((element) => {
      (element as HTMLElement).style.display = 'none';
    });

    const form = page.locator('#appointment-form');
    await form.locator('input[name="name"]').fill("Ana María O'Neil");
    await form.locator('input[name="childName"]').fill("Sofía O'Neil");
    await form.locator('select[name="serviceId"]').selectOption('1');
    await form.locator('input[name="date"]').fill('2030-01-02');
    await form.locator('select[name="start"]').selectOption({ index: 1 });
    await form.locator('input[name="consent"]').check();

    await form.locator('button[type="submit"]').click();
    await expect(page.locator('#appointment-form-status')).toContainText(/confirmada/i);
    await expect(page.locator('#appointment-form-status')).toContainText('AB12CD34');
    expect(reservationBody).toEqual({
      servicioId: 1,
      inicio: '2030-01-02T14:00:00.000Z',
      acudienteNombre: "Ana María O'Neil",
      menorNombre: "Sofía O'Neil",
      consentimiento: true,
    });
  });

  test('informa las modalidades de atención sin priorizar una cobertura', async ({ page }) => {
    await page.goto('/');

    const coverageAnswer = page.locator('#faq details').filter({ hasText: '¿Atienden por medicina prepagada o póliza de salud?' }).locator('p');
    await expect(coverageAnswer).toContainText('pacientes particulares');
    await expect(coverageAnswer).toContainText('pólizas de salud');
    await expect(coverageAnswer).toContainText('medicina prepagada');
    await expect(coverageAnswer).not.toContainText('prioridad');
  });

  test('usa el vocabulario aprobado para documentos y urgencias', async ({ page }) => {
    await page.goto('/');

    const firstVisitAnswer = page.locator('#faq details').filter({ hasText: '¿Qué debo llevar a la primera consulta?' }).locator('p');
    const emergencyAnswer = page.locator('#faq details').filter({ hasText: '¿Qué hago si mi hijo tiene una urgencia?' }).locator('p');

    await expect(firstVisitAnswer).toContainText('carnet de vacunas');
    await expect(firstVisitAnswer).not.toContainText('libreta');
    await expect(emergencyAnswer).toContainText('servicio de urgencias más cercano');
    await expect(emergencyAnswer).not.toContainText('guardia');
    await expect(page.locator('#agendar')).not.toContainText('guardia');
  });

  test('mantiene bandas visuales diferenciadas en la landing', async ({ page }) => {
    await page.goto('/');

    const bands = page.locator('[data-band]');
    await expect(bands).toHaveCount(8);

    const backgrounds = await bands.evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backgroundColor),
    );

    expect(new Set(backgrounds).size).toBeGreaterThanOrEqual(4);
  });

  test('muestra comentarios aprobados sin atribución y la imagen final al agendar', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#familias')).not.toContainText('Comentario anónimo');
    await expect(page.locator('#familias')).toContainText('diagnóstico oportunamente');
    await expect(page.locator('#familias .testimonial-card p').first()).toHaveCSS('font-size', '21.6px');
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
