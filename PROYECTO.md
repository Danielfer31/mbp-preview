# Doctora María Bernarda — Proyecto

## Qué es

Sitio público en Astro para la consulta pediátrica de la Dra. María Bernarda Pacheco
("La Perla Pediátrica"). Reemplaza el sitio HTML estático anterior.

Fuente: `.planning/PROJECT.md`, `AGENTS.md`

## Para quién

Cliente: Dra. María Bernarda Pacheco, consulta pediátrica ("La Perla Pediátrica").
Usuarios finales: visitantes que buscan conocer el perfil, servicios y canales de
contacto de la doctora.

Fuente: `.planning/PROJECT.md` (sección "Usuarios")

## Qué busca

Construir una presencia digital profesional, accesible y confiable que ayude a las
personas a conocer los servicios de la doctora y contactar su operación, minimizando
datos personales, costos y complejidad. El MVP fue un sitio público estático; la
puerta de adopción explícita para la Fase 2 (agenda digital, WhatsApp, dashboard
operativo) ya se cruzó (ADR-010) y esa fase está implementada.

Fuente: `.planning/PROJECT.md` (secciones "Visión", "Objetivos", "Alcance Diferido")

## Estado real

- Fase activa: **Fase 2 de 2 — Agenda Digital**. Fase 1 (MVP público) desplegada;
  Fase 2 implementada en `workers/appointments-core`, entregada en PR #1
  (`feat/whatsapp-conversacional` → `main`), pendiente de revisión y merge.
  Fuente: `AGENTS.md`
- La carpeta contiene tres proyectos independientes con estados propios: la raíz
  (este sitio), `Consultorio Web/` (agenda + dashboard + bot WhatsApp) y
  `Consultorio Web V2/` (experiencia pública interactiva). No comparten `verify`.
  Fuente: `AGENTS.md` (sección "Gotchas")
- `Consultorio Web/STATE.md` tiene `hito` y `fase` en `<PENDIENTE>` — no documentado
  en qué punto está ese subproyecto.
  Fuente: `Consultorio Web/STATE.md`
- Repositorio de la raíz con archivos de trabajo sin commitear al momento de la última
  revisión — para el número exacto y qué es residuo, ver `git status`, no un conteo fijo.
  Fuente: `AGENTS.md` (sección "Repositorio")
- Gobierno: aprobación médica y de contenido la da la Doctora; aprobación de privacidad
  y producción requiere responsable humano designado; ningún agente IA puede aprobar
  contenido médico, pagos, tratamiento de datos o despliegue a producción.
  Fuente: `AGENTS.md` (sección "Gobierno")
