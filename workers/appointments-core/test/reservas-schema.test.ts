import { describe, expect, it } from "vitest";
import { testEnv } from "./test-env";

async function insertReserva(id: string, estado: "CONFIRMADA" | "PENDIENTE") {
  return testEnv.APPTS_DB
    .prepare(
      `INSERT INTO reservas (
        id, referencia, profesional_id, servicio_id, inicio, fin, estado,
        purgar_en, canal, creada_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      `ref-${id}`,
      1,
      1,
      "2026-10-12T13:00:00.000Z",
      "2026-10-12T13:45:00.000Z",
      estado,
      "2026-10-19T13:45:00.000Z",
      "web",
      "2026-10-12T12:00:00.000Z"
    )
    .run();
}

describe("reservas efímeras", () => {
  it("only one active reservation can occupy a professional and start time", async () => {
    await insertReserva("r-1", "CONFIRMADA");

    await expect(insertReserva("r-2", "CONFIRMADA")).rejects.toThrow();
  });
});
