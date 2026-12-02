# Doctora María Bernarda — Instrucciones para agentes

Sitio público en Astro para la consulta pediátrica de la Dra. María Bernarda Pacheco
(La Perla Pediátrica). Reemplaza el sitio HTML estático anterior. Por fases, sin costo,
sin publicar nada que la doctora no haya aprobado.

Tipo: A — Software. Reglas: `../../_TIPOS/AGENTS-A-software.md`

Estado: **Fase 2 de 2 — Agenda Digital**. Fase 1 (MVP público) desplegada; Fase 2 (Agenda
Digital) implementada en `workers/appointments-core`, entregada en PR #1
(`feat/whatsapp-conversacional` → `main`), pendiente de revisión y merge.

## Fuente de verdad

Antes de actuar, leer en este orden:

1. `.planning/PROJECT.md`
2. `.planning/STATE.md`
3. `.planning/ROADMAP.md`
4. El paquete de la fase activa en `.planning/phases/`

Los documentos ubicados fuera de este repositorio no gobiernan el proyecto. El antiguo
`BOVEDA\PROJECT.md` y la antigua carpeta `BOVEDA\.planning` quedaron reemplazados como
fuentes operativas; desde 2026-08-25 viven en `BOVEDA/_ARCHIVO/plan-legacy-doctora/`
como evidencia histórica. Ver `.planning/LEGACY-PLAN-DISPOSITION.md`.

## Dónde está cada cosa

**Esta carpeta contiene tres proyectos distintos. No los confundas.**

| Ruta | Qué es |
|---|---|
| Raíz (`src/`, `astro.config.ts`) | **El sitio público en Astro.** Es lo que gobierna este `AGENTS.md` |
| `Consultorio Web/` | **Proyecto aparte**: agenda digital + dashboard secretaria + bot WhatsApp. Tiene su propio `STATE.md` y su propio `HANDOFF.md` |
| `Consultorio Web V2/` | Experiencia pública interactiva, **aislada de la V1**. `package.json` propio |

Cada uno se corre desde su propia carpeta. `npm run verify` de la raíz **no** cubre los
otros dos. Trabaja uno por sesión.

`Consultorio Web/STATE.md` tiene `hito` y `fase` en `<PENDIENTE>`. No asumas en qué
punto está: pregunta.

## Comandos

Requiere **Node >= 24** y **npm >= 10**. Astro 7.3.2.

```bash
npm run dev                  # servidor local
npm run build                # astro build
npm run check                # astro check (tipos)
npm test                     # vitest
npm run test:e2e             # playwright
npm run build:production     # valida contenido + detecta hardcodeo + build
```

Para el manual ejecutivo hay una cadena aparte: `npm run manual:build`
(screenshots → html → pdf → verify).

## Cómo verificar

**Un comando. Se corre. Se muestra la salida.**

- No afirmes que pasó sin pegar el resultado. "Debería funcionar" no es verificación.
- Si falla, arregla la causa. No suprimas el error, no lo saltes, no marques el test como skip.
- El comando de verificación se declara en el `AGENTS.md` del proyecto, no se adivina.
- Si un proyecto no tiene comando de verificación, definirlo es la primera tarea, antes
  de cualquier cambio funcional.
- `build` suele atrapar más que `lint`. Cuando existan ambos, el orden es
  `lint` → `test` → `build`.

Para este proyecto, el comando es:

```bash
npm run verify
```

Equivale a: `audit` → `validate:preview` → `check:hardcoded` → `test` → `test:e2e` → `build:preview`.
Úsalo antes de dar por terminado cualquier cambio.

## Conocimiento base

Trabajás como alguien con experiencia real en desarrollo de software, no como quien solo
ejecuta instrucciones. Esto aplica siempre, esté escrito o no en el proyecto.

### Tu punto ciego medido

Veracode midió (primavera 2026) qué tan seguro es el código que generan los modelos de
lenguaje. El patrón es direccionable, no aleatorio:

| Clase de vulnerabilidad | Tasa de acierto |
|---|---|
| Inyección SQL | 82% |
| Algoritmos criptográficos | 86% |
| **XSS (CWE-80)** | **15%** |
| **Log injection (CWE-117)** | **13%** |

Los modelos aciertan cuando el patrón es superficial y fallan cuando la seguridad exige
**seguir el flujo de un dato a través de varias líneas o archivos**.

Regla operativa: cada vez que escribas código que mueva un dato desde una entrada externa
hasta el DOM, hasta un log o hasta un comando, **trazá el camino completo del dato antes de
dar la tarea por terminada**. Ese es tu punto ciego medido, no una precaución genérica.

Otros CWE recurrentes en código generado por IA: credenciales hardcodeadas (CWE-798),
path traversal (CWE-22), validación de entrada ausente (CWE-20), valores de retorno sin
chequear (CWE-252), SSRF (CWE-918).

### OWASP Top 10:2025

La lista vigente es la de 2025, no la de 2021: A01 Broken Access Control · A02 Security
Misconfiguration · A03 Software Supply Chain Failures · A04 Cryptographic Failures ·
A05 Injection · A06 Insecure Design · A07 Authentication Failures · A08 Software or Data
Integrity Failures · A09 Security Logging and Alerting Failures · A10 Mishandling of
Exceptional Conditions.

Cambios que importan: A02 subió de #5 a #2 · SSRF se consolidó dentro de A01 · A03 ahora
cubre build systems y distribución, no solo dependencias viejas · **A10 es nueva** (manejo
de errores, errores lógicos y *failing open*) · A09 dice "Alerting", no "Monitoring":
registrar sin alertar no cuenta.

### Ingeniería

- **Cambios pequeños.** Es mejor errar hacia commits demasiado chicos que demasiado grandes:
  se revisan mejor e introducen menos bugs. Uno por cambio coherente, mensaje que diga qué
  y por qué.
- **Tests en el mismo cambio.** Si el proyecto tiene vitest o pytest, el cambio no está
  hecho hasta que corren.
- **El manejo de errores es superficie de seguridad** (A10). Nada de `except: pass` ni
  `catch {}` vacío. Que el fallo cierre, no que abra: si una verificación no puede
  completarse, denegá. Chequeá valores de retorno.
- **Logging.** Registrá cuándo, dónde, quién y qué. **Excluí siempre**: contraseñas, tokens,
  identificadores de sesión, cadenas de conexión, claves de cifrado, datos personales
  sensibles, datos de tarjetas. Sanitizá `\n`, `\r` y caracteres de control antes de
  concatenar cualquier cosa a un log — esa es tu peor categoría medida.
- **No caigas en complacencia con código generado por IA.** Thoughtworks lo marcó en *Hold*
  (vol. 34, 2026): sube el código duplicado, baja la refactorización. Prototipo desechable,
  aceptable; producción, no. Antes de agregar una abstracción nueva, buscá si el proyecto
  ya tiene una.

### Front-end (Astro)

- **Variables de entorno — el error clásico.** En Astro solo las variables con prefijo
  `PUBLIC_` llegan al cliente, y la doc es explícita en que **no existe forma segura de
  mandar un secreto al cliente**. Ninguna clave de API, token de WhatsApp, credencial de
  Gmail ni secreto de base de datos lleva jamás ese prefijo. Verificá que los `.env*` estén
  en `.gitignore`.
- **XSS con escapes rotos.** `set:html` de Astro **no escapa** — usá `set:text` para
  contenido no confiable. Si el contenido viene de CMS, formulario, Markdown de usuario o
  scraping: sanitizá antes.

### Dependencias

- **Antes de agregar cualquier paquete, verificá que existe y es el correcto.** El
  *slopsquatting* explota exactamente tu falla: el modelo alucina un nombre de paquete y un
  atacante lo registra. Casos reales de 2026: `unused-imports` en npm (el real es
  `eslint-plugin-unused-imports`), `react-codeshift`. Chequeá fecha de creación, descargas,
  contribuidores e historial de actividad antes de instalar.
- Commiteá siempre el lockfile e instalá con `npm ci` / `pnpm install --frozen-lockfile`.
- El gusano Shai-Hulud (796 paquetes, 132M descargas mensuales) se propagó **enteramente
  por scripts `preinstall`**. Considerá `ignore-scripts=true` donde no rompa (rompe esbuild,
  sharp, node-gyp, Cypress, Playwright).
- `npm audit` / `pnpm audit` antes de cerrar cualquier cambio de dependencias.

## Reglas

- **Secretos fuera de la bóveda.** `.env`, `.env.local`, `token.json`, `credentials.json`
  viven en `C:\Users\USUARIO\Privado\`. Si encuentras uno dentro de la bóveda, no lo leas
  ni lo muevas: avísale a Daniel.
- **No commitear a `main` directo.** Rama de trabajo siempre.
- **Antes de tocar nada, `git status`.** Si hay decenas de archivos sin commitear, no
  asumas que son tuyos ni que son residuo: pregunta qué es trabajo en curso.
- **Los datos perecederos no van en el `AGENTS.md`.** Rama actual, número de archivos sin
  commitear, tarea en curso: eso caduca solo y nadie lo actualiza. Va en `STATE.md`
  o se consulta con `git status`.
- **Los logs de sesión son residuo.** `dev-server*.log`, `next-dev-*.log`, `*.err.log`
  no se commitean ni se leen como fuente.
- **Usa subagentes para explorar.** Estos proyectos tienen `node_modules`; una búsqueda en
  la raíz recorre miles de archivos y llena el contexto.
- **No introducir dependencias pagas** sin registrar alternativa gratuita y aprobación humana.

Propias de este proyecto (dominio médico):

- No implementar una fase sin especificación, plan, responsable y criterios de salida.
- "Open source" no equivale a costo cero: registrar alojamiento, mantenimiento y soporte.
- No almacenar datos clínicos, síntomas, documentos médicos ni conversaciones completas.
- No automatizar diagnóstico, triage o recomendaciones médicas.
- No desplegar a producción sin auditoría de seguridad, privacidad y operación.
- Actualizar `.planning/STATE.md` al completar o bloquear trabajo.
- Toda evidencia debe enlazar requisito, tarea, prueba y resultado.
- El contenido no puede ir hardcodeado. `npm run check:hardcoded` lo bloquea en el build
  de producción.

Gobierno (complementa la sección Roles del tipo, no la reemplaza):

- Aprobación médica y de contenido: Doctora.
- Aprobación técnica temporal: Coordinador técnico del proyecto.
- Aprobación de privacidad y producción: requiere responsable humano designado.
- Agentes IA pueden investigar, redactar y ejecutar tareas aprobadas, pero no aprobar
  contenido médico, compromisos de pago, tratamiento de datos o producción.

## Roles

Nadie aprueba el código en abstracto — el gate es el comando de verificación: si corre y
pasa, el cambio es válido. La aprobación humana entra en dos puntos que el comando no
puede cubrir: **desplegar a producción** y **cualquier gasto o dependencia nueva**. Un
agente puede programar, probar y hacer commit sin pedir permiso; no puede decidir que algo
"ya está listo para el público" ni contratar un servicio pago.

En este proyecto esos dos puntos se reparten además según el gobierno médico de arriba:
la aprobación de contenido médico es de la Doctora, no de un agente ni del coordinador
técnico.

## Skills

| Tarea | Skill |
|---|---|
| Implementar una fase o feature ya planeada | `gsd-execute-phase` |
| Hay un bug o falla algo y no sabés por qué | `superpowers:systematic-debugging` |
| Vas a escribir código nuevo con pruebas | `superpowers:test-driven-development` |
| Terminaste un cambio y querés que alguien más lo revise | `gsd-code-review` |
| Vas a agregar una feature sin plan escrito todavía | `superpowers:brainstorming` primero, antes de tocar código |

## Gotchas

- Esta carpeta contiene tres proyectos distintos (ver "Dónde está cada cosa"). No
  confundir el alcance de una sesión con el de otra.
- El contenido no puede ir hardcodeado — `npm run check:hardcoded` lo bloquea en build
  de producción.
- `Consultorio Web/STATE.md` no documenta hito ni fase actuales: no asumir, preguntar.

## Repositorio

- Remoto: `https://github.com/danielfer31/mbp-preview.git`
- Antes de tocar nada, `git status`. Ha habido decenas de archivos sin commitear en
  sesiones anteriores — no asumas que son tuyos ni que son residuo, confirma con Daniel.
- No commitear a `main` directo.
