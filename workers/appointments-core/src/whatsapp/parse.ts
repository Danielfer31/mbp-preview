// Interpretacion de texto libre para la conversacion de WhatsApp. Funciones puras y sin modelo
// de lenguaje: normalizan tildes y mayusculas y devuelven null cuando no entienden, para que la
// conversacion repita la pregunta en lugar de guardar texto sin interpretar.

export type Tipo = "particular" | "prepagada" | "poliza";
export type Franja = "manana" | "tarde";
export type Consulta = "primera" | "control";

const MAX_MESES = 18 * 12;

function normalizar(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const NUMEROS: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8,
  nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
  dieciseis: 16, diecisiete: 17, dieciocho: 18,
};

const ORDINALES: Record<string, number> = {
  primero: 1, primera: 1, segundo: 2, segunda: 2, tercero: 3, tercera: 3,
  cuarto: 4, cuarta: 4, quinto: 5, quinta: 5,
};

export function parseAge(text: string): { months: number } | null {
  const n = normalizar(text);
  if (/^recien nacid[oa]$/.test(n)) return { months: 0 };

  const match = n.match(/^(?:tiene |tengo )?(\d{1,3}|[a-z]+)\s*(anos?|meses|mes)?(\s+y medio)?$/);
  if (!match) return null;
  const token = match[1];
  const value = /^\d+$/.test(token) ? Number(token) : NUMEROS[token];
  if (value === undefined) return null;

  const unitIsMonths = match[2] === "meses" || match[2] === "mes";
  if (unitIsMonths && match[3]) return null;
  const months = unitIsMonths ? value : value * 12 + (match[3] ? 6 : 0);
  return months >= 0 && months <= MAX_MESES ? { months } : null;
}

export function parseTipo(text: string): Tipo | null {
  const n = normalizar(text);
  if (/\bprepag|\bprepago\b/.test(n)) return "prepagada";
  if (/\bpoliza\b/.test(n)) return "poliza";
  if (/\bparticular\b/.test(n)) return "particular";
  return null;
}

export function parseFranja(text: string): Franja | null {
  const n = normalizar(text);
  const manana = /\bmanana\b/.test(n);
  const tarde = /\btarde\b/.test(n);
  if (manana === tarde) return null;
  return manana ? "manana" : "tarde";
}

export function parseChoice(text: string, n: number): number | null {
  const normal = normalizar(text);
  const digits = normal.match(/\b(\d+)\b/);
  let value: number | undefined;
  if (digits) {
    value = Number(digits[1]);
  } else {
    const word = normal.split(" ").find((token) => ORDINALES[token] !== undefined);
    value = word ? ORDINALES[word] : undefined;
  }
  return value !== undefined && Number.isInteger(value) && value >= 1 && value <= n ? value : null;
}

export function parseYesNo(text: string): boolean | null {
  const n = normalizar(text).replace(/[.!¡¿?,]/g, "");
  if (/^no\b/.test(n)) return false;
  if (/^(si|acepto|claro|ok|dale|listo|confirmo|confirmar|de acuerdo)\b/.test(n)) return true;
  return null;
}

export function parseNuevoControl(text: string): Consulta | null {
  const n = normalizar(text);
  if (/\b(control|seguimiento)\b|ya es paciente|ya ha venido/.test(n)) return "control";
  if (/\b(primera|primer|nuevo|nueva)\b/.test(n)) return "primera";
  return null;
}

// Palabras completas: "medicina prepagada" no debe contar como texto clinico.
const CLINICO =
  /\b(fiebre|tos|dolor|vomit\w*|diarrea|sintomas?|urgencias?|diagnostic\w*|tratamiento|respirar|resultados?|examen(es)?|laboratorio|ecografia|radiografia|medicamentos?|medicacion|antibioticos?|infeccion|alergia|erupcion|receta)\b/;

export function looksClinical(text: string): boolean {
  return CLINICO.test(normalizar(text));
}

const URGENTE =
  /\bno respira\b|\brespira (mal|con dificultad)\b|\bconvuls\w*|\binconsciente\b|\bdesmay\w*|\bse ahog\w*|\bsangrado\b|\bse puso (azul|morado)\b/;

export function looksUrgent(text: string): boolean {
  return URGENTE.test(normalizar(text));
}
