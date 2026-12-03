# Revision De Seguridad Y Adopcion: nexu-io/open-design

- Fecha de revision: 2026-06-15
- Repositorio: https://github.com/nexu-io/open-design
- Version estable revisada: `open-design-v0.10.1`, publicada el 2026-06-12
- Dictamen: **no aprobado para integracion ni uso con informacion real**
- Uso condicionado posible: ideacion visual aislada, sin datos personales, secretos ni acceso al repositorio principal

## Resumen Ejecutivo

Open Design es un proyecto activo y con controles de seguridad visibles, pero no es una
biblioteca visual pasiva. Es una aplicacion Electron con un daemon local capaz de ejecutar
agentes, instalar plugins y MCP, leer y escribir archivos, lanzar subprocesos, manejar claves
BYOK y conectarse a proveedores externos.

La version estable actual no supera las reglas de este proyecto por dos bloqueantes:

1. Su politica afirma que la telemetria esta desactivada por defecto, pero el codigo de la
   misma version establece `metrics: true` y `content: true` cuando no existe preferencia
   guardada.
2. La auditoria de dependencias de produccion del lockfile estable reporta 4 vulnerabilidades
   altas, 8 moderadas y 2 bajas. El proyecto local prohibe adoptar dependencias con hallazgos
   altos sin resolver.

No se encontro evidencia de malware ni de una puerta trasera intencional. El dictamen negativo
se debe a riesgos verificables de privacidad, dependencias, privilegios y madurez, no a una
acusacion de conducta maliciosa.

## Alcance Y Metodo

- Revision estatica de documentacion, codigo sensible, configuracion de despliegue, CI y
  release estable.
- Consulta de actividad, releases, incidencias y politica de seguridad en GitHub.
- Auditoria `pnpm audit --prod` sobre el lockfile de `open-design-v0.10.1`.
- Consulta de vulnerabilidades directas mediante OSV.
- No se ejecuto el instalador ni el binario publicado.
- No se realizo pentest dinamico ni revision exhaustiva de las mas de 900 dependencias.

## Hallazgos Bloqueantes

### OD-01 - Alta - La telemetria contradice la politica publicada

La politica declara telemetria opt-in, desactivada por defecto, y afirma que no envia nada antes
del consentimiento:

- https://github.com/nexu-io/open-design/blob/open-design-v0.10.1/PRIVACY.md#L7-L16
- https://github.com/nexu-io/open-design/blob/open-design-v0.10.1/PRIVACY.md#L32-L37

Sin embargo, el codigo de la misma version establece por defecto:

```ts
telemetry: { metrics: true, content: true }
```

Evidencia:

- https://github.com/nexu-io/open-design/blob/open-design-v0.10.1/apps/daemon/src/app-config.ts#L450-L465
- https://github.com/nexu-io/open-design/pull/4131

Impacto para este proyecto: prompts, respuestas, entradas y salidas de herramientas pueden
formar parte de la categoria `content`. Aunque exista redaccion automatica, no satisface el
principio de minimizacion ni permite confiar en la politica publicada.

Condicion para desbloquear: telemetria desactivada por defecto en codigo y binario, prueba de
red que demuestre cero envios antes del consentimiento y documentacion consistente.

### OD-02 - Alta - La version estable tiene vulnerabilidades de produccion abiertas

Resultado de `pnpm audit --prod` sobre `open-design-v0.10.1`:

| Severidad | Cantidad |
|---|---:|
| Critica | 0 |
| Alta | 4 |
| Moderada | 8 |
| Baja | 2 |
| Dependencias evaluadas | 905 |

Entre los hallazgos relevantes:

- `tar@7.5.15` esta afectado por `CVE-2026-53655` / `GHSA-vmf3-w455-68vh`; la correccion es
  `7.5.16`. Open Design usa `tar` para extraer archivos de plugins obtenidos desde GitHub o URL,
  por lo que el hallazgo toca una frontera de entrada no confiable.
- El lockfile incluye vulnerabilidades altas asociadas a Vite en Windows, ademas de hallazgos
  moderados en dependencias transitivas.

Evidencia:

- https://github.com/advisories/GHSA-vmf3-w455-68vh
- https://github.com/nexu-io/open-design/blob/open-design-v0.10.1/apps/daemon/package.json
- https://github.com/nexu-io/open-design/blob/open-design-v0.10.1/apps/daemon/src/plugins/installer.ts#L480-L521

Condicion para desbloquear: nueva version fijada por commit/tag, auditoria sin hallazgos altos
y verificacion especifica del paquete distribuido que se utilizaria.

## Riesgos Importantes

### OD-03 - Media - Superficie de privilegios amplia y sandbox desactivado por defecto

El daemon puede ejecutar agentes locales y los plugins pueden recibir capacidades como
`fs:read`, `fs:write`, `subprocess`, `bash`, `network`, MCP y conectores. Los plugins locales
se consideran confiables por defecto. El modo `OD_SANDBOX_MODE` devuelve `false` si no se
configura explicitamente.

Esto no constituye por si solo una vulnerabilidad, pero convierte cualquier plugin, prompt o
artefacto malicioso en un riesgo de alto impacto para la maquina de desarrollo.

Evidencia:

- https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/plugins/trust.ts
- https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/sandbox-mode.ts

### OD-04 - Media - Claves almacenadas localmente sin cifrado fuerte

El codigo documenta que las claves de proveedores pueden guardarse en JSON simple y que otras
credenciales BYOK viven en almacenamiento del cliente web. Es coherente con una herramienta
local-first, pero aumenta el impacto de XSS, malware local, backups inseguros o acceso compartido
al equipo.

Evidencia:

- https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/media-config.ts
- https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/server.ts

### OD-05 - Media - Proyecto muy joven y sin politica formal de seguridad

El repositorio fue creado el 2026-04-28. Al 2026-06-15 tiene actividad intensa, miles de commits
y una comunidad grande, pero GitHub indica que no tiene `SECURITY.md` ni advisories publicados.
La velocidad de cambio reduce la estabilidad de cualquier conclusion y exige revisar cada
actualizacion antes de usarla.

Evidencia:

- https://github.com/nexu-io/open-design/security
- https://github.com/nexu-io/open-design/releases/tag/open-design-v0.10.1

## Controles Positivos Observados

- Licencia Apache-2.0.
- Desarrollo activo, CI amplia y pruebas automatizadas.
- El daemon usa loopback por defecto y exige token al enlazarse a interfaces no locales.
- Hay controles de origen, limites de cuerpo, protecciones SSRF y ejecucion de agentes con
  `shell: false`.
- Plugins remotos empiezan restringidos; el instalador limita tamano, rechaza enlaces y rutas
  sospechosas, y calcula integridad SHA-256.
- Releases publican digests SHA-256; macOS utiliza firma y notarizacion en el flujo de release.

Estos controles reducen riesgo, pero no neutralizan los bloqueantes actuales.

## Decision Para Este Proyecto

### No aprobado

- No instalarlo como herramienta habitual en el equipo que contiene el repositorio principal.
- No integrarlo al sitio Astro, CI, produccion ni flujo editorial.
- No introducir contenido medico, nombres de pacientes, conversaciones, documentos, contactos
  reales, credenciales o secretos.
- No instalar plugins comunitarios, MCP o conectores para este proyecto.

### Piloto aislado permitido solo con aprobacion humana

Un piloto de ideacion visual puede considerarse despues de cumplir todas estas condiciones:

1. Usar una version posterior con auditoria sin hallazgos altos y telemetria realmente apagada.
2. Ejecutar en usuario, VM o contenedor desechable sin acceso al repositorio principal.
3. Activar sandbox y bloquear red salvo destinos expresamente aprobados.
4. Usar un repositorio ficticio y contenido sintetico, nunca informacion real.
5. No proporcionar claves; si fueran indispensables, usar claves temporales, limitadas y con
   presupuesto minimo.
6. Exportar solamente referencias o HTML estatico y someterlo a revision manual antes de
   reimplementarlo en el MVP.

## Alternativa Recomendada

Para el MVP actual, mantener el sistema visual y el frontend Astro dentro del repositorio ya
planificado. Se pueden revisar manualmente referencias visuales publicas de Open Design sin
ejecutar su daemon ni adoptar sus plugins. Cualquier sistema inspirado en marcas de terceros debe
adaptarse y revisarse para evitar problemas de identidad, licencia o confianza medica.

## Fuentes Principales

- https://github.com/nexu-io/open-design
- https://github.com/nexu-io/open-design/blob/main/PRIVACY.md
- https://github.com/nexu-io/open-design/security
- https://github.com/nexu-io/open-design/releases/tag/open-design-v0.10.1
- https://github.com/advisories/GHSA-vmf3-w455-68vh
