# Registro De Placeholders Del MVP

## Regla

Los datos pendientes no se inventan. Durante desarrollo y revision local se representan
mediante identificadores visibles y verificables. Produccion falla si queda cualquier
placeholder marcado como bloqueante.

## Comportamiento Seguro

- Los datos de contacto inexistentes muestran `Informacion disponible proximamente`.
- Los CTA sin destino real aparecen deshabilitados y no abren enlaces ficticios.
- Las secciones medicas sin descripcion aprobada muestran solo el nombre confirmado.
- Las credenciales sin evidencia no se presentan como verificadas.
- Ningun placeholder solicita datos al visitante.

## Placeholders

| ID | Campo | Valor de desarrollo | Bloquea produccion |
|---|---|---|---|
| PH-PROFESSIONAL-TITLE | Denominacion exacta del titulo | Especialidad en Medicina Pediatrica | Si |
| PH-PROFESSIONAL-REGISTRY | Registro profesional | Credencial pendiente de verificacion | Si |
| PH-PUBLIC-NAME | Forma corta del nombre | Dra. Maria Bernarlda Pacheco Martelo | No |
| PH-SERVICE-DESCRIPTIONS | Descripciones y alcances medicos | Mostrar solo nombres confirmados | Si |
| PH-SPECIAL-PROGRAM-NAMES | Nombres de programas especiales | Programas pediatricos especiales | Si |
| PH-AGE-RANGE | Edades atendidas | Informacion disponible proximamente | Si |
| PH-CARE-MODALITY | Presencial, virtual o ambas | Informacion disponible proximamente | Si |
| PH-CITY | Ciudad | Barranquilla, pendiente de confirmacion final | Si |
| PH-ADDRESS | Direccion o sedes | Informacion disponible proximamente | Si |
| PH-PUBLIC-HOURS | Horario publico | Horario pendiente de confirmacion | Si |
| PH-PHONE | Telefono | CTA deshabilitado | Si |
| PH-EMAIL | Correo | CTA deshabilitado | Si |
| PH-WHATSAPP | WhatsApp | CTA deshabilitado | Si |
| PH-ALTERNATE-CHANNEL | Canal alternativo | Informacion disponible proximamente | Si |
| PH-BRAND-NAME | Nombre comercial | Sitio profesional de la doctora | No |
| PH-LOGO | Logotipo | Monograma tipografico temporal | No |
| PH-PHOTOS | Fotografias autorizadas | Composicion grafica sin fotos personales | No |
| PH-FAQ | Preguntas frecuentes | Seccion omitida | No |
| PH-ARTICLES | Articulos iniciales | Seccion omitida | No |
| PH-CLINICAL-MESSAGE-PROCEDURE | Procedimiento ante mensajes clinicos | Texto preventivo sin gestion clinica | Si |
| PH-EMERGENCY-PROCEDURE | Procedimiento ante urgencias | Dirigir a servicios de emergencia locales sin triage | Si |
| PH-PRIVACY-OWNER | Responsable de privacidad | No publicar datos ni formularios | Si |
| PH-OPERATIONS-OWNER | Responsable operativo | No prometer tiempos de respuesta | Si |
| PH-PRODUCTION-APPROVER | Aprobador de produccion | Doctora, privacidad y tecnico por confirmar | Si |
| PH-LEGAL-REVIEW | Revision juridica | Revision pendiente | Si |
| PH-DOMAIN | Dominio | URL local o de preview | Si |
| PH-ANNUAL-BUDGET | Presupuesto anual | No activar servicios pagos | Si |

## Dato Recibido Por Confirmar

Se recibio el texto `8pm- 6pm` el 2026-06-13. Se conserva como respuesta original, pero no
se interpreta ni publica porque el orden puede representar un error o un horario nocturno.

