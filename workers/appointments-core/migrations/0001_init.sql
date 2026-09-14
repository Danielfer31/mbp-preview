-- Etapa 1 (appointments-core): esquema minimo para agenda sin WhatsApp/bot/dashboard.
-- conversaciones y mensajes (design doc Seccion 7) son de Etapa 4 — no se crean aqui.

CREATE TABLE profesionales (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE servicios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  duracion_min INTEGER NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE acudientes (
  id TEXT PRIMARY KEY,
  telefono TEXT,
  nombre TEXT NOT NULL,
  correo TEXT,
  consentimiento_en TEXT,
  consentimiento_sensible_en TEXT
);

CREATE TABLE menores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  fecha_nacimiento_aprox TEXT
);

CREATE TABLE acudiente_menor (
  acudiente_id TEXT NOT NULL,
  menor_id TEXT NOT NULL,
  parentesco TEXT,
  PRIMARY KEY (acudiente_id, menor_id),
  FOREIGN KEY (acudiente_id) REFERENCES acudientes(id),
  FOREIGN KEY (menor_id) REFERENCES menores(id)
);

-- estado: RETENIDA | CONFIRMADA | PENDIENTE | CANCELADA
CREATE TABLE citas (
  id TEXT PRIMARY KEY,
  gcal_event_id TEXT,
  profesional_id INTEGER NOT NULL,
  servicio_id INTEGER NOT NULL,
  inicio TEXT NOT NULL,
  fin TEXT NOT NULL,
  canal TEXT NOT NULL,
  estado TEXT NOT NULL,
  menor_id TEXT,
  acudiente_id TEXT,
  motivo_categoria TEXT,
  motivo_nota_cifrada TEXT,
  motivo_expira_en TEXT,
  creada_en TEXT NOT NULL,
  creada_por TEXT NOT NULL,
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id),
  FOREIGN KEY (menor_id) REFERENCES menores(id),
  FOREIGN KEY (acudiente_id) REFERENCES acudientes(id)
);

-- Prevencion de doble reserva (design doc Seccion 6): unico entre citas activas.
-- Un slot cancelado (estado='CANCELADA') queda excluido y puede reocuparse.
CREATE UNIQUE INDEX citas_slot_unique ON citas(profesional_id, inicio) WHERE estado != 'CANCELADA';

-- Append-only. El codigo de la app nunca hace UPDATE/DELETE sobre esta tabla.
CREATE TABLE auditoria (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  accion TEXT NOT NULL,
  entidad TEXT NOT NULL,
  entidad_id TEXT NOT NULL,
  ts TEXT NOT NULL
);
