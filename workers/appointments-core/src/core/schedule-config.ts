// Plantilla de horarios (design doc Seccion 3, Seccion 5.1: "Disponibilidad = plantilla de
// horarios (config) menos freebusy de Google Calendar"). Distinto de servicios.duracion_min
// (que SI vive en D1, Seccion 13) — el horario de atencion es config de la app, no dato de
// negocio editable por la secretaria. Cambiarlo es un cambio de codigo deliberado.

export const TIMEZONE = "America/Bogota";

export interface BloqueHorario {
  diaSemana: number; // 0=domingo ... 6=sabado (getUTCDay-equivalente en hora local Bogota)
  horaInicio: string; // "HH:MM"
  horaFin: string; // "HH:MM"
}

// Horario publicado en la pagina de la doctora, confirmado por el usuario el 2026-11-09:
// lunes y miercoles 14:00-18:00, martes y viernes 08:30-12:30. Jueves, sabado y domingo no hay
// consulta. Bogota no tiene horario de verano, por lo que el offset UTC-5 es constante todo el ano.
export const PLANTILLA_SEMANAL: BloqueHorario[] = [
  { diaSemana: 1, horaInicio: "14:00", horaFin: "18:00" },
  { diaSemana: 2, horaInicio: "08:30", horaFin: "12:30" },
  { diaSemana: 3, horaInicio: "14:00", horaFin: "18:00" },
  { diaSemana: 5, horaInicio: "08:30", horaFin: "12:30" },
];
