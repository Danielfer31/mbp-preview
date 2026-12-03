import { describe, expect, it } from "vitest";
import { PLANTILLA_SEMANAL } from "../src/core/schedule-config";

// Horario publicado en la pagina de la doctora, confirmado por el usuario el 2026-11-09.
describe("PLANTILLA_SEMANAL", () => {
  it("tiene exactamente los cuatro bloques publicados", () => {
    expect(PLANTILLA_SEMANAL).toEqual([
      { diaSemana: 1, horaInicio: "14:00", horaFin: "18:00" },
      { diaSemana: 2, horaInicio: "08:30", horaFin: "12:30" },
      { diaSemana: 3, horaInicio: "14:00", horaFin: "18:00" },
      { diaSemana: 5, horaInicio: "08:30", horaFin: "12:30" },
    ]);
  });

  it("no tiene bloques los jueves, sabados ni domingos", () => {
    const dias = PLANTILLA_SEMANAL.map((bloque) => bloque.diaSemana);
    expect(dias).not.toContain(0);
    expect(dias).not.toContain(4);
    expect(dias).not.toContain(6);
  });
});
