-- cancelada_por_sync marca que la reserva se cancelo porque el evento desaparecio de
-- Calendar (no via /admin). Cola de solo lectura para la secretaria (spec 2026-12-01).
ALTER TABLE reservas ADD COLUMN cancelada_por_sync INTEGER NOT NULL DEFAULT 0;
