import { describe, expect, it } from "vitest";
import { FAQ, MSG, matchFaq, type MsgKey } from "../src/whatsapp/messages";

const VALORES = {
  lista: "1. 2:00 p. m.\n2. 2:45 p. m.\n3. 3:30 p. m.",
  referencia: "ABC123",
  fecha: "lunes 16 de noviembre, 14:00",
  direccion: "Calle 77B n.º 57-141, Oficina 619",
  paciente: "Mateo",
  pregunta: "¿Qué edad tiene Mateo?",
};

describe("plantillas", () => {
  it("ninguna_plantilla_deja_llaves_sin_reemplazar", () => {
    for (const key of Object.keys(MSG) as MsgKey[]) {
      const texto = MSG[key](VALORES);
      expect(texto, key).not.toMatch(/[{}]/);
      expect(texto.trim().length, key).toBeGreaterThan(0);
    }
  });

  it("confirmacion_incluye_fecha_referencia_direccion_y_que_llevar", () => {
    const texto = MSG.confirmacion(VALORES);
    expect(texto).toContain("ABC123");
    expect(texto).toContain("lunes 16 de noviembre, 14:00");
    expect(texto).toContain("Calle 77B n.º 57-141");
    expect(texto).toContain("carné de vacunación");
    expect(texto).toContain("CANCELAR ABC123");
  });

  it("aviso_clinico_menciona_urgencias_y_no_enviar_documentos", () => {
    const texto = MSG.aviso_clinico();
    expect(texto).toContain("urgencias");
    expect(texto).toContain("documentos");
  });

  it("consentimiento_menciona_privacidad_y_eliminacion_a_los_siete_dias", () => {
    const texto = MSG.consentimiento();
    expect(texto).toContain("privacidad");
    expect(texto).toContain("siete días");
  });

  it("la_oferta_de_horas_incluye_la_lista", () => {
    expect(MSG.oferta_horas(VALORES)).toContain("3. 3:30 p. m.");
  });
});

describe("preguntas frecuentes", () => {
  it("faq_responde_duracion_40_a_45_y_primera_1_hora", () => {
    const respuesta = matchFaq("¿Cuánto dura la consulta?");
    expect(respuesta).toContain("40 y 45 minutos");
    expect(respuesta).toContain("una hora");
  });

  it("faq_responde_que_llevar", () => {
    expect(matchFaq("¿Qué debo llevar a la primera cita?")).toContain("carné de vacunación");
  });

  it("faq_responde_prepagada_y_poliza", () => {
    const respuesta = matchFaq("¿Atienden con prepagada?");
    expect(respuesta).toContain("medicina prepagada");
    expect(respuesta).toContain("pólizas");
  });

  it("faq_responde_horarios_confirmados", () => {
    const respuesta = matchFaq("¿Qué horario tiene la doctora?") ?? "";
    expect(respuesta).toContain("lunes y miércoles de 2:00 a 6:00 p. m.");
    expect(respuesta).toContain("martes y viernes de 8:30 a. m. a 12:30 p. m.");
  });

  it("faq_responde_direccion", () => {
    expect(matchFaq("¿Dónde queda el consultorio?")).toContain("Calle 77B n.º 57-141");
  });

  it("faq_responde_consulta_a_distancia", () => {
    expect(matchFaq("¿Hay consultas virtuales?")).toContain("primera consulta");
  });

  it("faq_no_inventa_precios", () => {
    const respuesta = matchFaq("¿Cuánto cuesta la consulta?") ?? "";
    expect(respuesta).not.toMatch(/\$|\d{3}/);
    expect(respuesta).toContain("persona del consultorio");
  });

  it("faq_sin_coincidencia_devuelve_null", () => {
    expect(matchFaq("me gusta el helado")).toBeNull();
  });

  it("cada_pregunta_frecuente_tiene_palabras_clave_y_respuesta", () => {
    for (const item of FAQ) {
      expect(item.keywords.length, item.id).toBeGreaterThan(0);
      expect(item.answer.trim().length, item.id).toBeGreaterThan(0);
    }
  });
});
