import { describe, expect, it } from 'vitest';
const { getSafeWhatsAppUrl } = await import('../../public/scripts/whatsapp.mjs');

describe('getSafeWhatsAppUrl', () => {
  it('acepta solo un enlace wa.me HTTPS sin query ni fragmento', () => {
    const result = getSafeWhatsAppUrl('https://wa.me/573243363349');

    expect(result?.href).toBe('https://wa.me/573243363349');
  });

  it('rechaza URLs que podrían exfiltrar datos o cambiar el destino', () => {
    expect(getSafeWhatsAppUrl('https://wa.me/573243363349?text=nombre')).toBeNull();
    expect(getSafeWhatsAppUrl('https://wa.me.evil.example/573243363349')).toBeNull();
    expect(getSafeWhatsAppUrl('http://wa.me/573243363349')).toBeNull();
    expect(getSafeWhatsAppUrl('javascript:alert(1)')).toBeNull();
  });
});
