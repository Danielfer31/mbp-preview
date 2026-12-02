import path from 'node:path';

export const manuals = {
  sitio: {
    content: '../docs/manual-ejecutivo/content/manual-data.mjs',
    screenshotDir: path.join('docs', 'manual-ejecutivo', 'assets', 'screenshots'),
    output: 'manual-ejecutivo-sitio.pdf',
    cover: 'inicio-desktop.png',
    metaVersion: 'Preview en revision',
    sensitiveIds: ['inicio', 'servicios', 'detalle-servicio', 'perfil', 'contacto', 'avisos'],
    allowedStatuses: ['Preview en revision', 'Pendiente de aprobacion'],
    globalMarker: 'Pendiente de aprobacion',
  },
  whatsapp: {
    content: '../docs/manual-ejecutivo/content/manual-whatsapp-data.mjs',
    screenshotDir: path.join('docs', 'manual-ejecutivo', 'assets', 'whatsapp'),
    output: 'manual-whatsapp-hibrido.pdf',
    cover: '01-sitio-landing.jpg',
    metaVersion: 'Pendiente de activacion en Meta',
    sensitiveIds: [
      'sitio-web',
      'formulario',
      'puente-whatsapp',
      'bot-servicio',
      'bot-horario',
      'bot-confirma',
      'aviso-secretaria',
    ],
    allowedStatuses: ['Pendiente de activacion en Meta'],
    globalMarker: 'Pendiente de activacion en Meta',
  },
};
