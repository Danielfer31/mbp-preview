import type { Env } from "../types";

// Cliente de Resend (https://resend.com) para notificar por correo cuando se confirma una
// reserva. Se eligio por ser gratuito (sin tarjeta) y porque, sin verificar un dominio propio,
// el plan gratuito solo permite enviar al correo con el que se creo la cuenta — que es
// exactamente pachecomartelomaria@gmail.com, el unico destino que necesitamos hoy.

const RESEND_API = "https://api.resend.com/emails";

// Remitente de pruebas de Resend: no requiere verificar un dominio propio. Si en el futuro se
// verifica mariabernardapaecheco.com en Resend, cambiar esto por un remitente de ese dominio.
const FROM_ADDRESS = "Maria Bernarda Pacheco Martelo <onboarding@resend.dev>";

export interface BookingConfirmationInput {
  to: string;
  servicioNombre: string;
  referencia: string;
  acudienteNombre: string;
  menorNombre: string;
  inicioISO: string;
  finISO: string;
  timeZone: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRango(inicioISO: string, finISO: string, timeZone: string): string {
  const inicio = new Intl.DateTimeFormat("es-CO", {
    timeZone,
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(inicioISO));
  const fin = new Intl.DateTimeFormat("es-CO", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(finISO));
  return `${inicio} - ${fin}`;
}

export async function sendBookingConfirmation(
  env: Env,
  input: BookingConfirmationInput
): Promise<void> {
  const rango = formatRango(input.inicioISO, input.finISO, input.timeZone);
  const html = `
    <p>Se confirmo una nueva cita.</p>
    <ul>
      <li><strong>Servicio:</strong> ${escapeHtml(input.servicioNombre)}</li>
      <li><strong>Acudiente:</strong> ${escapeHtml(input.acudienteNombre)}</li>
      <li><strong>Menor:</strong> ${escapeHtml(input.menorNombre)}</li>
      <li><strong>Horario:</strong> ${escapeHtml(rango)}</li>
      <li><strong>Referencia:</strong> ${escapeHtml(input.referencia)}</li>
    </ul>
  `.trim();

  const res = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to: input.to,
      subject: `Nueva cita: ${input.servicioNombre} (${input.referencia})`,
      html,
    }),
  });
  if (!res.ok) {
    throw new Error(`sendBookingConfirmation fallo: ${res.status} ${await res.text()}`);
  }
}
