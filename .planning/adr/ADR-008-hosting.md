# ADR-008 - Hosting Del MVP

- Fecha: 2026-06-13
- Estado: recomendado; adopcion pendiente de aprobacion humana y cuenta
- Decision: preferir Cloudflare Pages Free para el MVP estatico

## Motivo

Cloudflare Pages soporta sitios estaticos, dominio personalizado, TLS y despliegues desde
Git sin requerir servidor. El sitio se mantendra portable y no utilizara Pages Functions.

## Limites Relevantes Verificados

- Plan Free: hasta 500 despliegues mensuales.
- Limite de 20.000 archivos por despliegue mediante Wrangler.
- Tamano maximo de archivo: 25 MiB.
- Los subdominios personalizados pueden apuntarse mediante CNAME.
- Un dominio raiz debe estar configurado como zona de Cloudflare.

Fuentes:

- https://developers.cloudflare.com/pages/
- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://developers.cloudflare.com/pages/configuration/custom-domains/

## Alternativa Y Salida

GitHub Pages o cualquier hosting que sirva archivos estaticos puede publicar la carpeta
`dist/`. La salida consiste en descargar el repositorio, ejecutar la construccion y
publicar `dist/` en el proveedor alternativo.

## Controles

- No activar funciones, almacenamiento ni servicios pagos.
- Dominio y cuenta deben quedar bajo control humano designado.
- Conservar el repositorio como fuente reconstruible y ensayar rollback antes de produccion.

