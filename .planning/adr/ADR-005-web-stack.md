# ADR-005 - Generador Web Estatico

- Fecha: 2026-06-13
- Estado: aprobado tecnicamente; pendiente aprobacion humana de salida de Fase 0
- Decision: usar Astro estatico con TypeScript para el sitio publico MVP

## Contexto

El MVP es informativo, no almacena solicitudes y no necesita servidor, dashboard ni
interactividad compleja. Debe priorizar rendimiento, accesibilidad y mantenimiento simple.

## Evidencia Reproducible

Se construyeron prototipos equivalentes en:

- `.planning/spikes/astro-static`
- `.planning/spikes/next-static`

Entorno: Node.js 24.14.0, Astro 6.4.6, Next.js 16.2.9, React 19.2.7.

| Medicion | Astro estatico | Next.js exportado |
|---|---:|---:|
| Construccion medida | 14.864 ms | 13.261 ms |
| Archivos generados | 1 | 25 |
| Tamano total generado | 624 bytes | 671.385 bytes |
| JavaScript cliente del prototipo | 0 bytes | Mas de 600 KB generados |
| Servidor requerido | No | No |

Los tiempos son orientativos y dependen del equipo. La diferencia relevante es el peso y
numero de artefactos enviados o mantenidos.

## Decision

Astro es la opcion mas simple para contenido estatico y permite agregar interactividad
aislada solo cuando exista un requisito. El contenido se mantendra separado de la
presentacion mediante Markdown o colecciones de contenido.

## Alternativa

Next.js con `output: "export"` funciona en alojamiento estatico y sigue siendo una salida
viable si aparece una necesidad real del ecosistema React. No se selecciona para el MVP
porque agrega JavaScript y complejidad sin beneficio demostrado.

## Fuentes Oficiales Verificadas

- Astro usa salida estatica por defecto:
  https://docs.astro.build/en/guides/routing/
- Astro soporta colecciones en construcciones estaticas:
  https://docs.astro.build/en/guides/content-collections/
- Next.js puede exportar HTML, CSS y JavaScript para cualquier servidor estatico:
  https://nextjs.org/docs/app/guides/static-exports

## Consecuencias

- No usar adaptador SSR ni endpoints en el MVP.
- Evitar componentes hidratados salvo evidencia de necesidad.
- Mantener una construccion reproducible y portable a cualquier hosting estatico.

