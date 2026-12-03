# Mapa De Datos Del MVP Publico

## Regla

El MVP publica informacion profesional y deriva el contacto a canales humanos. No contiene
formularios, cuentas, agenda, cookies propias, base de datos ni almacenamiento de visitantes.

## Flujo

```text
Doctora -> contenido aprobado -> repositorio Git -> build Astro -> hosting estatico
Visitante -> navegador -> archivos publicos del hosting
Visitante -> CTA de contacto -> aplicacion externa elegida por el visitante
```

## Datos Publicados

- Nombre profesional aprobado.
- Especialidad, experiencia y servicios aprobados.
- Ubicacion, horarios y canales aprobados.
- Imagenes con autorizacion documentada.

## Datos Del Visitante

El sitio no solicita ni almacena nombre, telefono, correo, sintomas, diagnosticos,
documentos medicos ni conversaciones. El proveedor de hosting procesa datos tecnicos
necesarios para entregar archivos; sus terminos deben revisarse antes de produccion.

## Sistemas Excluidos

- Formularios y almacenamiento de solicitudes.
- Agenda y reservas.
- WhatsApp automatizado.
- Analitica en el lanzamiento inicial.
- Publicidad, pixeles y perfiles de visitantes.

## Cambio Que Obliga A Revision

Cualquier formulario, analitica, agenda, mensajeria automatizada o almacenamiento requiere
actualizar este mapa y obtener aprobacion de privacidad antes de implementarse.

