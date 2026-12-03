-- Agenda efímera: no conserva una ficha de paciente ni datos clínicos.
CREATE TABLE reservas (
  id TEXT PRIMARY KEY,
  referencia TEXT NOT NULL UNIQUE,
  profesional_id INTEGER NOT NULL,
  servicio_id INTEGER NOT NULL,
  inicio TEXT NOT NULL,
  fin TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('CONFIRMADA', 'CANCELADA', 'PENDIENTE')),
  acudiente_nombre TEXT,
  menor_nombre TEXT,
  contacto_hmac TEXT,
  contacto_cifrado TEXT,
  contacto_expira_en TEXT,
  recordatorio_enviado_en TEXT,
  purgar_en TEXT NOT NULL,
  gcal_event_id TEXT,
  canal TEXT NOT NULL CHECK (canal IN ('web', 'whatsapp')),
  creada_en TEXT NOT NULL
);

CREATE UNIQUE INDEX reservas_slot_activo
ON reservas(profesional_id, inicio)
WHERE estado IN ('CONFIRMADA', 'PENDIENTE');
