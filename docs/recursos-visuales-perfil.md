# Inventario De Recursos Visuales - Perfil

Fecha: 2026-06-17

## 1. Validacion De Entrada

| Dato | Resultado | Estado | Impacto en el inventario |
|---|---|---|---|
| Pagina | Perfil profesional | Disponible | Alcance confirmado para una sola pagina. |
| Ruta | `/perfil` | Disponible | Ruta conservada del mapa estructural. |
| Imagen escritorio | `IMG-03` | Disponible | Captura identificada como `Bocetos/609b6a56-3053-4b2e-8848-45cc43e5958a.png`. |
| Imagen movil | `IMG-06` | Disponible | Captura identificada como `Bocetos/d3a9a66a-44e5-470a-ad3f-18801a5c4823.png`. |
| Secciones | `PERFIL-SEC-01` a `PERFIL-SEC-07` | Disponible | Se analizan header, hero/presentacion, experiencia, principios, credenciales/enfoque, contacto y footer. |
| Componentes principales | Header, ProfessionalHero, ProfessionalPortrait, CredentialItem, ValueCard, ContactCTA, Footer | Disponible | Se relacionan recursos con componentes. |
| Reglas responsive del Modulo 6 | No entregadas con IDs formales | Parcial | Se registran reglas observadas como `PERFIL-RSP-OBS-*`, sin tratarlas como IDs canonicos. |
| Archivos originales de recursos | No confirmados | No verificable | Ningun recurso se marca como archivo maestro disponible. |
| Derechos de fotografias o ilustraciones | No confirmados | No verificable | Requieren validacion antes de produccion. |
| Footer movil completo | Parcial | Parcial | `IMG-06` muestra aviso inferior parcial, no el footer completo con columnas. |

Alcance aplicado: se analizan solo recursos visuales. No se evalua el contenido editorial salvo el texto integrado en marca, badges o recursos graficos.

## 2. Recorrido Visual

### `PERFIL-SEC-01` - Header

- Logo horizontal con isotipo organico y texto de marca.
- Navegacion desktop con estado activo en "Perfil".
- CTA "Agendar cita" con icono de calendario en escritorio.
- En movil, el header se reduce a logo grande a la izquierda y menu hamburguesa a la derecha.
- No se ve menu movil abierto.

### `PERFIL-SEC-02` - Presentacion profesional

- Fondo lavanda claro.
- Patron organico lineal derivado del isotipo, visible como decoracion de esquina.
- Retrato profesional aparente: composicion de ambiente interior con una silueta lineal blanca de doctora sobre fondo fotografico o renderizado.
- En escritorio, el bloque visual esta centrado entre texto y credenciales.
- En movil, el retrato baja dentro del hero y se recorta como tarjeta rectangular redondeada.

### `PERFIL-SEC-03` - Perfil y experiencia

- Credenciales en tarjetas con iconos circulares: especialidad, registro profesional, experiencia y modalidad de atencion.
- Badges de estado visual: "Informacion pendiente de validacion", "PENDIENTE" y "VERIFICABLE".
- En desktop son cuatro tarjetas en grilla 2x2 al costado derecho; en movil son tarjetas horizontales apiladas.

### `PERFIL-SEC-04` - Principios de atencion

- Banda crema/sage suave con patron organico tenue.
- Cuatro iconos de valores: escudo/corazon, loto/hojas, estrella, grupo familiar.
- Desktop usa una fila horizontal con divisores finos.
- Movil usa una grilla 2x2 de cards internas blancas.

### `PERFIL-SEC-05` - Credenciales / enfoque

- En desktop se presenta como linea de tiempo horizontal con cinco iconos circulares y linea conectora.
- En movil se compacta en una tarjeta de enfoque con icono principal de planta y una fila horizontal de cuatro hitos visibles.
- Iconos observados: infancia, crecimiento/desarrollo, prevencion/habitos, orientacion a familias y seguimiento continuo.
- El quinto hito de escritorio no aparece completo en movil.

### `PERFIL-SEC-06` - Contacto

- Banda teal con icono de escudo/candado, canales de contacto e iconos de telefono, WhatsApp y correo en desktop.
- En movil se simplifica: icono de escudo/candado, texto y boton "Ver contacto".
- Decoracion organica lineal sobre la derecha de la banda.

### `PERFIL-SEC-07` - Footer

- En desktop aparece footer completo con fondo oliva oscuro, logo, texto de marca, navegacion, informacion legal, aviso importante, icono de escudo, copyright y forma organica lineal.
- En movil, la captura solo muestra una franja inferior de aviso sobre fondo oliva oscuro; no confirma el footer completo.

## 3. Inventario Preliminar

| ID | Recurso | Categoria | Pagina | Seccion | Componente | Cantidad visible | Certeza |
|---|---|---|---|---|---|---|---|
| `AST-LOGO-001` | Imagotipo MBP horizontal | LOGO | Perfil | SEC-01, SEC-07 | Header, Footer | Varias instancias | Alto |
| `AST-LOGO-002` | Isotipo organico de cuatro petalos | LOGO | Perfil | SEC-01, SEC-02, SEC-07 | Header, ProfessionalPortrait, Footer | Varias instancias y decoraciones | Alto |
| `AST-PHOTO-001` | Composicion de retrato profesional con silueta | PHOTO | Perfil | SEC-02 | ProfessionalPortrait | 1 recurso con recorte responsive | Alto |
| `AST-BG-001` | Fondo lavanda del hero | BG | Perfil | SEC-02 | ProfessionalHero | 1 fondo | Alto |
| `AST-BG-002` | Fondo crema/sage de principios | BG | Perfil | SEC-04 | ValueCard group | 1 fondo | Alto |
| `AST-BG-003` | Banda teal de contacto | BG | Perfil | SEC-06 | ContactCTA | 1 fondo | Alto |
| `AST-BG-004` | Fondo oliva oscuro de footer/aviso inferior | BG | Perfil | SEC-07 | Footer | 1 fondo | Alto |
| `AST-SHAPE-001` | Patron organico lineal de petalos | SHAPE | Perfil | SEC-02, SEC-04, SEC-06, SEC-07 | Hero, ValueCard, ContactCTA, Footer | Varias instancias | Alto |
| `AST-SHAPE-002` | Mascara rectangular redondeada del retrato | SHAPE | Perfil | SEC-02 | ProfessionalPortrait | 1 variante desktop/movil | Alto |
| `AST-SHAPE-003` | Linea de tiempo del enfoque | SHAPE | Perfil | SEC-05 | ProfessionalHero / enfoque | 1 desktop, simplificada en movil | Alto |
| `AST-BADGE-001` | Badges de validacion de credenciales | BADGE | Perfil | SEC-03 | CredentialItem | 4 desktop, 4 movil | Alto |
| `AST-ICON-001` | Menu hamburguesa | ICON | Perfil | SEC-01 | Header | 1 movil | Alto |
| `AST-ICON-002` | Calendario de CTA agenda | ICON | Perfil | SEC-01 | Header | 1 desktop | Alto |
| `AST-ICON-003` | Birrete / especialidad | ICON | Perfil | SEC-03 | CredentialItem | 1 | Alto |
| `AST-ICON-004` | Tarjeta ID / registro | ICON | Perfil | SEC-03 | CredentialItem | 1 | Alto |
| `AST-ICON-005` | Maletin / experiencia | ICON | Perfil | SEC-03 | CredentialItem | 1 | Alto |
| `AST-ICON-006` | Grupo / modalidad | ICON | Perfil | SEC-03 | CredentialItem | 1 | Alto |
| `AST-ICON-007` | Escudo con corazon / confianza | ICON | Perfil | SEC-04 | ValueCard | 1 | Alto |
| `AST-ICON-008` | Loto / tranquilidad | ICON | Perfil | SEC-04 | ValueCard | 1 | Alto |
| `AST-ICON-009` | Estrella / profesionalismo | ICON | Perfil | SEC-04 | ValueCard | 1 | Alto |
| `AST-ICON-010` | Grupo familiar / acompanamiento | ICON | Perfil | SEC-04 | ValueCard | 1 | Alto |
| `AST-ICON-011` | Planta / enfoque | ICON | Perfil | SEC-05 | Enfoque | 1 movil principal | Alto |
| `AST-ICON-012` | Infancia temprana | ICON | Perfil | SEC-05 | Enfoque | 1 desktop y 1 movil | Alto |
| `AST-ICON-013` | Crecimiento/desarrollo | ICON | Perfil | SEC-05 | Enfoque | 1 desktop y 1 movil | Alto |
| `AST-ICON-014` | Corazon / prevencion | ICON | Perfil | SEC-05 | Enfoque | 1 desktop y 1 movil | Alto |
| `AST-ICON-015` | Persona u orientacion / seguimiento | ICON | Perfil | SEC-05 | Enfoque | Familia de 2 variantes | Medio |
| `AST-ICON-016` | Escudo/candado contacto seguro | ICON | Perfil | SEC-06, SEC-07 | ContactCTA, Footer | 1-2 instancias | Alto |
| `AST-ICON-017` | Telefono | ICON | Perfil | SEC-06 | ContactCTA | 1 desktop | Alto |
| `AST-ICON-018` | WhatsApp | ICON | Perfil | SEC-06 | ContactCTA | 1 desktop | Alto |
| `AST-ICON-019` | Correo | ICON | Perfil | SEC-06 | ContactCTA | 1 desktop | Alto |
| `AST-ICON-020` | Flecha derecha | ICON | Perfil | SEC-06 | ContactCTA | 1 desktop, 1 movil | Alto |
| `AST-ICON-021` | Instagram | SOCIAL | Perfil | SEC-07 | Footer | 1 desktop | Alto |
| `AST-ICON-022` | Facebook | SOCIAL | Perfil | SEC-07 | Footer | 1 desktop | Alto |

## 4. Clasificacion Funcional

| Recurso | Funcion principal | Funcion secundaria | Esencial | Puede omitirse | Evidencia |
|---|---|---|---|---|---|
| `AST-LOGO-001` | Identidad | Navegacion | Si | No | Marca en header y footer. |
| `AST-LOGO-002` | Identidad | Patron decorativo | Si | No como marca; si como decoracion | Isotipo en logo, marco del retrato y fondos. |
| `AST-PHOTO-001` | Contenido | Confianza profesional | Probable | No determinado | Elemento visual dominante del hero. |
| `AST-ICON-003` a `AST-ICON-006` | Apoyo semantico | Estado de credencial | Probable | No determinado | Iconos identifican cada credencial. |
| `AST-ICON-007` a `AST-ICON-010` | Apoyo semantico | Ritmo visual | Probable | Podrian omitirse con perdida de escaneo | Iconos de principios. |
| `AST-ICON-016` a `AST-ICON-020` | Funcional | Seguridad/contacto | Si | No para iconos funcionales criticos | Banda CTA. |
| `AST-SHAPE-001` | Decorativo | Identidad | No | Si | Patron de marca de baja opacidad. |
| `AST-BADGE-001` | Informativo | Estado editorial | Si mientras existan pendientes | No | Badges comunican validacion pendiente. |

## 5. Fichas Consolidadas De Recursos

### `AST-LOGO-001` - Imagotipo MBP horizontal

- Categoria: logotipo.
- Funcion: identidad y navegacion.
- Ubicaciones: `PERFIL-SEC-01` Header; `PERFIL-SEC-07` Footer.
- Descripcion visual: isotipo de cuatro petalos a la izquierda y texto "Maria Bernarda Pacheco / Pediatria" con tracking amplio.
- Estado: visible en boceto, archivo maestro no confirmado.
- Accion requerida: localizar archivo vectorial o exportar desde diseno; validar version horizontal y version sobre fondo oscuro.
- Formato recomendado: maestro SVG; web SVG; PNG solo como fallback.
- Fondo/transparencia: requiere transparencia.
- Variantes: clara/oscura, horizontal, compacta y favicon derivado.
- Tratamiento desktop: header en fila horizontal; footer con lockup mayor sobre oliva.
- Tratamiento movil: header con logo mas alto y hamburguesa; footer completo no confirmado.
- Derechos/permisos: propiedad de marca no confirmada en archivos; requiere validacion de marca.
- Texto integrado: nombre de marca y especialidad; no separar si forma parte del lockup.
- Riesgos: rasterizacion, proporciones distintas entre header/footer, falta de archivo maestro.
- Prioridad: critica.
- Certeza: alto.

### `AST-LOGO-002` - Isotipo organico

- Categoria: logotipo / patron de marca.
- Funcion: identidad, decoracion y firma visual.
- Ubicaciones: logo, cuadro dentro del retrato, patrones de hero, principios, contacto y footer.
- Descripcion visual: cuatro lobulos/petalos organicos en cuadrantes, colores lavanda, sage, teal y oliva en version principal; versiones lineales tono sobre tono como decoracion.
- Estado: visible en boceto; archivo maestro no confirmado.
- Accion requerida: solicitar SVG maestro, variantes cromaticas y version monocromatica.
- Formato recomendado: SVG para identidad; CSS/SVG pattern para decoracion.
- Fondo/transparencia: transparente en logo; tono sobre tono en patron.
- Variantes necesarias: favicon, monocromatica, clara, oscura, patron lineal.
- Riesgos: distorsion si se recrea desde captura; uso decorativo excesivo en movil.
- Prioridad: critica.
- Certeza: alto.

### `AST-PHOTO-001` - Retrato profesional con silueta lineal

- Categoria: fotografia/retrato compuesto.
- Funcion: contenido y confianza profesional.
- Ubicaciones: `PERFIL-SEC-02`, componente `ProfessionalPortrait`, desktop y movil.
- Descripcion visual: escena interior calida con silla, mueble, planta, cuadro con isotipo y una silueta femenina lineal blanca superpuesta. No se confirma si el fondo es fotografia, render o imagen provisional.
- Estado: visible solo en boceto; original no confirmado; derechos no confirmados.
- Accion requerida: solicitar archivo original o producir retrato profesional definitivo; confirmar si la silueta es placeholder o direccion visual final; validar permisos.
- Formato recomendado: maestro no determinado; web WebP/AVIF/JPEG para fondo fotografico; silueta preferible como SVG/vector si se mantiene superpuesta.
- Fondo/transparencia: fotografia con fondo integrado; silueta podria requerir transparencia si se separa.
- Proporcion: horizontal en desktop; recorte mas vertical/cuadrado en movil.
- Tratamiento desktop: tarjeta grande rectangular con radio alto, ubicada entre texto y credenciales; silueta centrada y fondo visible a ambos lados.
- Tratamiento movil: imagen se desplaza a la derecha del hero, recorte mas cerrado; cabeza y torso de la silueta quedan como punto focal.
- Punto focal: silueta del rostro/torso y ambiente profesional; no cortar cabeza, hombros ni cuadro de marca si se mantiene como parte narrativa.
- Contenido sensible: representa una persona; si se reemplaza por retrato real, podria requerir autorizacion de modelo y aprobacion del cliente.
- Riesgos: imagen provisional, derechos desconocidos, composicion dificil de adaptar a movil si solo existe un recorte, posible baja resolucion si se extrae del boceto.
- Prioridad: alta.
- Certeza: alto para lo visible; bajo para origen y disponibilidad.

### `AST-ICON-003` a `AST-ICON-006` - Iconos de credenciales

- Categoria: iconos.
- Funcion: apoyo semantico de `CredentialItem`.
- Ubicaciones: `PERFIL-SEC-03`.
- Descripcion visual: iconos lineales dentro de circulos pastel alternando lavanda y sage: birrete, ID, maletin, grupo.
- Estado: visibles en boceto; origen no confirmado.
- Accion requerida: unificar familia iconografica; recrear o sustituir por iconografia consistente.
- Formato recomendado: SVG inline o fuente/libreria de iconos si se aprueba.
- Variantes: tamanos desktop/movil; alto contraste si el circulo pastel baja contraste.
- Tratamiento desktop: cuatro cards 2x2 con icono arriba/izquierda.
- Tratamiento movil: cards horizontales con icono a la izquierda y badge a la derecha.
- Riesgos: estilos o grosores distintos si se mezclan fuentes; badges compiten con iconos en movil.
- Prioridad: alta.
- Certeza: alto.

### `AST-ICON-007` a `AST-ICON-010` - Iconos de principios

- Categoria: iconos.
- Funcion: apoyo semantico de valores/principios.
- Ubicaciones: `PERFIL-SEC-04`, componente `ValueCard`.
- Descripcion visual: escudo con corazon, loto/hojas, estrella y grupo familiar, todos lineales en circulos pastel.
- Estado: visibles en boceto; originales no confirmados.
- Accion requerida: producir una familia unica con grosor y tamano consistentes.
- Formato recomendado: SVG.
- Tratamiento desktop: fila horizontal con separadores verticales.
- Tratamiento movil: grilla 2x2 en cards blancas.
- Riesgos: posible exceso de cards en movil si el tracking y los textos crecen; iconos pierden significado sin etiquetas.
- Prioridad: media-alta.
- Certeza: alto.

### `AST-ICON-011` a `AST-ICON-015` - Iconos de enfoque de atencion

- Categoria: iconos.
- Funcion: secuencia semantica de etapas/proceso.
- Ubicaciones: `PERFIL-SEC-05`.
- Descripcion visual: iconos lineales en circulos pastel unidos por linea horizontal en desktop; en movil se compactan en fila dentro de una tarjeta.
- Estado: visibles, pero correspondencia exacta de algunos iconos cambia entre desktop y movil.
- Accion requerida: definir si la version movil muestra cuatro o cinco hitos; unificar iconos.
- Formato recomendado: SVG.
- Tratamiento desktop: cinco hitos distribuidos en linea de tiempo.
- Tratamiento movil: icono principal de planta y cuatro hitos visibles; posible ocultacion del quinto.
- Riesgos: perdida de informacion en movil; iconos demasiado pequenos para identificacion.
- Prioridad: media.
- Certeza: medio-alto.

### `AST-ICON-016` a `AST-ICON-020` - Iconos funcionales de contacto

- Categoria: iconos funcionales.
- Funcion: contacto seguro, canales y avance.
- Ubicaciones: `PERFIL-SEC-06` y aviso inferior.
- Descripcion visual: escudo/candado en circulo blanco; telefono, WhatsApp y correo en desktop; flecha derecha en CTA.
- Estado: visibles en boceto; destinos y URLs no confirmados.
- Accion requerida: usar iconos funcionales consistentes; validar marcas de terceros para WhatsApp si se usa su simbolo.
- Formato recomendado: SVG; marcas de terceros siguiendo lineamientos oficiales si aplica.
- Tratamiento desktop: canales visibles dentro de banda teal.
- Tratamiento movil: solo escudo y flecha del boton; canales se ocultan o se derivan a contacto.
- Riesgos: WhatsApp es marca de tercero; iconos funcionales requieren etiquetas accesibles si no tienen texto cercano.
- Prioridad: alta.
- Certeza: alto.

### `AST-BG-001` a `AST-BG-004` - Fondos de pagina

- Categoria: fondos.
- Funcion: estructura visual y jerarquia de secciones.
- Ubicaciones: hero lavanda, principios crema/sage, contacto teal, footer oliva.
- Estado: reproducibles con CSS.
- Accion requerida: implementar con tokens de marca; verificar contraste.
- Formato recomendado: CSS.
- Variantes: sin archivo; ajustar espaciado y densidad en movil.
- Riesgos: lavanda dominante si se combina con patron y retrato sin suficiente contraste; teal con texto claro requiere verificacion.
- Prioridad: alta.
- Certeza: alto.

### `AST-SHAPE-001` a `AST-SHAPE-003` - Formas decorativas y estructurales

- Categoria: formas decorativas.
- Funcion: identidad secundaria y composicion.
- Ubicaciones: hero, principios, contacto, footer y linea de tiempo.
- Estado: visible en boceto; puede resolverse con SVG/CSS.
- Accion requerida: recrear como vector o CSS, no extraer de captura.
- Formato recomendado: SVG para patron organico; CSS para lineas/divisores.
- Tratamiento movil: patron reducido y posicionado fuera de texto; linea de tiempo simplificada.
- Riesgos: patron sobre texto, exceso de ornamento, mala escala en pantallas pequenas.
- Prioridad: media.
- Certeza: alto.

## 6. Logotipo E Identidad

| Recurso de marca | Apariciones | Variantes observadas | Variantes necesarias | Estado | Accion |
|---|---:|---|---|---|---|
| `AST-LOGO-001` Imagotipo horizontal | Header desktop/movil, footer desktop | Color sobre crema, claro sobre oliva | SVG horizontal, vertical/stacked, claro, oscuro | Archivo no verificado | Solicitar maestro y guia de uso |
| `AST-LOGO-002` Isotipo | Logo, cuadro del retrato, patron, footer | Multicolor, lineal tono sobre tono, claro | Favicon, monocromo, patron | Archivo no verificado | Exportar vector y variantes |
| Favicon derivado | No visible | No representado | Icono 32/48/180 y social preview | Ausente | Definir desde isotipo |

El logo parece rasterizado dentro de la captura; se necesita archivo vectorial. El nombre de marca esta integrado al lockup y no debe separarse salvo que exista version tipografica aprobada.

## 7. Favicon Y Recursos De Aplicacion

| Recurso | Visible en boceto | Necesario | Evidencia | Accion |
|---|---|---|---|---|
| Favicon | No | Si | Sitio publico requiere icono de pestana | Derivar del isotipo con aprobacion de marca |
| Icono para favoritos/accesos directos | No | Si | Recurso de aplicacion web | Preparar variantes del isotipo |
| Imagen social general | No | Probable | Sitio publico compartible | Definir con marca y foto aprobada |

## 8. Fotografias

| ID | Tipo | Sujeto | Pagina | Uso | Recorte | Variante movil | Estado |
|---|---|---|---|---|---|---|---|
| `AST-PHOTO-001` | Retrato profesional compuesto | Silueta de profesional en ambiente interior | Perfil | Hero / confianza | Rectangular horizontal en desktop | Rectangular mas cerrado en movil | Visible solo en boceto; original y derechos no confirmados |

No se confirma el origen de la fotografia ni derechos de uso. La captura no demuestra que exista archivo original reutilizable.

## 9. Plan Fotografico Preliminar

| Fotografia necesaria | Objetivo | Sujeto | Encuadre | Orientacion | Variantes | Observaciones |
|---|---|---|---|---|---|---|
| Retrato profesional | Sustituir o confirmar `AST-PHOTO-001` | Doctora o representacion aprobada | Medio plano, ambiente sereno | Horizontal y vertical | Desktop, movil, miniatura | Requiere autorizacion y aprobacion de la doctora. |
| Ambiente de consulta no clinico invasivo | Apoyar pagina perfil si se decide no usar retrato directo | Consultorio/espacio neutro | Detalles, planta, silla, marca | Horizontal | Hero y recorte movil | No incluir datos personales ni informacion clinica visible. |

## 10. Ilustraciones

| ID | Descripcion | Estilo aparente | Complejidad | Reutilizacion | Debe recrearse | Formato |
|---|---|---|---|---|---|---|
| `AST-PHOTO-001` silueta superpuesta | Linea blanca de profesional sobre fondo | Lineal organico, sin rostro detallado | Media | Hero perfil | Si, si no existe vector | SVG separado o integrado |
| `AST-SHAPE-001` patron petalos | Contornos de isotipo a baja opacidad | Linea organica | Baja-media | Multiples secciones | Si | SVG/CSS |

## 11. Iconos

| ID | Icono | Funcion | Pagina | Componente | Estilo | Repeticion | Estado |
|---|---|---|---|---|---|---|---|
| `AST-ICON-001` | Hamburguesa | Menu movil | Perfil | Header | Linea | 1 | Visible |
| `AST-ICON-002` | Calendario | Agendar cita | Perfil | Header | Linea | 1 | Visible |
| `AST-ICON-003` | Birrete | Especialidad | Perfil | CredentialItem | Linea | 1 | Visible |
| `AST-ICON-004` | ID | Registro | Perfil | CredentialItem | Linea | 1 | Visible |
| `AST-ICON-005` | Maletin | Experiencia | Perfil | CredentialItem | Linea | 1 | Visible |
| `AST-ICON-006` | Grupo | Modalidad | Perfil | CredentialItem | Linea | 1 | Visible |
| `AST-ICON-007` | Escudo corazon | Confianza | Perfil | ValueCard | Linea | 1 | Visible |
| `AST-ICON-008` | Loto | Tranquilidad | Perfil | ValueCard | Linea organica | 1 | Visible |
| `AST-ICON-009` | Estrella | Profesionalismo | Perfil | ValueCard | Linea | 1 | Visible |
| `AST-ICON-010` | Grupo familiar | Acompanamiento | Perfil | ValueCard | Linea | 1 | Visible |
| `AST-ICON-011` | Planta | Enfoque | Perfil | Enfoque | Linea | 1 movil principal | Visible |
| `AST-ICON-012` | Cara bebe | Infancia | Perfil | Enfoque | Linea | 1-2 | Visible |
| `AST-ICON-013` | Grafica/persona | Crecimiento | Perfil | Enfoque | Linea | 1-2 | Visible |
| `AST-ICON-014` | Corazon | Prevencion | Perfil | Enfoque | Linea | 1-2 | Visible |
| `AST-ICON-015` | Persona/clipboard-calendario | Orientacion/seguimiento | Perfil | Enfoque | Linea | 1-2 | Parcial por variantes |
| `AST-ICON-016` | Escudo/candado | Contacto seguro | Perfil | ContactCTA/Footer | Linea | 1-2 | Visible |
| `AST-ICON-017` | Telefono | Canal | Perfil | ContactCTA | Linea | 1 desktop | Visible |
| `AST-ICON-018` | WhatsApp | Canal externo | Perfil | ContactCTA | Linea/marca | 1 desktop | Visible |
| `AST-ICON-019` | Correo | Canal | Perfil | ContactCTA | Linea | 1 desktop | Visible |
| `AST-ICON-020` | Flecha derecha | Avance | Perfil | ContactCTA | Linea | 2 | Visible |
| `AST-ICON-021` | Instagram | Red social | Perfil | Footer | Linea/marca | 1 desktop | Visible |
| `AST-ICON-022` | Facebook | Red social | Perfil | Footer | Linea/marca | 1 desktop | Visible |

## 12. Familias De Iconos

| Familia | Iconos incluidos | Rasgos comunes | Inconsistencias | Recomendacion |
|---|---|---|---|---|
| Identidad | `AST-LOGO-002`, `AST-SHAPE-001` | Organico, petalos, baja opacidad | Puede mezclarse como logo y patron | Mantener como sistema vectorial propio |
| Credenciales | `AST-ICON-003` a `006` | Linea fina, circulo pastel | Alternancia de color sin regla documentada | Unificar tamano, stroke y color |
| Valores | `AST-ICON-007` a `010` | Linea fina, circulo pastel | Loto es mas organico que estrella/escudo | Redibujar o normalizar stroke |
| Enfoque | `AST-ICON-011` a `015` | Secuencia lineal en circulos | Movil omite o cambia un hito | Definir set canonico desktop/movil |
| Contacto/redes | `AST-ICON-016` a `022` | Linea, simbolos funcionales | WhatsApp/Instagram/Facebook son marcas de tercero | Usar versiones aprobadas y accesibles |

## 13. Fondos, Patrones Y Texturas

| ID | Tipo | Pagina o seccion | Archivo necesario | Puede ser CSS | Repeticion | Estado |
|---|---|---|---|---|---|---|
| `AST-BG-001` | Color lavanda | Hero perfil | No | Si | Unico | Reproducible |
| `AST-BG-002` | Color crema/sage | Principios | No | Si | Unico | Reproducible |
| `AST-BG-003` | Teal | Contacto | No | Si | Compartible | Reproducible |
| `AST-BG-004` | Oliva oscuro | Footer/aviso | No | Si | Global | Reproducible |
| `AST-SHAPE-001` | Patron lineal | Hero/contacto/footer | SVG recomendable | Parcial | Repetido | Recrear |

## 14. Formas Decorativas

| ID | Forma | Funcion | Reutilizacion | CSS posible | SVG recomendado | Estado |
|---|---|---|---|---|---|---|
| `AST-SHAPE-001` | Petalos lineales | Identidad decorativa | Alta | Parcial | Si | Visible, maestro no confirmado |
| `AST-SHAPE-002` | Mascara redondeada retrato | Enmarcar imagen | Media | Si | No | Reproducible |
| `AST-SHAPE-003` | Linea de tiempo | Estructura enfoque | Media | Si | No | Reproducible |
| Divisores de principios | Lineas verticales | Separar items desktop | Baja | Si | No | Reproducible |

## 15. Mapas

No hay mapas visibles en `/perfil` (`IMG-03`, `IMG-06`). No se registra recurso de ubicacion para esta pagina.

## 16. Redes Y Recursos Externos

| Recurso externo | Pagina | Uso | Marca de tercero | Requiere permiso | Accion |
|---|---|---|---|---|---|
| `AST-ICON-018` WhatsApp | Perfil | Canal de contacto desktop | Si | Usar lineamientos oficiales | Confirmar canal real y uso de marca |
| `AST-ICON-021` Instagram | Perfil | Red social footer | Si | Usar lineamientos oficiales | Confirmar URL oficial |
| `AST-ICON-022` Facebook | Perfil | Red social footer | Si | Usar lineamientos oficiales | Confirmar URL oficial |

## 17. Recursos Con Texto Integrado

| Recurso | Texto integrado | Riesgo | Debe separarse como HTML | Recomendacion |
|---|---|---|---|---|
| `AST-LOGO-001` | Nombre y "Pediatria" | Escalabilidad si es raster | No necesariamente | Usar SVG vectorial aprobado |
| `AST-BADGE-001` | PENDIENTE, VERIFICABLE, informacion pendiente | Accesibilidad si se rasteriza | Si | Resolver como HTML/CSS, no imagen |
| Footer aviso | Mensaje de no informacion clinica | Lectura y actualizacion | Si | Resolver como HTML con icono separado |

## 18. Recursos Reutilizados

| Recurso consolidado | Apariciones | Mismo archivo | Variantes | Reutilizacion propuesta |
|---|---:|---|---|---|
| `AST-LOGO-001` | Header y footer | No determinable | Claro/oscuro, escala | Un solo sistema de logo con variantes |
| `AST-LOGO-002` | Logo, cuadro, patrones | No determinable | Multicolor y lineal | SVG maestro + pattern derivado |
| `AST-ICON-016` | Contacto y aviso footer | Probable | Tamano/color | Reutilizar como icono de seguridad |
| `AST-SHAPE-001` | Varias secciones | Probable derivado | Opacidad/color | Reutilizar como decoracion global controlada |

## 19. Variantes Responsive

| Recurso | Escritorio | Movil | Variante necesaria | Tipo de cambio | Estado |
|---|---|---|---|---|---|
| `AST-LOGO-001` | Header horizontal compacto | Header mas grande con hamburger | Compacta movil | Escala/reposicion | Pendiente maestro |
| `AST-PHOTO-001` | Horizontal, centrada | Recorte mas cerrado, desplazado | Version movil o focal point | Recorte/escala | Pendiente original |
| `AST-ICON-003` a `006` | Cards 2x2 | Lista horizontal | Misma familia | Reposicion | Definido visualmente |
| `AST-ICON-007` a `010` | Fila con divisores | Grilla 2x2 | Misma familia | Reflujo | Definido visualmente |
| `AST-ICON-011` a `015` | Linea de tiempo de 5 hitos | Tarjeta compacta de 4 hitos visibles | Regla movil | Simplificacion/ocultacion | Pendiente |
| `AST-ICON-017` a `019` | Canales visibles | No visibles en CTA movil | No determinado | Ocultacion | Pendiente |
| `AST-SHAPE-001` | Grande en esquinas | Reducido o parcial | Variante movil | Escala/reposicion | Pendiente |
| Footer | Completo | Parcial/no confirmado | Footer movil | Ocultacion/no representado | Pendiente |

## 20. Requisitos De Recorte

| Recurso | Punto focal | Zona segura | Recorte escritorio | Recorte movil | Riesgo |
|---|---|---|---|---|---|
| `AST-PHOTO-001` | Silueta de profesional y ambiente | Cabeza, torso, cuadro de marca y planta secundaria | Horizontal ancho con aire lateral | Mas cerrado, casi cuadrado | Cortar cabeza/hombros o perder ambiente |
| `AST-SHAPE-001` | Forma de petalos | No invadir texto | Esquinas amplias | Esquinas parciales | Competir con copy o CTA |

## 21. Formatos Recomendados

| Categoria | Formato maestro sugerido | Formato web sugerido | Transparencia | Observaciones |
|---|---|---|---|---|
| Logotipos | SVG | SVG | Si | Requiere variantes de color. |
| Iconos | SVG | SVG inline/sprite | Si | Mantener familia unica. |
| Fotografias | RAW/TIFF/JPEG alta calidad | WebP/AVIF/JPEG | No, salvo silueta separada | No recomendar SVG para fotografia. |
| Patrones | SVG | SVG/CSS background | Si/parcial | Controlar opacidad y contraste. |
| Fondos planos | No aplica | CSS | No | No requieren archivo. |

## 22. Resolucion Y Calidad

| Recurso | Uso mas exigente | Calidad necesaria | Riesgo actual | Accion |
|---|---|---|---|---|
| `AST-PHOTO-001` | Hero desktop y recorte movil | Alta | Extraer de captura degradaria calidad | Solicitar/producir original |
| `AST-LOGO-001` | Header, footer, retina | Alta | Rasterizacion visible si se usa captura | Obtener SVG |
| `AST-LOGO-002` | Favicon/patron | Alta para identidad | Perdida si se redibuja mal | Obtener maestro |
| Iconos | Multiples cards | Media-alta | Inconsistencia de grosor | Redibujar/unificar |

## 23. Optimizacion Conceptual

| Recurso | Riesgo de rendimiento | Prioridad de carga | Posible tratamiento | Confirmacion |
|---|---|---|---|---|
| `AST-PHOTO-001` | Alto si se exporta grande | Critica | Version responsive optimizada | Necesita original |
| Logos SVG | Bajo | Critica | Inline o archivo cacheable | Necesita maestro |
| Iconos SVG | Bajo | Alta | Sprite/inline segun sistema | Definir familia |
| Patrones | Bajo-medio si son SVG complejos | Diferida/estructural | Reutilizar un solo pattern | Validar peso |

## 24. Accesibilidad Visual Preliminar

| Recurso | Tipo de accesibilidad | Riesgo | Requisito preliminar |
|---|---|---|---|
| `AST-LOGO-001` | Informativo si enlaza a inicio | Texto de marca rasterizado | Nombre accesible en enlace o alt adecuado |
| `AST-PHOTO-001` | Informativo/decorativo segun copy final | Persona generica o no confirmada | Alt preliminar debe evitar identificar persona sin confirmacion |
| Iconos de credenciales/valores | Apoyo semantico | Dependencia solo de icono/color | Texto visible asociado; SVG decorativo si texto duplica funcion |
| Iconos de contacto | Funcional | Links sin etiqueta | Etiqueta accesible y texto visible |
| Badges | Estado informativo | Color como unico estado | Texto visible y contraste suficiente |

## 25. Derechos, Licencias Y Privacidad

| Recurso | Riesgo legal o de privacidad | Evidencia | Validacion requerida | Prioridad |
|---|---|---|---|---|
| `AST-PHOTO-001` | Derechos de imagen/origen desconocido; posible persona representada | Imagen visible en boceto | Confirmar propiedad, licencia o producir recurso propio | Alta |
| `AST-LOGO-001/002` | Propiedad intelectual de marca | Logo visible | Confirmar archivos oficiales y usos permitidos | Critica |
| `AST-ICON-018`, `021`, `022` | Marcas de terceros | Iconos de plataformas | Confirmar lineamientos y URLs oficiales | Media |
| Footer legal/aviso | Texto legal visible | Footer desktop | Validacion juridica/contenido | Alta |

## 26. Recursos Reproducibles Con CSS

| Elemento | Archivo grafico necesario | CSS posible | Ventaja | Riesgo |
|---|---|---|---|---|
| Fondos lavanda, crema, teal, oliva | No | Preferible CSS | Ligero y consistente | Requiere contraste |
| Cards y radios | No | Preferible CSS | Responsive facil | Radios deben respetar sistema |
| Badges | No | Preferible CSS | Texto accesible | Consistencia de colores |
| Divisores y linea de tiempo | No | Preferible CSS | Escalable | Puede complicarse en movil |
| Mascara del retrato | No | Preferible CSS | Control responsive | Depende de focal point de imagen |

## 27. Iconografia Estandar

| Icono | Personalizado o estandar | Puede usar libreria | Necesita adaptacion | Certeza |
|---|---|---|---|---|
| Calendario, menu, flecha | Estandar | Si | Stroke y color de marca | Alto |
| Birrete, ID, maletin | Estandar | Si | Circulo pastel y grosor | Alto |
| Escudo/candado, telefono, correo | Estandar | Si | Estado accesible | Alto |
| WhatsApp, Instagram, Facebook | Marca de tercero | No como genericamente redibujado | Lineamientos oficiales | Alto |
| Petalos/isotipo | Personalizado | No | Debe venir de marca | Alto |
| Silueta profesional | Personalizado | No determinado | Debe calzar con retrato | Medio |

## 28. Recursos Personalizados

| Recurso | Razon de personalizacion | Responsable sugerido | Prioridad | Dependencias |
|---|---|---|---|---|
| `AST-LOGO-001/002` | Identidad central | Disenador de marca | Critica | Archivo oficial |
| `AST-PHOTO-001` | Confianza profesional y recorte responsive | Fotografo / cliente / disenador | Alta | Derechos y aprobacion |
| Silueta del retrato | Integracion especifica con imagen | Ilustrador / disenador UI | Media-alta | Decision sobre retrato real |
| Patron organico | Sistema de marca | Disenador UI | Media | Isotipo vectorial |

## 29. Recursos Provisionales

| Recurso | Evidencia de provisionalidad | Puede usarse en produccion | Sustitucion necesaria | Prioridad |
|---|---|---|---|---|
| `AST-PHOTO-001` | Silueta generica sin rostro y fuente no confirmada | No determinado | Si no hay derechos/original | Alta |
| Badges de validacion | Comunican pendientes | Si como estado temporal revisable, no como contenido final | Reemplazar cuando haya validacion | Alta |
| Iconos | Origen no confirmado | Probable si se recrean o licencian | Unificar/exportar | Media |
| Footer movil | Captura incompleta | No aplica | Definir footer canonico | Media |

## 30. Convencion De Nombres

| ID | Nombre conceptual | Nombre de archivo sugerido | Variante |
|---|---|---|---|
| `AST-LOGO-001` | Logo principal horizontal | `logo-mbp-horizontal-color.svg` | Header claro |
| `AST-LOGO-001-V02` | Logo footer claro | `logo-mbp-horizontal-claro.svg` | Footer oscuro |
| `AST-LOGO-002` | Isotipo | `isotipo-mbp-color.svg` | Principal |
| `AST-LOGO-002-V02` | Isotipo lineal | `isotipo-mbp-lineal.svg` | Patron |
| `AST-PHOTO-001` | Retrato profesional | `retrato-profesional-perfil-desktop.webp` | Desktop |
| `AST-PHOTO-001-V02` | Retrato profesional movil | `retrato-profesional-perfil-movil.webp` | Movil |
| `AST-ICON-003` | Icono especialidad | `icono-credencial-especialidad.svg` | Credenciales |
| `AST-ICON-016` | Icono contacto seguro | `icono-contacto-seguro.svg` | CTA |

## 31. Matriz Recurso-Componente

| Recurso | Componente | Obligatorio | Variante | Uso | Dependencia |
|---|---|---|---|---|---|
| `AST-LOGO-001` | Header, Footer | Si | Claro/oscuro | Identidad | Marca |
| `AST-ICON-001` | Header | Si en movil | Movil | Menu | Frontend |
| `AST-ICON-002` | Header | Probable | Desktop | CTA agenda | Decision agenda |
| `AST-PHOTO-001` | ProfessionalPortrait | Probable | Desktop/movil | Retrato | Cliente/legal |
| `AST-ICON-003` a `006` | CredentialItem | Probable | Responsive | Credenciales | Iconografia |
| `AST-BADGE-001` | CredentialItem | Si mientras haya pendientes | Desktop/movil | Estado | Contenido |
| `AST-ICON-007` a `010` | ValueCard | Probable | Responsive | Principios | Iconografia |
| `AST-ICON-016` a `020` | ContactCTA | Si | Desktop/movil | Contacto | Contacto/legal |
| `AST-SHAPE-001` | ProfessionalHero, ContactCTA, Footer | No | Responsive | Decoracion | Marca |

## 32. Matriz Recurso-Pagina

| Recurso | Inicio | Servicios | Perfil | Contacto | Global | Observaciones |
|---|---|---|---|---|---|---|
| `AST-LOGO-001` | Probable | Si | Si | Probable | Si | Header/footer global. |
| `AST-LOGO-002` | Probable | Si | Si | Probable | Si | Isotipo y patron. |
| `AST-PHOTO-001` | No | No | Si | No | No | Exclusivo de Perfil. |
| `AST-ICON-003` a `006` | No | No | Si | No | No | Credenciales. |
| `AST-ICON-007` a `010` | No determinado | No | Si | No | No | Principios. |
| `AST-ICON-016` a `020` | Probable | Si | Si | Si | Compartido | Contacto seguro. |
| `AST-ICON-021/022` | Probable | Si | Si | Si | Footer | URLs pendientes. |

## 33. Duplicados E Inconsistencias

| Recursos afectados | Inconsistencia | Impacto | Recomendacion | Prioridad |
|---|---|---|---|---|
| Header/footer logo | Escala y color cambian por contexto | Puede requerir variantes oficiales | Definir lockups aprobados | Alta |
| Credenciales vs valores | Iconos similares pero con posible diferencia de grosor | Sistema se puede ver mezclado | Normalizar stroke/tamano | Media |
| Enfoque desktop/movil | Cinco hitos desktop; cuatro visibles en movil | Posible perdida de contenido | Definir regla movil | Media |
| Footer desktop/movil | Desktop completo; movil parcial | Navegacion/legal incompleta en boceto | Disenar footer movil canonico | Alta |
| Badges | Desktop usa bloque largo; movil usa etiqueta corta + texto | Estados no canonicos | Definir sistema de badge | Media |

## 34. Recursos Faltantes

| Recurso faltante | Evidencia de necesidad | Pagina o componente | Prioridad | Accion |
|---|---|---|---|---|
| Logo vectorial oficial | Logo visible en header/footer | Header/Footer | Critica | Solicitar/exportar |
| Favicon | Sitio publico | Global | Alta | Crear desde isotipo aprobado |
| Original de retrato | Hero depende de imagen | ProfessionalPortrait | Alta | Solicitar o producir |
| Version movil del retrato | Recorte cambia mucho | ProfessionalPortrait | Alta | Definir focal point/export |
| Footer movil completo | `IMG-06` no lo muestra completo | Footer | Media | Disenar/confirmar |
| Set final de iconos | Multiples familias visibles | CredentialItem/ValueCard/ContactCTA | Alta | Unificar |
| URLs/redes oficiales | Iconos sociales visibles | Footer | Media | Confirmar con cliente |

## 35. Estado De Produccion

| Recurso | Diseno | Archivo maestro | Derechos | Variante movil | Optimizacion | Estado general |
|---|---|---|---|---|---|---|
| `AST-LOGO-001/002` | Parcial visible | No verificado | No verificado | Parcial | Pendiente | Requiere validacion/exportacion |
| `AST-PHOTO-001` | Parcial visible | No verificado | No verificado | Parcial | Pendiente | Requiere produccion o validacion |
| Iconos credenciales/valores | Visible | No verificado | No verificado | Visible | Pendiente | Requiere recreacion/unificacion |
| Fondos CSS | Definido | No aplicable | No aplicable | Definido | No aplicable | Listo conceptualmente |
| Patrones/formas | Visible | No verificado | No verificado | Parcial | Pendiente | Requiere recreacion |
| Footer recursos | Parcial | No verificado | No verificado | Parcial | Pendiente | Requiere definicion movil |

## 36. Prioridad De Obtencion

| Orden | Recurso | Nivel | Motivo | Dependencia |
|---:|---|---|---|---|
| 1 | `AST-LOGO-001/002` | Identidad critica | Sin logo vectorial no hay identidad fiable | Marca |
| 2 | `AST-PHOTO-001` | Primera vista | Es el recurso visual dominante de Perfil | Cliente/legal |
| 3 | Iconos de credenciales y valores | Componentes repetidos | Afectan escaneo y consistencia | UI/iconografia |
| 4 | ContactCTA iconos | Componentes compartidos | Afectan contacto seguro | Contacto/legal |
| 5 | Footer completo movil | Contenido secundario/legal | Cierra navegacion y avisos | UX/legal |
| 6 | Patrones organicos | Decoracion/refinamiento | Marca secundaria | Marca/UI |

## 37. Decisiones Pendientes

| ID | Decision | Recursos afectados | Responsable | Prioridad | Bloquea implementacion |
|---|---|---|---|---|---|
| `DEC-PERFIL-AST-01` | Confirmar y entregar logo/isotipo maestro | `AST-LOGO-001/002` | Cliente / marca | Critica | Si para produccion |
| `DEC-PERFIL-AST-02` | Confirmar si el retrato compuesto es definitivo o placeholder | `AST-PHOTO-001` | Cliente / diseno | Alta | Si para produccion visual final |
| `DEC-PERFIL-AST-03` | Validar derechos de fotografia/retrato | `AST-PHOTO-001` | Legal / cliente | Alta | Si para produccion |
| `DEC-PERFIL-AST-04` | Definir set canonico de iconos | Iconos | Diseno UI | Alta | No para prototipo, si para pulido |
| `DEC-PERFIL-AST-05` | Definir footer movil completo | Footer | UX / legal | Alta | Si para pagina final |
| `DEC-PERFIL-AST-06` | Confirmar uso de redes sociales y URLs oficiales | `AST-ICON-021/022` | Cliente | Media | No si se ocultan temporalmente |

## 38. Matriz De Certeza

| Hallazgo | Evidencia | Certeza | Confirmacion necesaria |
|---|---|---|---|
| Perfil usa `IMG-03` desktop y `IMG-06` movil | Capturas y documentos previos | Alto | No |
| Logo aparece en header y footer | Visible directamente | Alto | Archivo maestro |
| Retrato profesional es composicion con silueta | Visible directamente | Alto | Origen y derechos |
| Movil recorta el retrato de forma mas cerrada | Comparacion desktop/movil | Alto | Focal point oficial |
| Footer movil esta incompleto o no visible completo | Captura `IMG-06` | Medio | Captura completa o diseno |
| Iconos pueden venir de libreria | Deducido por estilo comun | Medio | Seleccion o export oficial |
| Patrones pueden resolverse con SVG/CSS | Deducido por forma simple | Alto | Archivo de isotipo |

## 39. Backlog De Recursos Visuales

| ID de tarea | Recurso | Accion | Responsable | Prioridad | Dependencias | Estado |
|---|---|---|---|---|---|---|
| `AST-TASK-PERFIL-001` | Logo e isotipo | Solicitar/exportar SVG oficial | Cliente / marca | Critica | Marca | Pendiente |
| `AST-TASK-PERFIL-002` | Favicon | Crear desde isotipo aprobado | Diseno UI | Alta | `AST-TASK-PERFIL-001` | Pendiente |
| `AST-TASK-PERFIL-003` | Retrato profesional | Confirmar, solicitar original o producir | Cliente / fotografo | Alta | Derechos | Bloqueado |
| `AST-TASK-PERFIL-004` | Recorte responsive del retrato | Definir focal point y variantes | Diseno UI / frontend | Alta | Original retrato | Pendiente |
| `AST-TASK-PERFIL-005` | Iconos de credenciales/valores/enfoque | Redibujar o normalizar | Diseno UI | Alta | Sistema iconografico | Pendiente |
| `AST-TASK-PERFIL-006` | ContactCTA iconos | Validar familia y marcas | Diseno UI / legal | Alta | Canales oficiales | Pendiente |
| `AST-TASK-PERFIL-007` | Footer movil | Confirmar/disenar | UX / legal | Alta | Footer canonico | Pendiente |
| `AST-TASK-PERFIL-008` | Patrones organicos | Recrear desde isotipo | Diseno UI | Media | SVG isotipo | Pendiente |

## 40. Checklist

### Identidad

- [x] Logotipo principal identificado.
- [x] Variantes observadas registradas.
- [ ] Archivo vectorial confirmado.
- [x] Favicon contemplado.
- [x] Usos claros y oscuros contemplados.

### Fotografias

- [x] Fotografia/retrato principal inventariado.
- [x] Punto focal registrado.
- [x] Recortes desktop/movil registrados.
- [ ] Definitividad verificada.
- [ ] Permisos confirmados.

### Ilustraciones e iconos

- [x] Ilustracion/silueta registrada.
- [x] Iconos principales registrados.
- [x] Familias agrupadas.
- [x] Inconsistencias identificadas.
- [x] Iconografia estandar vs personalizada diferenciada.

### Fondos y decoracion

- [x] Fondos identificados.
- [x] Patrones identificados.
- [x] Formas decorativas identificadas.
- [x] CSS posible documentado.
- [x] Variantes responsive documentadas.

### Produccion

- [x] Cada recurso tiene accion requerida.
- [x] Formatos recomendados registrados.
- [x] Prioridades asignadas.
- [x] Derechos y licencias pendientes registrados.
- [x] Recursos provisionales senalados.
- [x] Backlog creado.

### Validacion

- [x] Identificadores anteriores conservados.
- [x] Recursos relacionados con componentes.
- [x] Recursos relacionados con paginas.
- [x] Duplicados e inconsistencias documentados.
- [x] Decisiones pendientes documentadas.
- [x] No se generaron imagenes.
- [x] No se inventaron archivos originales.
- [x] No se asumieron licencias.

## 41. Resumen Ejecutivo

**Alcance:** Pagina Perfil profesional, ruta `/perfil`.

**Imagenes analizadas:** `IMG-03` escritorio y `IMG-06` movil.

**Recursos totales consolidados:** 32.

**Logotipos y recursos de marca:** 2 principales, mas favicon pendiente.

**Fotografias/retratos:** 1 recurso principal (`AST-PHOTO-001`) con recorte responsive.

**Ilustraciones:** 2 recursos consolidados: silueta profesional y patron organico.

**Iconos:** 22 iconos o simbolos funcionales/semanticos.

**Fondos y patrones:** 4 fondos CSS y 1 patron organico.

**Formas decorativas:** 3 formas principales.

**Mapas:** 0 en esta pagina.

**Recursos globales:** logo, isotipo, ContactCTA, footer, redes sociales.

**Recursos con variantes responsive:** logo, retrato, credenciales, principios, enfoque, contacto y footer.

**Recursos disponibles como originales:** 0 confirmados.

**Recursos que deben solicitarse:** logo/isotipo maestro, retrato original, URLs/redes oficiales.

**Recursos que deben recrearse:** iconos si no hay libreria/archivo aprobado, patron organico, posible silueta.

**Recursos que deben producirse:** retrato profesional si el actual es provisional o no tiene derechos.

**Recursos provisionales:** retrato compuesto, badges de validacion, posibles iconos de boceto.

**Recursos con derechos pendientes:** logo/isotipo, retrato/fotografia, iconos de redes y WhatsApp.

**Recursos bloqueantes:** logo vectorial para identidad final; retrato/origen/derechos para hero final; footer movil canonico para cierre de pagina.

### Recursos criticos

| ID | Recurso | Categoria | Pagina | Estado | Accion | Prioridad |
|---|---|---|---|---|---|---|
| `AST-LOGO-001` | Imagotipo MBP | LOGO | Perfil/global | No verificado | Solicitar SVG oficial | Critica |
| `AST-LOGO-002` | Isotipo organico | LOGO | Perfil/global | No verificado | Solicitar SVG y variantes | Critica |
| `AST-PHOTO-001` | Retrato profesional compuesto | PHOTO | Perfil | Visible, no verificado | Confirmar/producir/validar derechos | Alta |
| `AST-ICON-003` a `AST-ICON-020` | Iconografia funcional y semantica | ICON | Perfil | Visible, no verificada | Unificar/recrear | Alta |
| `AST-BADGE-001` | Badges de validacion | BADGE | Perfil | Visible | Resolver como HTML/CSS | Alta |
| Footer movil | Cierre legal/navegacional | MISC | Perfil | Parcial | Confirmar diseno completo | Alta |

### Recursos que pueden resolverse con CSS

Fondos planos, cards, badges, divisores, linea de tiempo, mascara del retrato y contenedores redondeados.

### Recursos que requieren produccion personalizada

Logo/isotipo oficial, retrato profesional o composicion aprobada, silueta si se mantiene, patron organico derivado de marca e iconos si se decide no usar una familia existente.

### Decisiones que bloquean el desarrollo visual final

1. Confirmar archivos oficiales de logo/isotipo.
2. Confirmar origen, uso y derechos del retrato profesional.
3. Definir recorte responsive del retrato.
4. Confirmar footer movil completo.
5. Definir set canonico de iconos y uso de marcas externas.

### Proximo analisis recomendado

Trasladar al Modulo 8 solo los textos/datos reales asociados a recursos visuales con texto integrado: logo, badges de validacion, avisos del footer/contacto y labels de credenciales. No analizar copy medico como contenido editorial hasta tener aprobacion humana.
