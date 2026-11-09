# Bot de agendamiento por WhatsApp — Dra. María Bernarda Pacheco

Fecha: 2026-11-09. Estado: borrador para aprobación.
Convención: **[Decidido]** lo dijo el usuario. **[Mi decisión]** la tomé yo y se puede cambiar. **[Por confirmar]** depende de algo que aún no se ha verificado.

## 1. Intención y por qué

El consultorio de pediatría de la Dra. María Bernarda Pacheco (Barranquilla) ya publica su información en https://doctora-maria-bernarda.pages.dev/. Hoy la página tiene un formulario que termina en "Continuar por WhatsApp" y la secretaria coordina todo a mano.

Se quiere que el WhatsApp del consultorio, +57 324 336 3349, **conduzca todo el proceso de agendamiento** como una conversación: que recoja los datos, ofrezca horas reales, deje la cita agendada y responda las dudas típicas de un consultorio, con respuestas profundas y sin errores. La secretaria deja de coordinar cada cita y pasa a supervisar.

Éxito: un paciente nuevo escribe, termina con una cita en el calendario y un mensaje de confirmación correcto, sin intervención de la secretaria salvo que ella decida cancelar.

## 2. Metas, no metas y antimetas

**Metas**
- Conversación guiada de agendamiento de principio a fin. [Decidido]
- Respuestas a preguntas frecuentes del consultorio, más profundas que una respuesta de una línea, basadas en el contenido de la página. [Decidido]
- Registro estructurado de cada solicitud (la "ficha") y cita creada en Google Calendar. [Decidido]

**No metas**
- No da consejo médico, no interpreta síntomas, resultados ni documentos. La página ya lo prohíbe. [Decidido]
- No cobra ni informa precios (la página no publica precios). [Mi decisión]
- No agenda consultas a distancia: solo presenciales; el seguimiento a distancia lo coordina la secretaria. [Mi decisión, según la página]

**Antimetas (lo que haría fracasar el proyecto aunque funcione técnicamente)** [Decidido por el usuario]
1. Respuestas que no responden lo que se preguntó.
2. Errores de ortografía o redacción.
3. Perder el contexto de la conversación a mitad del proceso.
4. Olvidar datos que el paciente ya dio.
5. Errores de programación: citas mal agendadas, dobles reservas, horas fuera del horario.

## 3. Datos del consultorio (fuente: la página, revisada el 2026-11-09)

- Pediatría integral, desde el último trimestre del embarazo hasta los 18 años, más de 30 años de experiencia.
- Dirección: Calle 77B n.º 57-141, Centro Empresarial Las Américas 1, Oficina 619, Barranquilla.
- Horario: lunes 2:00–6:00 p.m.; martes 8:30 a.m.–12:30 p.m.; miércoles 2:00–6:00 p.m.; viernes 8:30 a.m.–12:30 p.m. Jueves, sábado y domingo no hay consulta.
- Duración: 40–45 min; la primera consulta, cerca de 1 hora.
- Pacientes: particulares, medicina prepagada y pólizas de salud.
- Presencial; a distancia solo para seguimientos y resultados. La primera consulta y todo examen físico son presenciales.
- Llevar: carné de vacunación, estudios previos, preguntas escritas.
- Urgencia: ir al servicio de urgencias más cercano.
- No se publican: precios, métodos de pago, correo ni otro teléfono.
- Servicios: prevención y atención desde el embarazo, primeros días de vida, crecimiento y desarrollo, alimentación y nutrición, sueño, intestino y microbiota, crianza respetuosa, acompañamiento familiar.

## 4. Comportamiento acordado

1. El paciente escribe al WhatsApp del consultorio. El bot saluda y presenta a la doctora.
2. Pregunta si es paciente nuevo o de control.
3. Recoge: nombre de quien agenda, nombre y edad del paciente, tipo de paciente (particular, prepagada o póliza) y franja preferida (mañana o tarde). [Decidido]
4. Lee el calendario y ofrece unas 3 horas libres reales dentro del horario. [Decidido]
5. El paciente elige y la cita queda **confirmada al instante** en Google Calendar. [Decidido]
6. El paciente recibe confirmación completa: fecha, hora, dirección, qué llevar. [Decidido]
7. La secretaria recibe la ficha y tiene **2 horas para cancelar**. Si no hace nada, la cita queda firme. [Decidido]
8. Si ella cancela, el bot avisa al paciente y le ofrece otra hora. [Decidido]
9. El paciente puede reagendar o cancelar escribiendo al bot. [Decidido]
10. Si escribe síntomas, resultados o documentos, el bot responde con el aviso de la página y, si parece urgente, lo manda a urgencias. [Decidido]

## 5. Cómo se construye

**Plataforma: código propio** con la API oficial de WhatsApp de Meta, la API de Google Calendar y alojamiento en Cloudflare, igual que la página. [Por confirmar: el usuario aún no eligió entre código propio y herramienta sin código; mi recomendación es código propio.]

**Mismo número con coexistencia** (la secretaria sigue usando su app de WhatsApp Business en el celular). [Decidido en dirección; **por confirmar** que Meta lo acepte para este número en Colombia. Ningún documento oficial lo confirma ni lo descarta; la prueba es intentar la conexión.]
- Consecuencias que se aceptan: listas de difusión quedan solo lectura, grupos no se sincronizan, mensajes temporales y de una sola vista se desactivan, chats y contactos se sincronizan una sola vez. La secretaria usa solo el celular, así que no pierde WhatsApp Web.
- Si Meta rechaza el número, el plan B es un número nuevo solo para el bot.

**Estado de Meta hoy:** el número ya aparece en el Administrador de WhatsApp de la cuenta "Dra María B Pacheco Dr Edilberto Imitola", identificador de número 390768904130418, con perfil, logo y dirección. Falta sitio web, y el nombre visible incluye "Dr Edilberto Imitola", que hay que revisar.

## 6. Decisiones de diseño para cumplir las antimetas [Mi decisión]

El riesgo mayor es que un modelo de lenguaje "improvise". Por eso:

- **El flujo de agendamiento es una máquina de estados escrita en código**, no una conversación libre. Cada paso sabe qué dato falta y qué sigue. Así nunca pierde el contexto, no olvida datos ya dados y no inventa horas.
- **Todo dato recibido se guarda en la ficha de inmediato**, ligada al número del paciente, antes de pasar al siguiente paso. Si la conversación se corta y vuelve horas después, retoma donde quedó o pregunta si quiere continuar.
- **Las horas ofrecidas salen solo del calendario** y se vuelven a comprobar justo antes de crear la cita. Si la hora se ocupó mientras el paciente decidía, el bot ofrece otra. Nunca crea una cita fuera de los horarios publicados ni encima de otra.
- **Los mensajes del flujo son plantillas fijas, redactadas y revisadas** en español colombiano, con ortografía verificada. No las genera el modelo cada vez.
- **Las preguntas frecuentes se responden con textos curados** basados en el contenido de la página. Un modelo de lenguaje, si se usa, solo elige y adapta esos textos, nunca responde de memoria ni sobre temas médicos. Si no encuentra respuesta, el bot lo dice y pasa la conversación a la secretaria.
- **Entrega a la secretaria:** si el paciente pide hablar con una persona, o si la secretaria escribe en esa conversación desde su app, el bot deja de responder en ese chat.

## 7. Aviso y cancelación por la secretaria [Mi decisión, por confirmar en la construcción]

Con el mismo número, el bot no puede "escribirle" a la secretaria por WhatsApp. Se propone: cada cita se crea en Google Calendar con la ficha en la descripción y la secretaria como invitada, de modo que le llega la notificación al celular. Para cancelar, elimina la cita en el calendario; el bot detecta el cambio, avisa al paciente y le ofrece otra hora. Hay que comprobar durante la construcción que Google Calendar permite detectar eso de forma fiable.

## 8. Reglas de agenda [Mi decisión, a confirmar con la doctora]

- Primera consulta bloquea 60 min; control 45 min.
- Se ofrecen horas hasta 30 días adelante y con al menos 2 horas de anticipación.
- Se respetan todos los eventos ya existentes en el calendario de la doctora.
- Zona horaria: America/Bogota.
- Si no hay horas libres en la franja preferida, ofrece la otra franja y, si tampoco, pasa a la secretaria.

## 9. Privacidad y datos

- Los datos son de menores de edad y de salud en sentido amplio; se aplica la Ley 1581 de 2012 (habeas data). [Mi decisión]
- El bot pide aceptación de la política de privacidad del sitio (/privacidad) antes de recoger datos. [Mi decisión]
- Se guarda lo mínimo: nombre de quien agenda, nombre y edad del paciente, tipo de paciente, franja, hora de la cita y número de teléfono. Nunca síntomas ni documentos. [Mi decisión]
- Definir cuánto tiempo se conservan los datos. [Por confirmar con la doctora]
- Claves y tokens de Meta, Google y Cloudflare los crea el responsable de la cuenta y se guardan como secretos del servicio, no en el código.

## 10. Cómo se comprueba que funciona

- Pruebas automáticas del flujo completo con conversaciones simuladas: camino feliz, paciente que cambia de idea, que se va y vuelve, que escribe fuera de orden, que da un dato mal.
- Pruebas de agenda: dos pacientes eligiendo la misma hora a la vez, horarios fuera de rango, eventos ya existentes, cancelación por la secretaria.
- Revisión ortográfica de todas las plantillas por una persona antes de salir.
- Fase de prueba con números de la familia o del equipo antes de abrirlo al público.

## 11. Pendientes que solo el usuario o la doctora pueden resolver

1. Confirmar código propio frente a herramienta sin código.
2. Resultado del intento de coexistencia con Meta para +57 324 336 3349.
3. Revisar el nombre visible de la cuenta ("Dr Edilberto Imitola") y confirmar el sitio web del perfil.
4. Confirmar duraciones, anticipación mínima y límite de 30 días con la doctora.
5. Definir cuánto tiempo se conservan los datos.
6. Dar acceso a la cuenta de Google Calendar de la doctora y a Cloudflare.

## 12. Lo que se deja al constructor

Estructura del código, base de datos para las fichas, plataforma de pruebas, redacción exacta de las plantillas y cómo detectar cambios en el calendario, siempre respetando las secciones 2 y 6.
