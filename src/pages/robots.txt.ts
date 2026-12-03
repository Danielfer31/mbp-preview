/**
 * robots.txt.ts — Endpoint estático para robots.txt
 *
 * Las vistas previas bloquean el rastreo. La compilación pública permite
 * que los buscadores lean las directivas de indexación de cada página.
 *
 * RESTRICCIONES de este archivo:
 * - NO contiene datos de contacto (teléfono, email, dirección)
 * - NO contiene afirmaciones médicas ni credenciales
 * - NO referencia dominio ficticio
 *
 * El dominio público se configura en astro.config.ts.
 */

import type { APIRoute } from 'astro';
import { isPublicSiteBuild } from '../lib/site-indexing';

export const GET: APIRoute = ({ site, url }) => {
  const sitemapUrl = new URL('/sitemap.xml', site ?? url).href;

  const content = [
    '# robots.txt — Sitio de Dra. María Bernarda Pacheco',
    '',
    'User-agent: *',
    isPublicSiteBuild ? 'Allow: /' : 'Disallow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
