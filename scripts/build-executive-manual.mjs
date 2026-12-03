import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { manuals } from './manual-registry.mjs';

const manualId = process.argv[2] || 'sitio';
const config = manuals[manualId];
if (!config) {
  throw new Error(`unknown manual: ${manualId}`);
}
const { manual } = await import(config.content);

const repoRoot = process.cwd();
const buildDir = path.join(repoRoot, 'docs', 'manual-ejecutivo', 'build');
const outputFile = path.join(buildDir, `${manualId}.html`);
const cssPath = path
  .relative(buildDir, path.join(repoRoot, 'docs', 'manual-ejecutivo', 'styles', 'manual.css'))
  .replaceAll(path.sep, '/');
const screenshotBase = path
  .relative(buildDir, path.join(repoRoot, config.screenshotDir))
  .replaceAll(path.sep, '/');

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function footer(label, index) {
  return `<footer class="page-footer"><span>${esc(manual.meta.version)}</span><span>${esc(label)} - ${index}</span></footer>`;
}

function noteCards(notes = []) {
  if (!notes.length) {
    return '';
  }

  return `<div class="note-list">${notes
    .map(
      (note) => `
    <article class="note-card">
      <strong><span>${esc(note.n)}</span> - ${esc(note.tag)}</strong>
      <p>${esc(note.text)}</p>
    </article>`,
    )
    .join('')}</div>`;
}

function pageShot(page) {
  const main = `<div class="screenshot-frame"><img src="${screenshotBase}/${esc(page.screenshot)}" alt="Captura de ${esc(page.title)}"></div>`;

  if (!page.mobileScreenshot) {
    return main;
  }

  return `<div class="dual-shot">${main}<div class="mobile-shot"><img src="${screenshotBase}/${esc(page.mobileScreenshot)}" alt="Captura movil de ${esc(page.title)}"></div></div>`;
}

function pageStatus(page) {
  if (!page.status && !page.pendingNote) {
    return '';
  }

  return `
    <div class="status-group">
      ${page.status ? `<div class="status-chip">Estado: ${esc(page.status)}</div>` : ''}
      ${
        page.pendingNote
          ? `<div class="pending-callout"><strong>Nota pendiente</strong><p>${esc(page.pendingNote)}</p></div>`
          : ''
      }
    </div>`;
}

function annotatedPage(page, index) {
  return `
    <section class="manual-page">
      <p class="kicker">${esc(page.id)}</p>
      <div class="section-grid">
        <div class="text-col">
          <h2>${esc(page.title)}</h2>
          <p class="lead">${esc(page.summary)}</p>
          ${pageStatus(page)}
          <div class="summary-box"><p>${esc(page.communicates)}</p></div>
          ${noteCards(page.notes)}
        </div>
        <div class="visual-col">${pageShot(page)}</div>
      </div>
      ${footer(page.id, index)}
    </section>`;
}

function detailPages(page, index) {
  const cards = [
    ['Que muestra', page.shows],
    ['Que debe comunicar', page.communicates],
    ['Por que se diseno asi', page.rationale],
    ['Que cuidar al modificarlo', page.care],
  ];

  return `
    <section class="manual-page">
      <p class="kicker">lectura de segmento</p>
      <h2>${esc(page.title)}</h2>
      <p class="lead">${esc(page.summary)}</p>
      ${pageStatus(page)}
      <div class="info-grid">
        ${cards
          .map(
            ([title, copy]) =>
              `<article class="info-card"><h3>${esc(title)}</h3><p>${esc(copy)}</p></article>`,
          )
          .join('')}
      </div>
      ${footer(`${page.id} detalle`, index)}
    </section>`;
}

function render() {
  let pageNumber = 1;
  const coverShot = `${screenshotBase}/${config.cover}`;
  const pages = [];

  pages.push(`
    <section class="manual-page cover">
      <div>
        <p class="kicker">${esc(manual.meta.audience)}</p>
        <h1>${esc(manual.meta.title)}</h1>
        <p class="lead">${esc(manual.meta.subtitle)}</p>
        <div class="seal-row">
          ${manual.principles.map((principle) => `<span class="seal">${esc(principle.label)}</span>`).join('')}
        </div>
        <p class="status-note">${esc(manual.meta.version)} - ${esc(
    manual.meta.date,
  )}. Contenido y datos sujetos a aprobacion humana antes de produccion.</p>
      </div>
      <div class="cover-shot"><img src="${coverShot}" alt="Vista previa del sitio"></div>
      ${footer('portada', pageNumber++)}
    </section>`);

  pages.push(`
    <section class="manual-page">
      <p class="kicker">resumen ejecutivo</p>
      <h2>Que debe entender el equipo</h2>
      <p class="lead">El sitio debe transmitir confianza profesional, calidez y contacto administrativo responsable. Su funcion no es diagnosticar ni resolver casos clinicos en linea.</p>
      <div class="info-grid">
        ${manual.principles
          .map(
            (principle) =>
              `<article class="info-card"><h3>${esc(principle.label)}</h3><p>${esc(principle.copy)}</p></article>`,
          )
          .join('')}
      </div>
      <div class="journey">
        ${manual.journey
          .map((step) => `<article class="journey-step"><h3>${esc(step.label)}</h3><p>${esc(step.copy)}</p></article>`)
          .join('')}
      </div>
      ${footer('resumen', pageNumber++)}
    </section>`);

  for (const page of manual.pages) {
    pages.push(annotatedPage(page, pageNumber++));
    pages.push(detailPages(page, pageNumber++));
  }

  pages.push(`
    <section class="manual-page">
      <p class="kicker">guia para el equipo</p>
      <h2>Que puede cambiarse y que requiere aprobacion</h2>
      <p class="lead">Esta guia evita que ajustes de diseno o marketing rompan decisiones medicas, legales, de privacidad o tecnicas.</p>
      <div class="team-grid">
        ${manual.teamGuide
          .map(
            (group) => `
          <article class="team-card">
            <h3>${esc(group.label)}</h3>
            <ul>${group.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </article>`,
          )
          .join('')}
      </div>
      ${footer('guia', pageNumber++)}
    </section>`);

  pages.push(`
    <section class="manual-page">
      <p class="kicker">cierre</p>
      <h2>Criterio final de consistencia</h2>
      <p class="lead">Cada cambio futuro debe preservar tres ideas: autoridad profesional verificable, lenguaje claro para familias y contacto humano protegido por limites de privacidad.</p>
      <div class="summary-box"><p>El manual es una herramienta de alineacion para diseno y marketing. No reemplaza la aprobacion medica, legal, de privacidad ni tecnica necesaria antes de produccion.</p></div>
      ${footer('cierre', pageNumber++)}
    </section>`);

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(manual.meta.title)}</title>
  <link rel="stylesheet" href="${cssPath}">
</head>
<body>
${pages.join('\n')}
</body>
</html>`;
}

await mkdir(buildDir, { recursive: true });
await writeFile(outputFile, render(), 'utf8');
console.log(`[manual] html written to ${outputFile}`);
