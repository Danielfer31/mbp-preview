import { getSafeWhatsAppUrl } from './whatsapp.mjs';

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,79}$/u;
const CONTACT_PATTERN = /^\+?[0-9\s().-]{7,25}$/;

export const APPOINTMENT_OPTIONS = Object.freeze({
  coverage: Object.freeze({
    particular: 'Paciente particular',
    prepaid: 'Medicina prepagada',
    policy: 'Póliza de salud',
  }),
  schedule: Object.freeze({
    morning: 'En la mañana',
    afternoon: 'En la tarde',
  }),
});

function normalizeSingleLine(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function validateAppointmentData(input = {}) {
  const data = {
    name: normalizeSingleLine(input?.name),
    contact: normalizeSingleLine(input?.contact),
    coverage: normalizeSingleLine(input?.coverage),
    schedule: normalizeSingleLine(input?.schedule),
    consent: input?.consent === true || input?.consent === 'true' || input?.consent === 'yes' || input?.consent === 'on',
  };
  const errors = {};

  if (!NAME_PATTERN.test(data.name)) errors.name = 'Ingresa un nombre válido.';
  if (!CONTACT_PATTERN.test(data.contact)) errors.contact = 'Ingresa un teléfono válido.';
  if (!Object.hasOwn(APPOINTMENT_OPTIONS.coverage, data.coverage)) errors.coverage = 'Selecciona una modalidad válida.';
  if (!Object.hasOwn(APPOINTMENT_OPTIONS.schedule, data.schedule)) errors.schedule = 'Selecciona un horario válido.';
  if (!data.consent) errors.consent = 'Acepta la política de privacidad para continuar.';

  return {
    ok: Object.keys(errors).length === 0,
    data,
    errors,
  };
}

export function buildAppointmentWhatsAppUrl(baseHref, input) {
  const baseUrl = getSafeWhatsAppUrl(baseHref);
  const validation = validateAppointmentData(input);
  if (!baseUrl || !validation.ok) return null;

  const { name, contact, coverage, schedule } = validation.data;
  const message = [
    'Hola, quisiera agendar una cita.',
    `Nombre: ${name}`,
    `Contacto: ${contact}`,
    `Modalidad: ${APPOINTMENT_OPTIONS.coverage[coverage]}`,
    `Horario preferido: ${APPOINTMENT_OPTIONS.schedule[schedule]}`,
  ].join('\n');

  const whatsappUrl = new URL(baseUrl.href);
  whatsappUrl.searchParams.set('text', message);
  return whatsappUrl;
}

function initAppointmentForm() {
  const form = document.querySelector('#appointment-form');
  const status = document.querySelector('#appointment-form-status');

  if (!(form instanceof HTMLFormElement) || !(status instanceof HTMLElement) || form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const whatsappUrl = buildAppointmentWhatsAppUrl(form.dataset.whatsappHref ?? '', {
      name: formData.get('name'),
      contact: formData.get('contact'),
      coverage: formData.get('coverage'),
      schedule: formData.get('schedule'),
      consent: formData.get('consent'),
    });

    if (!whatsappUrl) {
      status.textContent = 'Revisa los datos y acepta la política de privacidad para continuar.';
      status.hidden = false;
      return;
    }

    try {
      // With noopener, browsers may return null even when the popup opened successfully.
      window.open(whatsappUrl.href, '_blank', 'noopener,noreferrer');
      status.textContent = 'Abrimos WhatsApp. No envíes síntomas, diagnósticos ni documentos médicos.';
    } catch {
      status.textContent = 'No se pudo abrir WhatsApp. Permite ventanas emergentes e inténtalo de nuevo.';
    }
    status.hidden = false;
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', initAppointmentForm);
}
