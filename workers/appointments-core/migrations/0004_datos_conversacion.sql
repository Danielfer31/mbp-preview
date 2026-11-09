-- Datos administrativos de la conversacion de WhatsApp: tipo de paciente y edad en meses.
-- Se guardan solo cifrados (AES-GCM) y se purgan junto con el resto de la reserva.
-- Requieren aprobacion del responsable de privacidad antes de activar CONVERSATION_ENABLED.
ALTER TABLE reservas ADD COLUMN tipo_cifrado TEXT;
ALTER TABLE reservas ADD COLUMN edad_cifrada TEXT;
