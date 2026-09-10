import { describe, expect, it } from 'vitest';

const {
  buildAppointmentWhatsAppUrl,
  validateAppointmentData,
} = await import('../../public/scripts/appointment.mjs');

const validData = {
  name: "Ana María O'Neil",
  contact: '+57 300 123 4567',
  coverage: 'particular',
  schedule: 'morning',
  consent: true,
};

describe('appointment form security contract', () => {
  it('builds an encoded administrative WhatsApp message for valid data', () => {
    const result = buildAppointmentWhatsAppUrl('https://wa.me/573243363349', validData);

    expect(result?.origin).toBe('https://wa.me');
    expect(result?.pathname).toBe('/573243363349');
    expect(result?.searchParams.get('text')).toContain("Nombre: Ana María O'Neil");
    expect(result?.searchParams.get('text')).toContain('Contacto: +57 300 123 4567');
    expect(result?.searchParams.get('text')).toContain('Modalidad: Paciente particular');
    expect(result?.searchParams.get('text')).toContain('Horario preferido: En la mañana');
    expect(result?.href).not.toContain('<script>');
  });

  it('rejects the submission without explicit privacy consent', () => {
    const result = validateAppointmentData({ ...validData, consent: false });

    expect(result.ok).toBe(false);
    expect(result.errors.consent).toBeTruthy();
    expect(buildAppointmentWhatsAppUrl('https://wa.me/573243363349', { ...validData, consent: false })).toBeNull();
  });

  it('rejects malformed or oversized personal fields', () => {
    expect(validateAppointmentData({ ...validData, name: 'A\n<script>' }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, contact: 'not-a-phone' }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, name: 'A'.repeat(81) }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, contact: '3'.repeat(26) }).ok).toBe(false);
  });

  it('rejects values outside the fixed administrative option lists', () => {
    expect(validateAppointmentData({ ...validData, coverage: 'javascript:alert(1)' }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, schedule: 'urgent medical advice' }).ok).toBe(false);
  });

  it('rejects a WhatsApp base URL that is not the fixed HTTPS destination', () => {
    expect(buildAppointmentWhatsAppUrl('https://wa.me.evil.example/573243363349', validData)).toBeNull();
    expect(buildAppointmentWhatsAppUrl('https://wa.me/573243363349?text=old', validData)).toBeNull();
  });
});
