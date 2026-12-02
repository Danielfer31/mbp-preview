# ADR-009 - Analitica Del MVP

- Fecha: 2026-06-13
- Estado: aprobado tecnicamente; pendiente revision de privacidad
- Decision: lanzar inicialmente sin analitica

## Motivo

Todavia no existen metricas accionables, responsable de privacidad ni necesidad demostrada
de cargar un script adicional. La opcion de menor riesgo es no instalar analitica.

## Opcion Futura

Cloudflare Web Analytics puede evaluarse despues del lanzamiento. Cloudflare la describe
como gratuita y orientada a privacidad, y declara que no rastrea usuarios individuales
entre propiedades de clientes. Su beacon sigue siendo un script externo y requeriria
actualizar el mapa de datos y la politica de seguridad de contenido.

Fuentes:

- https://developers.cloudflare.com/web-analytics/about/
- https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/

## Puerta De Adopcion

Solo habilitar cuando exista una pregunta de negocio concreta, responsable de revision,
configuracion documentada y aprobacion de privacidad.

