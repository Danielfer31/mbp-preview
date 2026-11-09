// Revisa la ortografia de todas las plantillas y respuestas frecuentes del bot.
// Se ejecuta con Node (no dentro del runtime de Workers): npm run spellcheck
// Una persona sigue leyendo los textos antes de abrir el numero al publico.
import nspell from "nspell";
import dictionary from "dictionary-es";
import { FAQ, MSG } from "../src/whatsapp/messages.ts";

// Palabras que el diccionario no conoce pero son correctas en este contexto.
const LISTA_BLANCA = new Set([
  "WhatsApp", "Barranquilla", "Pacheco", "Bernarda", "Dra", "prepagada", "pólizas", "Américas",
  "carné", "https", "pages", "dev", "doctora-maria-bernarda", "privacidad", "SÍ", "NO", "CANCELAR",
  "REPROGRAMAR", "ABC", "n", "º", "p", "m", "a", "Centro", "Empresarial", "Oficina", "Calle", "B",
]);

const VALORES = {
  lista: "1. 2:00 p. m.", referencia: "ABC123", fecha: "lunes 16 de noviembre, 14:00",
  direccion: "Calle 77B n.º 57-141", paciente: "Mateo", pregunta: "¿Qué edad tiene Mateo?",
};

const textos = [
  ...Object.entries(MSG).map(([clave, render]) => [`MSG.${clave}`, render(VALORES)]),
  ...FAQ.map((item) => [`FAQ.${item.id}`, item.answer]),
];

const corrector = nspell(dictionary);

let errores = 0;
for (const [origen, texto] of textos) {
  const palabras = texto.match(/[\p{L}][\p{L}'-]*/gu) ?? [];
  for (const palabra of palabras) {
    if (LISTA_BLANCA.has(palabra) || corrector.correct(palabra)) continue;
    errores += 1;
    console.error(`${origen}: "${palabra}" -> ${corrector.suggest(palabra).slice(0, 3).join(", ") || "sin sugerencias"}`);
  }
}

if (errores > 0) {
  console.error(`\n${errores} palabra(s) sospechosa(s).`);
  process.exit(1);
}
console.log(`Ortografia revisada: ${textos.length} textos sin errores.`);
