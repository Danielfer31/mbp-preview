import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const home = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/content/landing/home.json'), 'utf8'),
) as Record<string, any>;

describe('contenido de Web MaMI', () => {
  it('conserva literalmente el texto del bloque hero', () => {
    expect(home.hero.eyebrow).toBe('Pediatra Integral');
    expect(home.hero.title).toBe('Desde antes de nacer, estoy contigo en cada etapa.');
    expect(home.hero.paragraphs).toEqual([
      'Desde el embarazo, los primeros días de vida y durante todo el crecimiento de tu hijo, estoy aquí para acompañarte.',
      'Cada etapa trae nuevas preguntas: la alimentación, el sueño, el desarrollo, el comportamiento, las emociones… y muchas veces, simplemente, la tranquilidad de saber que todo está bien.',
      'Mi consulta es un espacio para escucharte con calma, conocer a tu hijo y ayudarte a entender qué necesita en cada momento.',
    ]);
    expect(home.hero.secondaryCta.label).toBe('Conocé a la Dra. Maria B.');
  });

  it('incluye las cuatro etapas y los ocho servicios del PDF', () => {
    expect(home.accompaniment.items).toHaveLength(4);
    expect(home.services.items).toHaveLength(8);
    expect(home.services.items.map((item: { title: string }) => item.title)).toEqual([
      '01 — PREVENCIÓN Y CUIDADO',
      '02 — LOS PRIMEROS DÍAS',
      '03 — MIENTRAS CRECE',
      '04 — ALIMENTACIÓN Y NUTRICIÓN',
      '05 — SUEÑO Y DESCANSO',
      '06 — INTESTINO Y MICROBIOTA',
      '07- CRIANZA Y DESARROLLO',
      '08 — ACOMPAÑAMIENTO FAMILIAR',
    ]);
  });

  it('incluye la biografía, consultorio y nueve preguntas frecuentes del PDF', () => {
    expect(home.integral.title).toBe('UNA MIRADA INTEGRAL');
    expect(home.profile.name).toBe('Soy la Dra. María Bernarda Pacheco.');
    expect(home.profile.lead).toBe('Más de 30 años acompañando a niños y familias.');
    expect(home.office.address).toEqual([
      'Centro Empresarial Las Américas 1',
      'Calle 77B #57-141',
      '6.º piso · Oficina 619',
      'Barranquilla',
    ]);
    expect(home.office.facilities).toBe('Vigilancia · Ascensor · Parqueaderos');
    expect(home.faq.items).toHaveLength(9);
    expect(home.faq.items[8].question).toBe('¿Cómo puedo agendar una cita?');
  });
});
