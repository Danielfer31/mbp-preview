// Textos fijos de la conversacion de WhatsApp. Ninguna respuesta del flujo se genera en el momento:
// todo sale de aqui, redactado y revisado por una persona (ver scripts/spellcheck.mjs).
// Este archivo no importa nada para poder revisarse con Node sin el runtime de Workers.
//
// Informacion de la doctora: pagina publica https://doctora-maria-bernarda.pages.dev/ revisada el
// 2026-11-09. Horario confirmado por el usuario el mismo dia. No se publican precios.

export type MsgKey =
  | "saludo"
  | "consentimiento"
  | "pregunta_nuevo_o_control"
  | "pregunta_acudiente"
  | "pregunta_menor"
  | "pregunta_edad"
  | "pregunta_tipo"
  | "pregunta_franja"
  | "oferta_horas"
  | "confirmacion"
  | "reintento_dato"
  | "aviso_clinico"
  | "urgencia"
  | "solo_texto"
  | "sin_horas"
  | "derivado_a_secretaria"
  | "no_se"
  | "retomar"
  | "sesion_vencida"
  | "hora_ocupada"
  | "sin_consentimiento";

type Valores = Record<string, string>;

function rellenar(plantilla: string, valores: Valores = {}): string {
  return plantilla.replace(/\{(\w+)\}/g, (_, clave: string) => valores[clave] ?? "");
}

function plantilla(texto: string): (valores?: Valores) => string {
  return (valores) => rellenar(texto, valores);
}

export const MSG: Record<MsgKey, (valores?: Valores) => string> = {
  saludo: plantilla(
    "¡Hola! Soy el asistente virtual de la Dra. María Bernarda Pacheco, pediatra en Barranquilla. " +
      "Puedo ayudarte a agendar una consulta y resolver dudas generales sobre el consultorio. " +
      "Por este canal no atiendo temas médicos."
  ),
  consentimiento: plantilla(
    "Para agendar necesito algunos datos administrativos: el nombre de quien agenda, el nombre y la edad " +
      "del paciente y el tipo de atención. Los uso solo para la cita y se eliminan siete días después de la " +
      "consulta. Puedes leer la política de privacidad en https://doctora-maria-bernarda.pages.dev/privacidad. " +
      "¿Aceptas que use tus datos para agendar? Responde SÍ o NO."
  ),
  pregunta_nuevo_o_control: plantilla(
    "¿Es la primera consulta del paciente con la doctora o es un control?"
  ),
  pregunta_acudiente: plantilla(
    "¿Cuál es el nombre de quien agenda? Escribe solo el nombre, sin información médica."
  ),
  pregunta_menor: plantilla("¿Cuál es el nombre del paciente? Escribe solo el nombre."),
  pregunta_edad: plantilla("¿Qué edad tiene {paciente}? Por ejemplo: 8 meses o 3 años."),
  pregunta_tipo: plantilla(
    "¿La consulta será particular, con medicina prepagada o con póliza de salud?"
  ),
  pregunta_franja: plantilla("¿Prefieres una hora en la mañana o en la tarde?"),
  oferta_horas: plantilla(
    "Estas son las horas disponibles:\n{lista}\n" +
      "Responde con el número de la hora que prefieres."
  ),
  confirmacion: plantilla(
    "Tu cita quedó confirmada. Referencia {referencia}.\n" +
      "Fecha y hora: {fecha}.\n" +
      "Dirección: {direccion}.\n" +
      "Por favor lleva el carné de vacunación, los estudios previos si existen y una lista escrita de preguntas.\n" +
      "Si necesitas cancelar o cambiar la cita, escribe CANCELAR {referencia} o REPROGRAMAR {referencia}."
  ),
  reintento_dato: plantilla("No entendí esa respuesta. {pregunta}"),
  aviso_clinico: plantilla(
    "Por este canal no podemos recibir síntomas, diagnósticos, resultados ni documentos médicos. " +
      "Una persona del consultorio te ayudará. Si es una urgencia, acude al servicio de urgencias más cercano."
  ),
  urgencia: plantilla(
    "Si es una urgencia, acude ahora mismo al servicio de urgencias más cercano. " +
      "No esperes respuesta por mensajes."
  ),
  solo_texto: plantilla(
    "Por ahora solo puedo leer mensajes de texto. Por favor escríbeme tu respuesta. " +
      "Recuerda no enviar documentos médicos por este canal."
  ),
  sin_horas: plantilla(
    "No encontré horas disponibles en esa franja. ¿Quieres probar con la otra franja? " +
      "Una persona del consultorio también puede ayudarte."
  ),
  derivado_a_secretaria: plantilla(
    "Listo, una persona del consultorio continuará la conversación contigo."
  ),
  no_se: plantilla("No tengo esa información. Una persona del consultorio te la confirmará."),
  retomar: plantilla("Tenemos una solicitud en curso. Continuemos donde quedamos. {pregunta}"),
  sesion_vencida: plantilla(
    "Ha pasado mucho tiempo desde tu último mensaje, así que empezamos de nuevo para cuidar tus datos."
  ),
  hora_ocupada: plantilla(
    "Esa hora acaba de ocuparse. Estas son otras horas disponibles:\n{lista}\n" +
      "Responde con el número de la hora que prefieres."
  ),
  sin_consentimiento: plantilla(
    "Entendido, no guardo ningún dato. Si cambias de opinión, escríbeme cuando quieras. " +
      "Una persona del consultorio también puede ayudarte."
  ),
};

export interface FaqItem {
  id: string;
  keywords: string[];
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    id: "duracion",
    keywords: ["cuanto dura", "duracion", "cuanto tiempo"],
    answer:
      "Cada consulta dura entre 40 y 45 minutos. La primera consulta suele durar cerca de una hora.",
  },
  {
    id: "llevar",
    keywords: ["llevar", "traer", "carne", "vacunacion"],
    answer:
      "Para la primera consulta lleva el carné de vacunación, los estudios previos si existen y una lista escrita de preguntas.",
  },
  {
    id: "cobertura",
    keywords: ["prepagada", "prepago", "poliza", "particular"],
    answer:
      "La doctora atiende pacientes particulares, de medicina prepagada y con pólizas de salud.",
  },
  {
    id: "horarios",
    keywords: ["horario", "que dias", "cuando atiende", "atienden"],
    answer:
      "La doctora atiende los lunes y miércoles de 2:00 a 6:00 p. m., y los martes y viernes de 8:30 a. m. a 12:30 p. m.",
  },
  {
    id: "ubicacion",
    keywords: ["direccion", "donde queda", "ubicacion", "como llegar"],
    answer:
      "El consultorio está en la Calle 77B n.º 57-141, Centro Empresarial Las Américas 1, Oficina 619, Barranquilla.",
  },
  {
    id: "distancia",
    keywords: ["virtual", "a distancia", "videollamada", "online"],
    answer:
      "Hay consultas a distancia solo para seguimientos y revisión de resultados. La primera consulta y cualquier examen físico son presenciales.",
  },
  {
    id: "embarazo",
    keywords: ["embarazo", "embarazada", "prenatal", "lactancia"],
    answer:
      "La doctora acompaña desde el último trimestre del embarazo: resuelve dudas sobre el nacimiento, la lactancia, el alojamiento conjunto y los primeros días. Hay un equipo especializado en lactancia.",
  },
  {
    id: "edades",
    keywords: ["hasta que edad", "desde que edad", "a que edades"],
    answer: "La doctora atiende desde el último trimestre del embarazo hasta los 18 años.",
  },
  {
    id: "precios",
    keywords: ["precio", "cuanto cuesta", "costo", "tarifa", "valor de la consulta"],
    answer:
      "No tengo información de valores. Una persona del consultorio te la confirmará.",
  },
];

function normalizar(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function matchFaq(text: string): string | null {
  const normal = normalizar(text);
  for (const item of FAQ) {
    if (item.keywords.some((keyword) => normal.includes(keyword))) return item.answer;
  }
  return null;
}
