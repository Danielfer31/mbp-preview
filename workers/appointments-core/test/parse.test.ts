import { describe, expect, it } from "vitest";
import {
  looksClinical,
  looksUrgent,
  parseAge,
  parseChoice,
  parseFranja,
  parseNuevoControl,
  parseTipo,
  parseYesNo,
} from "../src/whatsapp/parse";

describe("parseAge", () => {
  it("lee meses", () => expect(parseAge("8 meses")).toEqual({ months: 8 }));
  it("convierte años a meses", () => expect(parseAge("2 años")).toEqual({ months: 24 }));
  it("acepta años sin tilde", () => expect(parseAge("2 anos")).toEqual({ months: 24 }));
  it("acepta número en letras con medio", () => expect(parseAge("dos años y medio")).toEqual({ months: 30 }));
  it("asume años cuando solo hay un número", () => expect(parseAge("3")).toEqual({ months: 36 }));
  it("interpreta recién nacido", () => expect(parseAge("recién nacido")).toEqual({ months: 0 }));
  it("rechaza texto sin edad", () => expect(parseAge("abc")).toBeNull());
  it("rechaza edades fuera de la pediatría", () => expect(parseAge("200 años")).toBeNull());
  it("rechaza mayores de 18 años", () => expect(parseAge("19 años")).toBeNull());
});

describe("parseTipo", () => {
  it("prepago es prepagada", () => expect(parseTipo("prepago")).toBe("prepagada"));
  it("medicina prepagada es prepagada", () => expect(parseTipo("Medicina Prepagada")).toBe("prepagada"));
  it("póliza con tilde", () => expect(parseTipo("póliza")).toBe("poliza"));
  it("poliza sin tilde", () => expect(parseTipo("poliza")).toBe("poliza"));
  it("particular", () => expect(parseTipo("particular")).toBe("particular"));
  it("no sé devuelve null", () => expect(parseTipo("no sé")).toBeNull());
});

describe("parseFranja", () => {
  it("mañana con tilde", () => expect(parseFranja("en la mañana")).toBe("manana"));
  it("manana sin tilde", () => expect(parseFranja("manana")).toBe("manana"));
  it("tarde", () => expect(parseFranja("por la tarde")).toBe("tarde"));
  it("ambigua devuelve null", () => expect(parseFranja("cuando pueda")).toBeNull());
});

describe("parseChoice", () => {
  it("número solo", () => expect(parseChoice("2", 3)).toBe(2));
  it("la 2", () => expect(parseChoice("la 2", 3)).toBe(2));
  it("ordinal en letras", () => expect(parseChoice("segunda", 3)).toBe(2));
  it("fuera de rango devuelve null", () => expect(parseChoice("5", 3)).toBeNull());
  it("cero devuelve null", () => expect(parseChoice("0", 3)).toBeNull());
  it("texto sin número devuelve null", () => expect(parseChoice("ninguna", 3)).toBeNull());
});

describe("parseYesNo", () => {
  it("sí con tilde", () => expect(parseYesNo("Sí")).toBe(true));
  it("acepto", () => expect(parseYesNo("acepto")).toBe(true));
  it("no", () => expect(parseYesNo("no")).toBe(false));
  it("ambiguo devuelve null", () => expect(parseYesNo("tal vez")).toBeNull());
});

describe("parseNuevoControl", () => {
  it("primera vez es primera", () => expect(parseNuevoControl("es la primera vez")).toBe("primera"));
  it("nuevo es primera", () => expect(parseNuevoControl("paciente nuevo")).toBe("primera"));
  it("control", () => expect(parseNuevoControl("control")).toBe("control"));
  it("ya es paciente es control", () => expect(parseNuevoControl("ya es paciente")).toBe("control"));
  it("ambiguo devuelve null", () => expect(parseNuevoControl("hola")).toBeNull());
});

describe("looksClinical", () => {
  it("detecta síntomas", () => expect(looksClinical("tiene fiebre desde ayer")).toBe(true));
  it("detecta tos sin tilde", () => expect(looksClinical("le dio tos")).toBe(true));
  it("detecta resultados", () => expect(looksClinical("le adjunto el resultado del examen")).toBe(true));
  it("una solicitud de cita no es clínica", () => expect(looksClinical("quiero una cita")).toBe(false));
  it("un nombre propio no es clínico", () => expect(looksClinical("Laura Gómez")).toBe(false));
});

describe("looksUrgent", () => {
  it("no respira bien", () => expect(looksUrgent("no respira bien")).toBe(true));
  it("convulsiona", () => expect(looksUrgent("convulsiona")).toBe(true));
  it("una solicitud de cita no es urgente", () => expect(looksUrgent("quiero una cita")).toBe(false));
});
