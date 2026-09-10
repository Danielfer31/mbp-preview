import { getSafeWhatsAppUrl } from './whatsapp.mjs';

function initAppointmentForm() {
  const form = document.querySelector('#appointment-form');
  const status = document.querySelector('#appointment-form-status');

  if (!form || !status || form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const whatsappUrl = getSafeWhatsAppUrl(form.dataset.whatsappHref ?? '');
    if (!whatsappUrl) {
      status.textContent = 'El canal de contacto no está disponible en este momento.';
      status.hidden = false;
      return;
    }

    window.open(whatsappUrl.href, '_blank', 'noopener,noreferrer');
    status.textContent = 'Abrimos WhatsApp. Escribe allí únicamente los datos administrativos necesarios.';
    status.hidden = false;
  });
}

document.addEventListener('astro:page-load', initAppointmentForm);
