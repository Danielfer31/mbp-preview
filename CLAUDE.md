@AGENTS.md
@../../_TIPOS/AGENTS-A-software.md

# Claude Code — específico

Todo lo anterior aplica.

- Plan mode antes de tocar `src/` o `.planning/phases/`.
- `npm run verify` es el gate. Muestra su salida como evidencia, no afirmes que pasó.
- Los tres subproyectos (raíz, `Consultorio Web/`, `Consultorio Web V2/`) tienen contextos
  distintos. Trabaja uno por sesión; usa `/clear` al cambiar.
- Usa subagentes para explorar: son >750 archivos más `node_modules`.
