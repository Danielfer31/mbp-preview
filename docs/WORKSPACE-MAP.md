# Mapa del espacio de trabajo

## Fuente oficial de código

El único sitio público oficial es el proyecto Astro de la raíz, publicado en
`https://doctora-maria-bernarda.pages.dev/`.

Trabajar solo en:

- `src/`, `public/`, `scripts/`, `tests/` y configuraciones de la raíz para el sitio público.
- `workers/appointments-core/` para el backend de agenda que se integrará al mismo repositorio.
- `.planning/` para gobierno, fases y estado; `docs/superpowers/` para diseños y planes aprobados.

## Material de referencia

- `docs/referencias/legado-estatico/`: prototipos HTML anteriores. No se despliegan.
- `docs/referencias/insumos-diseno/`: PDFs, presentaciones, bocetos y referencias visuales. No son código de producción.
- `docs/manual-ejecutivo/` y `output/pdf/`: evidencia y manual ejecutivo. El script de capturas busca primero un preview explícito, después Downloads y finalmente el archivo archivado.

## Fuera del flujo activo

- `Consultorio Web/` es un proyecto histórico separado. No se modifica ni se ejecuta como parte del sitio oficial.
- Contiene `appointments-core/.dev.vars`; ese archivo no se lee, mueve ni elimina desde una sesión de agente. Daniel debe moverlo manualmente a `C:\\Users\\USUARIO\\Privado\\` antes de archivar el proyecto.

## Directorios generados

`node_modules/`, `.astro/`, `.wrangler/`, `dist/`, `test-results/` y `tmp/` son artefactos locales ignorados por Git. No son fuente de verdad ni deben editarse manualmente.
