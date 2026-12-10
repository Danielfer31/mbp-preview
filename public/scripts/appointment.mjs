const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,79}$/u;
const HANDOFF_ORIGIN = 'https://wa.me';

function normalizeSingleLine(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function validateAppointmentData(input = {}) {
  const data = {
    name: normalizeSingleLine(input?.name),
    childName: normalizeSingleLine(input?.childName),
    serviceId: Number(input?.serviceId),
    start: normalizeSingleLine(input?.start),
    consent: input?.consent === true || input?.consent === 'true' || input?.consent === 'yes' || input?.consent === 'on',
  };
  const errors = {};

  if (!NAME_PATTERN.test(data.name)) errors.name = 'Ingresa un nombre válido.';
  if (!NAME_PATTERN.test(data.childName)) errors.childName = 'Ingresa el nombre del niño o la niña.';
  if (!Number.isInteger(data.serviceId) || data.serviceId <= 0) errors.serviceId = 'Selecciona un servicio.';
  if (!data.start || !Number.isFinite(Date.parse(data.start))) errors.start = 'Selecciona un horario disponible.';
  if (!data.consent) errors.consent = 'Acepta la política de privacidad para continuar.';

  return {
    ok: Object.keys(errors).length === 0,
    data,
    errors,
  };
}

export function buildReservationPayload(input) {
  const validation = validateAppointmentData(input);
  if (!validation.ok) return null;

  const { name, childName, serviceId, start } = validation.data;
  return {
    servicioId: serviceId,
    inicio: start,
    acudienteNombre: name,
    menorNombre: childName,
    consentimiento: true,
  };
}

function joinApiUrl(base, path) {
  const normalizedBase = String(base || '/api').replace(/\/$/, '');
  return `${normalizedBase}${path}`;
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers ?? {}),
    },
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const error = new Error(body?.error || 'REQUEST_FAILED');
    error.code = body?.error || 'REQUEST_FAILED';
    throw error;
  }
  return body;
}

function createOption(value, label) {
  const option = document.createElement('option');
  option.value = String(value);
  option.textContent = String(label);
  return option;
}

function resetSelect(select, placeholder, disabled = false) {
  select.replaceChildren(createOption('', placeholder));
  select.value = '';
  select.disabled = disabled;
}

function formatSlot(iso) {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

function getSafeHandoffUrl(candidate) {
  try {
    const url = new URL(candidate);
    const keys = [...url.searchParams.keys()];
    const text = url.searchParams.get('text');
    if (
      url.origin !== HANDOFF_ORIGIN ||
      url.protocol !== 'https:' ||
      url.pathname !== '/' ||
      url.hash !== '' ||
      keys.length !== 1 ||
      keys[0] !== 'text' ||
      !text?.startsWith('VINCULAR:')
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

function renderStatus(status, message, handoffUrl = null) {
  status.replaceChildren(document.createTextNode(message));
  if (handoffUrl) {
    const link = document.createElement('a');
    link.className = 'appointment-form__handoff';
    link.href = handoffUrl.href;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = 'Confirmar por WhatsApp';
    status.append(link);
  }
  status.hidden = false;
}

function reservationErrorMessage(error) {
  switch (error?.code) {
    case 'SLOT_UNAVAILABLE':
      return 'Ese horario acaba de ocuparse. Elige otro horario disponible.';
    case 'CALENDAR_UNAVAILABLE':
      return 'No pudimos confirmar el horario en este momento. Inténtalo más tarde o escríbenos por WhatsApp.';
    case 'RATE_LIMITED':
      return 'Espera un momento antes de volver a intentarlo.';
    default:
      return 'No pudimos completar la solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.';
  }
}

function initAppointmentForm() {
  const form = document.querySelector('#appointment-form');
  const status = document.querySelector('#appointment-form-status');

  if (!(form instanceof HTMLFormElement) || !(status instanceof HTMLElement) || form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  const apiBase = form.dataset.apiUrl || '/api';
  const serviceSelect = form.elements.namedItem('serviceId');
  const dateInput = form.elements.namedItem('date');
  const startSelect = form.elements.namedItem('start');
  const submitButton = form.querySelector('button[type="submit"]');
  if (!(serviceSelect instanceof HTMLSelectElement) || !(dateInput instanceof HTMLInputElement) || !(startSelect instanceof HTMLSelectElement)) return;

  let availabilityRequest = 0;

  const loadAvailability = async () => {
    const serviceId = serviceSelect.value;
    const date = dateInput.value;
    resetSelect(startSelect, 'Selecciona un horario', true);
    if (!serviceId || !date) return;

    const requestId = ++availabilityRequest;
    try {
      const query = new URLSearchParams({ servicioId: serviceId, desde: date, hasta: date });
      const body = await fetchJson(joinApiUrl(apiBase, `/disponibilidad?${query}`));
      if (requestId !== availabilityRequest) return;
      const slots = Array.isArray(body?.slots) ? body.slots : [];
      resetSelect(startSelect, slots.length ? 'Selecciona un horario' : 'No hay horarios disponibles', !slots.length);
      for (const slot of slots) {
        if (typeof slot?.inicio !== 'string' || !Number.isFinite(Date.parse(slot.inicio))) continue;
        startSelect.append(createOption(slot.inicio, formatSlot(slot.inicio)));
      }
      startSelect.disabled = startSelect.options.length <= 1;
    } catch {
      if (requestId === availabilityRequest) resetSelect(startSelect, 'No pudimos cargar los horarios', true);
    }
  };

  const loadServices = async () => {
    resetSelect(serviceSelect, 'Cargando servicios', true);
    try {
      const body = await fetchJson(joinApiUrl(apiBase, '/servicios'));
      const services = Array.isArray(body?.servicios) ? body.servicios : [];
      resetSelect(serviceSelect, services.length ? 'Selecciona un servicio' : 'No hay servicios disponibles', !services.length);
      for (const service of services) {
        if (!Number.isInteger(service?.id) || typeof service?.nombre !== 'string') continue;
        serviceSelect.append(createOption(service.id, service.nombre));
      }
      serviceSelect.disabled = serviceSelect.options.length <= 1;
    } catch {
      resetSelect(serviceSelect, 'No pudimos cargar los servicios', true);
      renderStatus(status, 'La agenda no está disponible en este momento. Escríbenos por WhatsApp para coordinar.');
    }
  };

  serviceSelect.addEventListener('change', () => void loadAvailability());
  dateInput.addEventListener('change', () => void loadAvailability());

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = buildReservationPayload({
      name: formData.get('name'),
      childName: formData.get('childName'),
      serviceId: formData.get('serviceId'),
      start: formData.get('start'),
      consent: formData.get('consent'),
    });

    if (!payload) {
      renderStatus(status, 'Revisa los datos y acepta la política de privacidad para continuar.');
      return;
    }

    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;
    try {
      const body = await fetchJson(joinApiUrl(apiBase, '/reservas'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const reserva = body?.reserva;
      if (reserva?.estado !== 'CONFIRMADA' || typeof reserva?.referencia !== 'string') {
        renderStatus(status, 'La solicitud quedó pendiente de revisión. Escríbenos por WhatsApp para coordinar.');
        return;
      }
      const handoffUrl = getSafeHandoffUrl(body?.whatsappHandoffUrl);
      renderStatus(status, `Cita confirmada. Referencia: ${reserva.referencia}.`, handoffUrl);
    } catch (error) {
      renderStatus(status, reservationErrorMessage(error));
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });

  void loadServices();
}

if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', initAppointmentForm);
  document.addEventListener('DOMContentLoaded', initAppointmentForm, { once: true });
}
