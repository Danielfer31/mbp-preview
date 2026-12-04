export interface Env {
  APPTS_DB: D1Database;
  APPTS_KV: KVNamespace;
  GOOGLE_SERVICE_ACCOUNT_JSON: string;
  GOOGLE_CALENDAR_ID: string;
  RESEND_API_KEY: string;
  MOTIVO_ENCRYPTION_KEY: string;
  CONTACT_HMAC_KEY: string;
  CONTACT_ENCRYPTION_KEY: string;
  WHATSAPP_APP_SECRET: string;
  WHATSAPP_VERIFY_TOKEN: string;
  WHATSAPP_ACCESS_TOKEN: string;
  WHATSAPP_PHONE_NUMBER_ID: string;
  WHATSAPP_REMINDER_TEMPLATE: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUDIENCE: string;
  ADMIN_EMAIL_ALLOWLIST: string;
  CONVERSATION_ENABLED?: string;
}

export type EstadoReserva = "CONFIRMADA" | "CANCELADA" | "PENDIENTE";

export type CanalReserva = "web" | "whatsapp";

export interface ContactoCifrado {
  hmac: string;
  ciphertext: string;
  expiraEn: string;
}

export interface Reserva {
  id: string;
  referencia: string;
  profesionalId: number;
  servicioId: number;
  inicio: string;
  fin: string;
  estado: EstadoReserva;
  acudienteNombre: string | null;
  menorNombre: string | null;
  contactoHmac: string | null;
  contactoCifrado: string | null;
  contactoExpiraEn: string | null;
  recordatorioEnviadoEn: string | null;
  purgarEn: string;
  gcalEventId: string | null;
  canal: CanalReserva;
  creadaEn: string;
  canceladaPorSync: boolean;
}

export interface CrearReservaInput {
  profesionalId: number;
  servicioId: number;
  inicio: string;
  fin: string;
  acudienteNombre: string;
  menorNombre: string;
  contacto?: string;
}

export class ReservaError extends Error {
  constructor(
    public readonly code:
      | "CALENDAR_UNAVAILABLE"
      | "SLOT_UNAVAILABLE"
      | "SERVICE_NOT_FOUND"
      | "RESERVATION_NOT_REPROGRAMMABLE"
      | "RESERVATION_NOT_CANCELLABLE",
    message?: string
  ) {
    super(message ?? code);
    this.name = "ReservaError";
  }
}

export type EstadoCita = "RETENIDA" | "CONFIRMADA" | "PENDIENTE" | "CANCELADA";

export type Canal = "web" | "whatsapp" | "dashboard";

export interface Slot {
  profesionalId: number;
  servicioId: number;
  inicio: string; // ISO 8601
  fin: string; // ISO 8601
}

export interface DatosPaciente {
  acudienteNombre: string;
  acudienteTelefono?: string;
  acudienteCorreo?: string;
  menorNombre: string;
  menorFechaNacimientoAprox?: string;
  motivoCategoria?: string;
  motivoNota?: string; // texto plano en memoria; se cifra antes de tocar D1
}

export interface Cita {
  id: string;
  gcalEventId: string | null;
  profesionalId: number;
  servicioId: number;
  inicio: string;
  fin: string;
  canal: Canal;
  estado: EstadoCita;
  menorId: string | null;
  acudienteId: string | null;
  motivoCategoria: string | null;
  motivoNotaCifrada: string | null;
  motivoExpiraEn: string | null;
  creadaEn: string;
  creadaPor: string;
}

export class ConflictoError extends Error {
  constructor(message = "El cupo ya fue tomado") {
    super(message);
    this.name = "ConflictoError";
  }
}

export class SyncTokenInvalidoError extends Error {
  constructor(message = "El syncToken de Calendar venció o es invalido") {
    super(message);
    this.name = "SyncTokenInvalidoError";
  }
}
