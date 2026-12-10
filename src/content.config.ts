/**
 * src/content.config.ts
 *
 * Definicion de colecciones de contenido Astro para el sitio de la Doctora.
 * Cada entrada modela un campo de contenido estructurado con id, value, status y source.
 *
 * IMPORTANTE: blocksProduction NO forma parte de este esquema.
 * El bloqueo de produccion se deriva de BLOCKING_PLACEHOLDER_IDS en src/lib/placeholders.ts,
 * que es codigo versionado no editable a mano (cierra H1 / T-01-04).
 */
import { defineCollection, z } from 'astro:content';

const contentStatus = z.enum(['pendiente', 'verificar', 'rechazado', 'aprobado']);

const contentFieldSchema = z.object({
  id: z.string().min(1),
  value: z.string().nullable(),
  status: contentStatus,
  source: z.string().min(1),
});

const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
});

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const landingSchema = z.object({
  source: z.string().min(1),
  hero: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).min(1),
    photo: imageSchema,
    primaryCta: linkSchema,
    secondaryCta: linkSchema,
  }),
  explore: z.object({
    title: z.string().min(1),
    items: z.array(z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      href: z.string().min(1),
      image: z.string().min(1),
    })).length(4),
  }),
  accompaniment: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).min(1),
    items: z.array(z.object({
      number: z.string().min(1),
      title: z.string().min(1),
      body: z.string().min(1),
    })).min(1),
  }),
  integral: z.object({
    title: z.string().min(1),
    image: imageSchema,
    paragraphs: z.array(z.string().min(1)).min(1),
    emphasis: z.string().min(1),
  }),
  profile: z.object({
    eyebrow: z.string(),
    image: imageSchema,
    name: z.string().min(1),
    lead: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).min(1),
    quote: z.string().min(1),
    stats: z.string().min(1),
    ctaText: z.string().min(1),
    cta: linkSchema,
  }),
  services: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    items: z.array(z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      detail: z.string().min(1),
    })).min(1),
  }),
  testimonials: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    items: z.array(z.object({
      quote: z.string().min(1),
    })).min(1),
  }),
  faq: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    intro: z.string().min(1),
    items: z.array(z.object({
      question: z.string().min(1),
      answer: z.string().min(1),
    })).min(1),
    outro: z.array(z.string().min(1)).min(1),
  }),
  office: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    address: z.array(z.string().min(1)).min(1),
    facilities: z.string().min(1),
    introTitle: z.string().min(1),
    intro: z.string().min(1),
    hours: z.array(z.object({
      day: z.string().min(1),
      time: z.string().min(1),
    })).min(1),
    map: imageSchema,
    mapLink: linkSchema,
    whatsapp: linkSchema,
  }),
  appointment: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    notice: z.string().min(1),
    image: imageSchema,
    cta: linkSchema,
    form: z.object({
      title: z.string().min(1),
      intro: z.string().min(1),
      nameLabel: z.string().min(1),
      namePlaceholder: z.string().min(1),
      childNameLabel: z.string().min(1),
      childNamePlaceholder: z.string().min(1),
      serviceLabel: z.string().min(1),
      dateLabel: z.string().min(1),
      startLabel: z.string().min(1),
      submitLabel: z.string().min(1),
      notice: z.string().min(1),
    }),
  }),
});

export const collections = {
  profile: defineCollection({
    type: 'data',
    schema: z.array(contentFieldSchema),
  }),
  services: defineCollection({
    type: 'data',
    schema: z.array(contentFieldSchema),
  }),
  contact: defineCollection({
    type: 'data',
    schema: z.array(contentFieldSchema),
  }),
  locations: defineCollection({
    type: 'data',
    schema: z.array(contentFieldSchema),
  }),
  hours: defineCollection({
    type: 'data',
    schema: z.array(contentFieldSchema),
  }),
  landing: defineCollection({
    type: 'data',
    schema: landingSchema,
  }),
};
