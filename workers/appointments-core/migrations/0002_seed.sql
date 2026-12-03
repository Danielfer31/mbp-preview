-- Datos reales confirmados por declaracion humana 2026-08-10 (ver ADR-010, resolucion Q1/Q2).
-- Unica pediatra, 6 servicios activos, duracion uniforme de 45 min.
-- Editable sin tocar codigo: duracion_min vive aqui, nunca hardcodeada en TypeScript.

INSERT INTO profesionales (id, nombre, activo) VALUES
  (1, 'Dra. Maria Bernarda Pacheco', 1);

INSERT INTO servicios (id, nombre, duracion_min, activo) VALUES
  (1, 'Consulta Pediatrica General', 45, 1),
  (2, 'Patologia Respiratoria', 45, 1),
  (3, 'Conducta y Desarrollo', 45, 1),
  (4, 'Nutricion Pediatrica', 45, 1),
  (5, 'Atencion al Recien Nacido', 45, 1),
  (6, 'Control de Crecimiento', 45, 1);
