import { test, expect, type Page } from '@playwright/test';

async function hideSplash(page: Page) {
  const splash = page.locator('#splash');
  if (await splash.count()) {
    await splash.evaluate((element) => {
      (element as HTMLElement).style.display = 'none';
    });
  }
}

test.describe('Sitio multipágina — inicio', () => {
  test('el inicio muestra solo lo esencial y una foto fija de la Doctora', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#hero')).toContainText('Desde antes de nacer');
    await expect(page.locator('#hero a[href="/consultorio#agendar"]')).toBeVisible();
    await expect(page.locator('#hero a[href="/la-doctora"]')).toBeVisible();

    const heroImages = page.locator('#hero .hero-band__media img');
    await expect(heroImages).toHaveCount(1);
    await expect(heroImages).toHaveAttribute('src', '/assets/doctora/doctora-07.webp');
    await expect(page.locator('[data-hero-carousel]')).toHaveCount(0);

    // Lo demás vive en sus propias páginas
    for (const id of ['#enfoque', '#servicios', '#integral', '#dra', '#faq', '#consultorio', '#agendar']) {
      await expect(page.locator(id)).toHaveCount(0);
    }
    await expect(page.locator('#appointment-form')).toHaveCount(0);
  });

  test('el inicio ofrece cuatro accesos a las páginas del sitio', async ({ page }) => {
    await page.goto('/');

    const cards = page.locator('#explorar .explore-card a');
    await expect(cards).toHaveCount(4);
    await expect(cards.nth(0)).toHaveAttribute('href', '/la-doctora');
    await expect(cards.nth(1)).toHaveAttribute('href', '/acompanamiento');
    await expect(cards.nth(2)).toHaveAttribute('href', '/preguntas');
    await expect(cards.nth(3)).toHaveAttribute('href', '/consultorio');

    await expect(page.locator('#familias .testimonial-card')).toHaveCount(1);
  });
});

test.describe('Sitio multipágina — La Doctora', () => {
  test('presenta a la Doctora, una mirada integral y los comentarios aprobados', async ({ page }) => {
    await page.goto('/la-doctora');

    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('#dra')).toContainText('Soy la Dra. María Bernarda Pacheco.');
    await expect(page.locator('#dra')).toContainText('Más de 30 años acompañando a niños y familias.');
    await expect(page.locator('#dra img')).toHaveAttribute('src', '/assets/doctora/doctora-06.webp');
    await expect(page.locator('#integral')).toContainText('UNA MIRADA INTEGRAL');
    await expect(page.locator('#integral img')).toHaveAttribute('src', '/assets/doctora/doctora-09.webp');
    await expect(page.locator('#familias')).toContainText('Lo que dicen las familias');
    await expect(page.locator('#familias')).not.toContainText('Comentario anónimo');
    await expect(page.locator('#familias')).toContainText('diagnóstico oportunamente');
    await expect(page.locator('#familias .testimonial-card')).toHaveCount(3);
    await expect(page.locator('#familias .testimonial-card p').first()).toHaveCSS('font-size', '21.6px');
  });

  test('mantiene bandas visuales diferenciadas', async ({ page }) => {
    await page.goto('/la-doctora');

    const bands = page.locator('[data-band]');
    await expect(bands).toHaveCount(3);
    const backgrounds = await bands.evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backgroundColor),
    );
    expect(new Set(backgrounds).size).toBeGreaterThanOrEqual(2);
  });
});

test.describe('Sitio multipágina — Acompañamiento', () => {
  test('reúne las etapas y los servicios vigentes', async ({ page }) => {
    await page.goto('/acompanamiento');

    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('#enfoque')).toContainText('Estoy contigo en cada etapa');
    await expect(page.locator('#enfoque')).toContainText('Antes de que nazca');
    await expect(page.locator('#servicios')).toContainText('CRIANZA Y DESARROLLO');
    await expect(page.locator('#servicios')).not.toContainText('Nutrición pediátrica');
    await expect(page.locator('#servicios .service-card')).toHaveCount(8);
  });
});

test.describe('Sitio multipágina — Preguntas frecuentes', () => {
  test('informa las modalidades de atención sin priorizar una cobertura', async ({ page }) => {
    await page.goto('/preguntas');

    await expect(page.locator('#faq')).toContainText('Preguntas frecuentes');
    const coverageAnswer = page.locator('#faq details').filter({ hasText: '¿Atienden por medicina prepagada o póliza de salud?' }).locator('p');
    await expect(coverageAnswer).toContainText('pacientes particulares');
    await expect(coverageAnswer).toContainText('pólizas de salud');
    await expect(coverageAnswer).toContainText('medicina prepagada');
    await expect(coverageAnswer).not.toContainText('prioridad');
  });

  test('usa el vocabulario aprobado para documentos y urgencias', async ({ page }) => {
    await page.goto('/preguntas');

    const firstVisitAnswer = page.locator('#faq details').filter({ hasText: '¿Qué debo llevar a la primera consulta?' }).locator('p');
    const emergencyAnswer = page.locator('#faq details').filter({ hasText: '¿Qué hago si mi hijo tiene una urgencia?' }).locator('p');

    await expect(firstVisitAnswer).toContainText('carnet de vacunas');
    await expect(firstVisitAnswer).not.toContainText('libreta');
    await expect(emergencyAnswer).toContainText('servicio de urgencias más cercano');
    await expect(emergencyAnswer).not.toContainText('guardia');
  });

  test('termina con un acceso para agendar', async ({ page }) => {
    await page.goto('/preguntas');
    await expect(page.locator('#faq a[href="/consultorio#agendar"]')).toBeVisible();
  });
});

test.describe('Sitio multipágina — Consultorio y cita', () => {
  test('muestra dirección, horarios y panel de agenda', async ({ page }) => {
    await page.goto('/consultorio');

    await expect(page.locator('#consultorio')).toContainText('Calle 77B #57-141');
    await expect(page.locator('#consultorio')).toContainText('Centro Empresarial Las Américas 1');
    await expect(page.locator('#consultorio')).toContainText('Vigilancia · Ascensor · Parqueaderos');
    await expect(page.locator('#consultorio')).toContainText('¿Nos conocemos?');
    await expect(page.getByText('Calle 77B #57-141', { exact: true })).toHaveCount(1);
    await expect(page.locator('#agendar')).toContainText('Agenda tu cita');
    await expect(page.locator('#agendar')).not.toContainText('guardia');
  });

  test('ofrece captura administrativa mínima con consentimiento explícito', async ({ page }) => {
    await page.goto('/consultorio');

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
    await page.goto('/consultorio');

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

  test('organiza la agenda en panel visual y formulario separado', async ({ page }) => {
    await page.goto('/consultorio');

    await expect(page.locator('#agendar .appointment-panel__image img'))
      .toHaveAttribute('src', '/assets/contact-us.webp');
    const appointmentChildren = await page.locator('#agendar > *').evaluateAll((elements) =>
      elements.map((element) => element.className),
    );

    expect(appointmentChildren).toEqual([
      'appointment-panel__image',
      'appointment-panel__form-shell',
      'appointment-panel__copy',
    ]);
  });
});

test.describe('Sitio multipágina — navegación', () => {
  const routes = ['/', '/la-doctora', '/acompanamiento', '/preguntas', '/consultorio'];

  for (const route of routes) {
    test(`${route} — el menú enlaza las cinco páginas y la página actual queda marcada`, async ({ page }) => {
      await page.goto(route);
      await hideSplash(page);

      const navToggle = page.locator('#nav-toggle');
      if (await navToggle.isVisible()) {
        await navToggle.click();
      }

      const nav = page.locator('header nav');
      for (const href of routes) {
        await expect(nav.locator(`a.nav-link[href="${href}"]`)).toBeVisible();
      }
      await expect(nav.locator(`a.nav-link[href="${route}"]`)).toHaveAttribute('aria-current', 'page');

      const expectedCta = route === '/consultorio' ? '#agendar' : '/consultorio#agendar';
      await expect(nav.locator('a.nav-cta')).toHaveAttribute('href', expectedCta);
    });

    test(`${route} — no genera desbordamiento horizontal en móvil`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);

      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(documentWidth).toBeLessThanOrEqual(390);
    });
  }

  test('desde el inicio se llega al formulario de cita sin recargar y el formulario se inicializa', async ({ page }) => {
    await page.route('**/api/servicios', (route) => route.fulfill({
      json: { servicios: [{ id: 1, nombre: 'Consulta pediátrica', duracionMin: 45 }] },
    }));
    await page.goto('/');
    await hideSplash(page);

    await page.locator('#hero a[href="/consultorio#agendar"]').click();
    await expect(page).toHaveURL(/\/consultorio#agendar$/);

    const serviceSelect = page.locator('#appointment-form select[name="serviceId"]');
    await expect(serviceSelect).toBeEnabled();
    await expect(serviceSelect).toContainText('Consulta pediátrica');
  });
});
