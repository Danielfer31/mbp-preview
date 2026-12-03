# Analisis Del Material Legado - Pagina WEB

## Proposito Y Autoridad

Este documento resume el contenido encontrado en `C:\Users\USUARIO\Desktop\Pagina WEB`
para apoyar la Fase 0 del proyecto canonico.

El material legado es antecedente y evidencia de descubrimiento. No constituye aprobacion
medica, autorizacion de publicacion, seleccion de proveedores, compromiso comercial ni
decision tecnica vigente. Toda reutilizacion debe aprobarse e incorporarse explicitamente
al repositorio canonico.

Analisis realizado: 2026-06-12.

## Inventario Resumido

| Grupo | Contenido | Lectura |
|---|---|---|
| Prototipo web propio | 4 archivos HTML, sin assets externos | Prototipo estatico navegable y autocontenido |
| Documentos propios | 7 DOCX, 6 PDF, 3 Markdown | Propuestas, cotizaciones, flujos y playbook |
| Generadores | 3 JavaScript, 2 Python | Generan documentos comerciales y diagramas |
| Referencias externas | 478 archivos, aproximadamente 13 MB | Repositorios de habilidades y guias de diseno |
| Dependencias | `node_modules`, paquete `docx` | Utilizado para generar documentos, no para el sitio |

Los repositorios dentro de `referencias/` son material externo de inspiracion. El unico
archivo propio y directamente aplicable en esa carpeta es `pediatric-clinic.DESIGN.md`.

## Duplicados Y Versiones

- `Flujo-Sistema-CentroPediatrico77.pdf` y
  `Flujo-Sistema-CentroPediatrico77-v2.pdf` tienen texto extraido identico.
- `COMO FUNCIONA TU SOLUCION DIGITAL.pdf` y
  `Flujo-Sistema-CentroPediatrico77-v3.pdf` son casi equivalentes.
- `PROPUESTA CENTRO PEDIATRICO.docx` y `Propuesta-CentroPediatrico77.docx` tienen
  contenido practicamente identico.
- `Cotizacion-CentroPediatrico77.docx` y `COTIZACION.docx` son variantes cercanas.
- Las cotizaciones formales y la propuesta directa no son equivalentes: presentan precios,
  plazos y costos operativos incompatibles.

## Conocimiento De Negocio Candidato

### Identidad Y Posicionamiento

- Marca propuesta: **Centro Pediatrico Integral 77**.
- Persona central propuesta: **Dra. Maria Pacheco**, tambien mencionada como
  **Dra. Maria Bernarda Pacheco**.
- Ciudad propuesta: Barranquilla, Colombia.
- Posicionamiento narrativo: pediatria integral, calida, familiar y sin afan.
- Promesa recurrente: escuchar la historia completa del nino antes de prescribir.
- Diferenciadores propuestos: enfoque integral, causa raiz, acompanamiento emocional y
  tiempo real para cada familia.

Todo lo anterior requiere confirmacion de la doctora. La expresion "causa raiz" debe
revisarse para evitar interpretaciones medicas exageradas.

### Publico Candidato

- Padres primerizos y familias con recien nacidos.
- Familias con cuadros respiratorios recurrentes.
- Familias preocupadas por conducta, desarrollo o sueno.
- Familias preocupadas por nutricion, crecimiento o alimentacion.
- Cuidadores que valoran explicaciones claras y atencion sin afan.

### Oferta Medica Candidata

- Consulta pediatrica general o integral.
- Patologia respiratoria.
- Conducta y desarrollo.
- Nutricion pediatrica.
- Atencion al recien nacido.
- Control de crecimiento.
- Programas: `Los Primeros 1.000 Dias`, `Ninos que se Enferman Mucho` y
  `Crecer Bien y Dormir Mejor`.
- Equipo propuesto de tres profesionales: direccion/pediatria integral, neonatologia y
  nutricion pediatrica.

Estos servicios, programas, especialidades y composicion del equipo no estan verificados.

## Contenido Y Diseno Reutilizables

### Voz De Marca

La voz propuesta es calida, serena, profesional, cercana, clara y humana. Debe evitar
lenguaje frio, tecnicismos innecesarios, promesas exageradas e infantilizacion.

Frases candidatas con valor narrativo:

- "Cada nino llega con una historia."
- "Medicina pediatrica con proposito."
- "Consulta sin afan, con tiempo para escuchar."
- "Herramientas reales para padres, no solo diagnosticos."

Cada frase necesita autoria y aprobacion antes de publicarse.

### Sistema Visual

La direccion visual elegida en el proyecto anterior fue `Calido Familiar`, tambien descrita
como `Clinical Warmth` o `Medicina Calida`.

- Paleta candidata: crema calido, sage muted, peach coral, mustard yellow, madera natural,
  blanco nube y texto cafe.
- Tipografias propuestas: Quicksand para display y Nunito para cuerpo.
- Motivos: arbol, mariposas, cubos de juguete, nubes y animales ilustrados.
- Principios: espacio generoso, formas suaves, jerarquia clara y equilibrio entre calidez y
  autoridad medica.
- Riesgo: el exceso de decoracion o movimiento puede afectar rendimiento, accesibilidad y
  la percepcion profesional.

El prototipo HTML demuestra una direccion visual util, pero no cumple por si mismo los
criterios vigentes de contenido aprobado, accesibilidad, rendimiento, privacidad o SEO.

## Datos Candidatos Que Deben Confirmarse

| Dato encontrado | Valor legado | Estado |
|---|---|---|
| Nombre profesional | Dra. Maria Pacheco / Dra. Maria Bernarda Pacheco | Contradictorio |
| Centro | Centro Pediatrico Integral 77 | Pendiente de aprobacion |
| Direccion | Calle 77B #57-141, Oficina 619, Barranquilla | Pendiente de verificacion |
| WhatsApp | Marcador `+57 XXX XXX XXXX` | Incompleto |
| Horario | Lun-Vie 7:00-18:00; Sab 8:00-13:00 | Pendiente de verificacion |
| Convenios | Sura, Sanitas, Compensar | Pendiente de verificacion |
| Experiencia | Mas de 15 anos / 2.500+ familias | No verificable con estos archivos |
| Credenciales | Pediatria, respiratorio, conducta y desarrollo | Pendiente de evidencia |
| Equipo | Tres pediatras especializadas | Dos perfiles usan `[Nombre]` |
| Fotografias | Referenciadas, pero no encontradas en el prototipo | Faltantes |

## Arquitectura Y Operacion Propuestas En El Legado

El proyecto anterior propuso un sitio estatico y un sistema automatizado de WhatsApp:

- Sitio web servido por Netlify o Vercel.
- Formulario de contacto mediante Netlify Forms.
- WhatsApp Business API con WATI o Meta Cloud API.
- Bot alojado en Railway o Render.
- Agenda y registro de citas en Google Calendar.
- Confirmaciones, recordatorios y panel para secretaria.

Esta arquitectura queda reemplazada como decision operativa. En el proyecto vigente:

- El MVP es un sitio publico estatico con contacto humano.
- No se almacenan solicitudes ni motivos de consulta.
- Agenda, dashboard, WhatsApp automatizado e IA estan diferidos.
- Cloudflare Pages es la preferencia pendiente de validacion.

## Contradicciones Y Riesgos Detectados

### Riesgos De Contenido Medico

- El prototipo presenta como hechos credenciales, subespecializaciones, anos de experiencia,
  estadisticas, servicios y programas sin evidencia verificable.
- Se mencionan TDAH, ansiedad, inmunodeficiencias, obesidad, alergias y enfermedades
  cronicas en mensajes comerciales. Deben revisarse y aprobarse medicamente.
- La promesa de "urgencias WhatsApp 24 horas" puede inducir a usar un canal administrativo
  para emergencias.
- La expresion "respuesta en menos de 2 horas" crea una expectativa operativa no confirmada.

### Riesgos De Privacidad Y Operacion

- El flujo propuesto pide el motivo de consulta y automatiza conversaciones con pacientes.
  Esto contradice la minimizacion de datos del MVP vigente.
- El formulario legado no incluye advertencias suficientes para evitar sintomas o documentos.
- Se promete atencion automatica 24/7 y resolucion tecnica el mismo dia sin responsables,
  capacidad ni acuerdos operativos demostrados.
- No existe evidencia de consentimiento, retencion, eliminacion, mapa de datos o revision
  juridica para la automatizacion propuesta.

### Riesgos Comerciales Y Tecnicos

- Una propuesta ofrece web y agente de WhatsApp por COP 1.000.000 en tres semanas.
- Otras cotizaciones estiman COP 8.000.000 a 10.000.000 y entre tres y seis semanas.
- Los costos mensuales y proveedores cambian entre documentos.
- Las tarifas, limites y afirmaciones sobre proveedores son historicas y deben verificarse
  en fuentes oficiales antes de cualquier decision.
- El prototipo es HTML monolitico, no tiene pruebas y el `package.json` declara que no
  existen pruebas.

## Recomendacion De Transferencia

### Reutilizar Como Candidato

- El concepto de marca calida, familiar y profesional.
- La paleta y motivos visuales como punto de partida para validacion.
- La estructura informativa: inicio, enfoque, equipo, servicios, programas y contacto.
- El mapa de audiencias y necesidades emocionales.
- Las frases narrativas fuertes, sujetas a autoria y aprobacion.
- La idea de CTA hacia WhatsApp humano, con canal alternativo y advertencias.

### No Heredar Sin Nueva Decision

- Credenciales, estadisticas, servicios, programas, convenios, horarios y direccion.
- Promesas de urgencias, respuesta, disponibilidad o resultados.
- Formulario que reciba datos personales o clinicos.
- Bot, agenda, Google Calendar, WATI, Railway, Netlify Forms o cualquier automatizacion.
- Precios, plazos, garantias o compromisos comerciales de las propuestas anteriores.

## Preguntas Humanas Prioritarias

1. Cual es el nombre profesional y legal correcto de la doctora?
2. Existe y se usara la marca Centro Pediatrico Integral 77?
3. Cuales credenciales, servicios y programas pueden publicarse con evidencia?
4. La direccion, horarios y convenios encontrados siguen vigentes?
5. Quienes integran realmente el equipo y que informacion puede publicarse?
6. La direccion visual `Calido Familiar` sigue aprobada?
7. Cual es el WhatsApp oficial, el canal alternativo y el procedimiento para urgencias?
8. Quien responde contactos y que tiempo de respuesta puede prometerse?
9. Existen fotografias autorizadas del consultorio y del equipo?
10. Alguna propuesta comercial anterior fue aceptada o genero compromisos vigentes?

