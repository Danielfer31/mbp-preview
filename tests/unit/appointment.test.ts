import { describe, expect, it } from 'vitest';

const {
  buildReservationPayload,
  validateAppointmentData,
} = await import('../../public/scripts/appointment.mjs');

const validData = {
  name: "Ana María O'Neil",
  childName: 'Sofía O\'Neil',
  serviceId: 1,
  start: '2030-01-02T14:00:00.000Z',
  consent: true,
};

describe('appointment form security contract', () => {
  it('builds the minimum administrative reservation payload for valid data', () => {
    const result = buildReservationPayload(validData);

    expect(result).toEqual({
      servicioId: 1,
      inicio: '2030-01-02T14:00:00.000Z',
      acudienteNombre: "Ana María O'Neil",
      menorNombre: "Sofía O'Neil",
      consentimiento: true,
    });
    expect(JSON.stringify(result)).not.toContain('+57');
    expect(JSON.stringify(result)).not.toContain('síntomas');
  });

  it('rejects the submission without explicit privacy consent', () => {
    const result = validateAppointmentData({ ...validData, consent: false });

    expect(result.ok).toBe(false);
    expect(result.errors.consent).toBeTruthy();
    expect(buildReservationPayload({ ...validData, consent: false })).toBeNull();
  });

  it('rejects malformed or oversized personal fields', () => {
    expect(validateAppointmentData({ ...validData, name: 'A\n<script>' }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, name: 'A'.repeat(81) }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, childName: 'S'.repeat(81) }).ok).toBe(false);
  });

  it('rejects a missing service or slot instead of inventing appointment data', () => {
    expect(validateAppointmentData({ ...validData, serviceId: '' }).ok).toBe(false);
    expect(validateAppointmentData({ ...validData, start: '' }).ok).toBe(false);
  });

  it('does not send fields outside the approved reservation contract', () => {
    const result = buildReservationPayload({ ...validData, contact: '+57 300 123 4567', motivo: 'tos' });

    expect(result).not.toHaveProperty('contact');
    expect(result).not.toHaveProperty('motivo');
  });
});
