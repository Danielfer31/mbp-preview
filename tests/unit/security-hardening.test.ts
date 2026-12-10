import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();

function readProjectFile(relativePath: string): string {
  return readFileSync(resolve(root, relativePath), 'utf-8');
}

describe('contrato de hardening de seguridad', () => {
  it('carga el CSS global como asset de Astro y no como ruta /src pública', () => {
    const layout = readProjectFile('src/layouts/BaseLayout.astro');

    expect(layout).toContain("import '../styles/global.css';");
    expect(layout).not.toContain('href="/src/styles/global.css"');
  });

  it('mantiene la política CSP sin scripts inline', () => {
    const headers = readProjectFile('public/_headers');
    const scriptSource = headers.match(/^Content-Security-Policy:.*script-src\s+([^;]+)/m)?.[1] ?? '';

    expect(scriptSource).toBe("'self'");
    expect(scriptSource).not.toContain("'unsafe-inline'");
    expect(scriptSource).not.toContain("'unsafe-eval'");
  });

  it('expone privacidad y un canal security.txt válido', () => {
    const footer = readProjectFile('src/components/Footer.astro');
    const securityTxtPath = resolve(root, 'public/.well-known/security.txt');

    expect(footer).toContain('href="/privacidad"');
    expect(existsSync(securityTxtPath)).toBe(true);

    const securityTxt = readFileSync(securityTxtPath, 'utf-8');
    expect(securityTxt).toMatch(/^Contact:\s+\S+/m);
    expect(securityTxt).toMatch(/^Expires:\s+\d{4}-\d{2}-\d{2}T/m);
  });

  it('usa el host real del despliegue en canonical y sitemap', () => {
    const config = readProjectFile('astro.config.ts');

    expect(config).toContain("site: 'https://doctora-maria-bernarda.pages.dev'");
    expect(config).not.toContain('114b8159.consultorio-mbp.pages.dev');
  });

  it('mantiene la serialización del formulario fuera del HTML inline de Astro', () => {
    const page = readProjectFile('src/pages/consultorio.astro');

    expect(page).not.toContain('searchParams.set(');
    expect(page).not.toContain("formData.get('name')");
    expect(page).not.toContain("formData.get('childName')");
    expect(page).not.toContain('define:vars');
    expect(page).toContain("data-api-url={import.meta.env.PUBLIC_APPOINTMENTS_API_URL ?? '/api'}");
  });
});
