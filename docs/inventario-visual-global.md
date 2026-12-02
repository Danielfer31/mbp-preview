# Inventario Visual Global Del Sitio

Fecha: 2026-06-17

## Alcance Y Fuentes

Este documento consolida los recursos visuales de las paginas principales del sitio:

- Inicio (`/`) - `IMG-01`, solo escritorio.
- Servicios (`/servicios`) - `IMG-02` escritorio y `IMG-05` movil.
- Perfil (`/perfil`) - `IMG-03` escritorio y `IMG-06` movil.
- Contacto (`/contacto`) - `IMG-04` escritorio y `IMG-07` movil.

Fuentes usadas:

- `docs/inventario-capturas-responsive.md`.
- `docs/mapa-estructural-bocetos.md`.
- `docs/segmentacion-servicios.md`.
- `docs/analisis-servicios-sec-03.md`.
- `docs/componentes-servicios-sec-03.md`.
- `docs/recursos-visuales-perfil.md`.
- `docs/DESIGN_DIRECTIONS.md`.
- `.planning/content/MBP-BRAND-ANALYSIS.md`.

Limitacion importante: no existen inventarios profundos separados para Inicio y Contacto en
los documentos disponibles. Sus recursos se consolidan desde capturas y mapa estructural, y
quedan marcados con el nivel de certeza correspondiente. Ningun archivo maestro se considera
disponible solo porque el recurso aparece en una captura.

No se generan archivos graficos, codigo, prompts de imagen ni descargas. No se confirma el
origen ni derechos de uso de fotografias, iconos o marcas de terceros.

## Criterio De Consolidacion

| Regla | Aplicacion |
|---|---|
| Duplicados | Se consolida un unico recurso cuando la funcion, forma y uso son el mismo sistema visual. |
| Variantes reales | Se conservan variantes cuando cambian color, contexto, recorte, proporcion o soporte responsive. |
| Identificadores existentes | Se mantienen los IDs definidos en `docs/recursos-visuales-perfil.md`. |
| Recursos nuevos | Se agregan IDs `AST-*` a partir del siguiente numero libre por categoria. |
| Disponibilidad | "Visible en boceto" no equivale a "archivo original disponible". |
| Derechos | Todo recurso fotografico o de tercero queda pendiente de validacion. |

## Inventario Consolidado

| ID | Recurso consolidado | Categoria | Funcion | Paginas | Globalidad | Estado | Accion principal | Prioridad |
|---|---|---|---|---|---|---|---|---|
| `AST-LOGO-001` | Imagotipo MBP horizontal | LOGO | Identidad/navegacion | Todas | Global | Maestro no verificado | Solicitar SVG oficial | Critica |
| `AST-LOGO-001-V01` | Imagotipo color sobre claro | LOGO | Header | Todas | Global | Variante visible | Exportar/validar | Critica |
| `AST-LOGO-001-V02` | Imagotipo claro sobre oliva | LOGO | Footer | Todas | Global | Variante visible | Exportar/validar | Critica |
| `AST-LOGO-002` | Isotipo organico de cuatro petalos | LOGO | Identidad/patron | Todas | Global | Maestro no verificado | Solicitar SVG maestro | Critica |
| `AST-LOGO-002-V01` | Isotipo multicolor | LOGO | Marca principal | Todas | Global | Visible | Exportar/validar | Critica |
| `AST-LOGO-002-V02` | Isotipo lineal tono sobre tono | LOGO/SHAPE | Decoracion de marca | Todas | Global | Visible | Recrear desde SVG maestro | Alta |
| `AST-LOGO-002-V03` | Isotipo para favicon/app icon | LOGO | Aplicacion | Global | Global | Ausente | Producir desde maestro | Alta |
| `AST-PHOTO-001` | Retrato profesional compuesto con silueta | PHOTO | Confianza profesional | Perfil | Especifico | Original/derechos no verificados | Confirmar o producir | Alta |
| `AST-PHOTO-001-V01` | Recorte desktop del retrato | PHOTO | Hero perfil | Perfil | Especifico | Visible | Definir focal point | Alta |
| `AST-PHOTO-001-V02` | Recorte movil del retrato | PHOTO | Hero perfil movil | Perfil | Especifico | Visible | Exportar variante movil | Alta |
| `AST-PHOTO-002` | Foto hero Inicio con juguetes y textil | PHOTO | Primera vista | Inicio | Especifico | Original/derechos no verificados | Solicitar o producir | Alta |
| `AST-PHOTO-003` | Foto ambiente perfil preview | PHOTO | Perfil resumido | Inicio | Especifico | Original/derechos no verificados | Solicitar o producir | Media |
| `AST-PHOTO-004` | Foto hero Servicios desktop | PHOTO | Presentacion pagina servicios | Servicios | Especifico | Original/derechos no verificados | Solicitar o producir | Alta |
| `AST-PHOTO-004-V02` | Foto hero Servicios movil | PHOTO | Hero servicios movil | Servicios | Especifico | Composicion distinta/variante no verificada | Confirmar si es mismo set | Alta |
| `AST-PHOTO-005` | Foto hero Contacto desktop | PHOTO | Presentacion pagina contacto | Contacto | Especifico | Original/derechos no verificados | Solicitar o producir | Alta |
| `AST-ILL-001` | Ilustracion de preparacion/contacto | ILL | Apoyo informativo | Servicios | Compartido potencial | Visible, maestro no verificado | Recrear vectorialmente | Media |
| `AST-MAP-001` | Mapa esquematico con marcador | MAP | Ubicacion | Contacto | Especifico | Provisional/no verificado | Usar como preview estatico/no interactivo hasta definir datos y URL | Alta |
| `AST-BG-001` | Fondo lavanda de hero/perfil | BG | Superficie emocional | Perfil, Inicio | Compartido | CSS posible | Resolver con tokens | Alta |
| `AST-BG-002` | Fondo crema/sage de principios | BG | Seccion de valores | Perfil | Compartido potencial | CSS posible | Resolver con tokens | Media |
| `AST-BG-003` | Banda teal de contacto seguro | BG | CTA/contacto | Todas | Compartido | CSS posible | Resolver con tokens | Alta |
| `AST-BG-004` | Fondo oliva oscuro footer/hero home | BG | Autoridad/cierre | Inicio, footer global | Global | CSS posible | Resolver con tokens | Alta |
| `AST-BG-005` | Fondo crema/blanco general | BG | Superficie base | Todas | Global | CSS posible | Resolver con tokens | Alta |
| `AST-BG-006` | Fondo sage claro de hero Servicios | BG | Presentacion de servicios | Servicios | Especifico | CSS posible | Resolver con tokens | Media |
| `AST-BG-007` | Fondo lavanda de aviso/urgencia | BG | Advertencia suave | Servicios, Contacto | Compartido | CSS posible | Resolver con tokens | Media |
| `AST-SHAPE-001` | Patron organico lineal de petalos | SHAPE | Decoracion de marca | Todas | Global | Maestro no verificado | Derivar de isotipo | Alta |
| `AST-SHAPE-002` | Mascara rectangular redondeada del retrato | SHAPE | Marco de foto | Perfil | Especifico | CSS posible | Resolver con CSS | Media |
| `AST-SHAPE-003` | Linea de tiempo del enfoque | SHAPE | Secuencia visual | Perfil | Especifico | CSS posible | Resolver con CSS | Media |
| `AST-SHAPE-004` | Mascara organica de imagen hero movil | SHAPE | Recorte foto | Servicios | Compartido potencial | CSS/SVG posible | Definir patron de mascara | Media |
| `AST-SHAPE-005` | Arco/curva lavanda del hero Inicio | SHAPE | Composicion de primera vista | Inicio | Especifico | CSS/SVG posible | Recrear con CSS/SVG | Media |
| `AST-SHAPE-006` | Contenedores/cards redondeados | SHAPE | Estructura visual | Todas | Global | CSS posible | Resolver con CSS | Alta |
| `AST-SHAPE-007` | Divisores finos de listas/valores | SHAPE | Separacion visual | Inicio, Perfil, Contacto | Compartido | CSS posible | Resolver con CSS | Baja |
| `AST-BADGE-001` | Badges de validacion de credenciales | BADGE | Estado editorial | Perfil | Compartido potencial | HTML/CSS preferible | Unificar sistema | Alta |
| `AST-BADGE-002` | Badges de descripcion pendiente en servicios | BADGE | Estado editorial | Servicios | Compartido potencial | HTML/CSS preferible | Unificar con `AST-BADGE-001` | Alta |
| `AST-BADGE-003` | Chips de contacto/informacion pendiente | BADGE | Estado operacional | Contacto | Compartido | HTML/CSS preferible | Unificar con estados globales | Alta |
| `AST-ICON-001` | Menu hamburguesa | ICON | Navegacion movil | Servicios, Perfil, Contacto | Global movil | Visible | Usar SVG consistente | Alta |
| `AST-ICON-002` | Calendario CTA agenda | ICON | Accion agenda | Inicio, desktop internas | Global desktop | Visible | Validar destino de agenda | Alta |
| `AST-ICON-003` | Birrete/especialidad | ICON | Credencial | Perfil, Inicio preview | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-004` | ID/registro profesional | ICON | Credencial | Perfil | Especifico | Visible | Unificar familia | Media |
| `AST-ICON-005` | Maletin/experiencia | ICON | Credencial | Perfil, Inicio preview | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-006` | Grupo/modalidad/enfoque | ICON | Credencial/valor | Perfil, Inicio | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-007` | Escudo corazon/confianza | ICON | Valor | Inicio, Perfil | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-008` | Loto/tranquilidad | ICON | Valor | Inicio, Perfil | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-009` | Estrella/profesionalismo | ICON | Valor | Perfil | Especifico | Visible | Unificar familia | Media |
| `AST-ICON-010` | Grupo familiar/acompanamiento | ICON | Valor | Perfil | Especifico | Visible | Unificar familia | Media |
| `AST-ICON-011` | Planta/privacidad/enfoque | ICON | Enfoque/privacidad | Perfil, Contacto | Compartido | Visible | Unificar significado | Media |
| `AST-ICON-012` | Infancia temprana | ICON | Etapa | Perfil | Especifico | Visible | Unificar familia | Baja |
| `AST-ICON-013` | Crecimiento/desarrollo | ICON | Etapa | Perfil | Especifico | Visible | Unificar familia | Baja |
| `AST-ICON-014` | Corazon/prevencion | ICON | Etapa | Perfil | Especifico | Visible | Unificar familia | Baja |
| `AST-ICON-015` | Orientacion/seguimiento | ICON | Etapa | Perfil | Especifico | Variante no cerrada | Definir set movil | Media |
| `AST-ICON-016` | Escudo/candado contacto seguro | ICON | Seguridad/contacto | Todas | Compartido | Visible | Usar SVG unico | Alta |
| `AST-ICON-017` | Telefono | ICON | Canal | Inicio, Perfil, Contacto, Servicios | Compartido | Visible | Validar canal real | Alta |
| `AST-ICON-018` | WhatsApp | ICON/SOCIAL | Canal externo | Inicio, Perfil, Contacto, Servicios | Compartido | Marca de tercero | Validar lineamientos/URL | Alta |
| `AST-ICON-019` | Correo | ICON | Canal | Inicio, Perfil, Contacto, Servicios | Compartido | Visible | Validar correo real | Alta |
| `AST-ICON-020` | Flecha derecha | ICON | Avance/CTA | Todas | Global | Visible | Unificar estado/focus | Alta |
| `AST-ICON-021` | Instagram | SOCIAL | Red social | Footer | Global opcional | Marca de tercero | Confirmar URL/lineamientos | Media |
| `AST-ICON-022` | Facebook | SOCIAL | Red social | Footer | Global opcional | Marca de tercero | Confirmar URL/lineamientos | Media |
| `AST-ICON-023` | Estetoscopio | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-024` | Pulmones | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-025` | Cerebro | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-026` | Manzana | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-027` | Rostro de bebe | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Unificar familia | Media |
| `AST-ICON-028` | Crecimiento/regla/grafica | ICON | Servicio | Inicio, Servicios | Compartido | Visible | Definir simbolo canonico | Media |
| `AST-ICON-029` | Ubicacion/pin | ICON | Sede | Contacto | Especifico | Visible | Validar sedes reales | Alta |
| `AST-ICON-030` | Reloj/horario | ICON | Horarios | Contacto | Especifico | Visible | Unificar familia | Media |
| `AST-ICON-031` | Mapa plegado | ICON | Ubicacion/mapa | Contacto | Especifico | Visible | Definir mapa real | Media |
| `AST-ICON-032` | Advertencia/urgencia | ICON | Aviso | Contacto, Servicios | Compartido | Visible | Validar tono legal | Alta |
| `AST-ICON-033` | Chevron acordeon | ICON | FAQ/despliegue | Inicio, Contacto | Compartido | Visible | Unificar estados | Media |
| `AST-ICON-034` | Informacion | ICON | Badge/aviso | Servicios | Compartido potencial | Visible | Unificar con badges | Media |

## Recursos Globales

| Recurso | Uso global | Variantes requeridas | Bloqueante |
|---|---|---|---|
| `AST-LOGO-001` | Header y footer de todas las paginas | Color sobre claro, claro sobre oscuro, compacta movil | Si para produccion |
| `AST-LOGO-002` | Isotipo, favicon, patrones, marcador de mapa | Multicolor, lineal, monocromo, favicon | Si para identidad final |
| `AST-ICON-001` | Header movil | Normal, abierto/cierre pendiente | Si para navegacion movil |
| `AST-ICON-002` | CTA de agenda desktop | Claro/oscuro segun boton | Depende de destino de agenda |
| `AST-ICON-020` | CTAs, tarjetas, enlaces | Derecha, abajo/chevron separado | No, pero debe unificarse |
| `AST-BG-003` | Contacto seguro | Desktop/movil | No, CSS |
| `AST-BG-004` | Footer y hero home | Desktop/movil | No, CSS |
| `AST-SHAPE-001` | Decoracion de marca | Claro, oscuro, baja opacidad | No, pero requiere isotipo maestro |
| `AST-SHAPE-006` | Cards y contenedores | Desktop/movil | No, CSS |

## Recursos Compartidos

| Recurso | Paginas | Componentes | Observacion |
|---|---|---|---|
| Iconos de canales `AST-ICON-017` a `019` | Inicio, Servicios, Perfil, Contacto | ContactCTA, ContactChannelCard, SafeContactCard | Deben compartir estilo y estados de placeholder. |
| Iconos de servicios `AST-ICON-023` a `028` | Inicio, Servicios | ServiceCard, ServicesGrid | Inicio usa cards resumidas; Servicios usa catalogo completo. |
| Valores `AST-ICON-007`, `008`, `006` | Inicio, Perfil | TrustStrip, ValueCard | Profesionalismo puede usar `AST-ICON-009` o una variante de persona. |
| Avisos `AST-ICON-016`, `032`, `034` | Servicios, Perfil, Contacto, Footer | ContactCTA, ImportantNotice, EditorialStatusBadge | Separar seguridad, urgencia e informacion editorial. |
| Patron `AST-SHAPE-001` | Todas | Hero, Footer, ContactCTA, Notice | Debe aplicarse con baja opacidad y nunca sobre texto critico. |
| Badges `AST-BADGE-001` a `003` | Perfil, Servicios, Contacto | CredentialItem, ServiceCard, ChannelCard | Unificar lenguaje visual para "pendiente". |

## Consolidacion De Logotipo

| Variante | ID | Uso | Estado | Accion |
|---|---|---|---|---|
| Imagotipo horizontal color | `AST-LOGO-001-V01` | Header sobre fondos claros | Visible, maestro no confirmado | Solicitar SVG oficial |
| Imagotipo claro | `AST-LOGO-001-V02` | Footer/hero oscuro | Visible, maestro no confirmado | Solicitar SVG oficial |
| Isotipo multicolor | `AST-LOGO-002-V01` | Logo, cuadro de imagen, marcador mapa | Visible, maestro no confirmado | Solicitar SVG |
| Isotipo lineal | `AST-LOGO-002-V02` | Patron decorativo | Visible, derivable | Crear desde maestro |
| Favicon/app icon | `AST-LOGO-002-V03` | Pestana, favoritos, accesos directos | Ausente | Crear desde maestro |
| Monocromo alto contraste | `AST-LOGO-002-V04` | Accesibilidad/impresion/fondos especiales | Ausente | Definir si aplica |

Problemas detectados:

- El logo cambia escala y color por contexto; necesita variantes oficiales, no recortes de captura.
- El footer usa logo claro/monocromo; el header usa version color.
- El isotipo se usa como marca, patron, cuadro dentro de foto y marcador de mapa; conviene derivar todo desde un solo SVG maestro.

## Consolidacion De Fotografias Y Recortes

| ID | Recurso | Paginas | Uso | Recortes/variantes | Estado | Riesgo |
|---|---|---|---|---|---|---|
| `AST-PHOTO-002` | Hero Inicio con juguetes/textil | Inicio | Primera vista | Solo desktop visible | Original no confirmado | Derechos, falta version movil |
| `AST-PHOTO-003` | Ambiente perfil preview | Inicio | Bloque perfil resumido | Solo desktop visible | Original no confirmado | Puede duplicar o no el set de perfil |
| `AST-PHOTO-001` | Retrato profesional compuesto | Perfil | Hero perfil | Desktop horizontal y movil cerrado | Original no confirmado | Derechos, recorte, placeholder |
| `AST-PHOTO-004` | Hero Servicios desktop | Servicios | Encabezado | Desktop horizontal | Original no confirmado | Derechos, posible foto provisional |
| `AST-PHOTO-004-V02` | Hero Servicios movil | Servicios | Encabezado movil | Recorte organico; composicion distinta | No se confirma si es mismo archivo | Requiere regla responsive |
| `AST-PHOTO-005` | Hero Contacto desktop | Contacto | Encabezado | Desktop horizontal | Original no confirmado | Falta equivalente movil; derechos |

Requisitos generales de recorte:

- Mantener punto focal en objetos infantiles, texturas y marca cuando aparece el isotipo en cuadro.
- Preparar variantes horizontales y verticales donde haya uso en hero desktop/movil.
- No extraer fotografias desde capturas para produccion.
- No confirmar derechos ni origen sin evidencia.

## Familias De Iconos Consolidadas

| Familia | IDs | Rasgos | Inconsistencias | Recomendacion |
|---|---|---|---|---|
| Navegacion/acciones | `AST-ICON-001`, `002`, `020`, `033` | Linea, oliva, tamaño funcional | Chevron y flecha se mezclan como avance/despliegue | Definir set interactivo unico |
| Servicios pediatricos | `AST-ICON-023` a `028` | Linea fina en circulos pastel | Crecimiento aparece como regla/grafica segun contexto | Definir seis iconos canonicos |
| Credenciales | `AST-ICON-003` a `006` | Linea fina, circulos lavanda/sage | `AST-ICON-006` se comparte con valores | Separar significado o aceptar reutilizacion |
| Valores/principios | `AST-ICON-007` a `010` | Linea fina, semantica emocional | Profesionalismo y confianza podrian confundirse con seguridad | Mantener etiquetas visibles |
| Enfoque/etapas | `AST-ICON-011` a `015` | Linea en secuencia | Movil muestra menos hitos | Definir set responsive |
| Contacto/seguridad | `AST-ICON-016` a `019`, `029` a `032`, `034` | Linea funcional | WhatsApp/redes son marcas externas | Separar iconos propios de marcas de terceros |
| Redes sociales | `AST-ICON-021`, `022` | Marca de tercero en circulo | URLs no confirmadas | Ocultar o dejar no interactivo hasta tener URLs oficiales |

## Formas Decorativas Consolidadas

| ID | Recurso | Paginas | Puede ser CSS | Requiere SVG | Accion |
|---|---|---|---|---|---|
| `AST-SHAPE-001` | Petalos lineales/patron organico | Todas | Parcial | Si, desde isotipo | Recrear desde maestro |
| `AST-SHAPE-002` | Mascara retrato perfil | Perfil | Si | No | Implementar con CSS |
| `AST-SHAPE-003` | Linea de tiempo enfoque | Perfil | Si | No | Implementar con CSS |
| `AST-SHAPE-004` | Mascara organica hero movil | Servicios | Parcial | Posible | Definir si sera CSS clip-path o SVG |
| `AST-SHAPE-005` | Curva/arco hero Inicio | Inicio | Parcial | Posible | Reproducir sin raster |
| `AST-SHAPE-006` | Cards/contenedores redondeados | Todas | Si | No | Resolver con CSS |
| `AST-SHAPE-007` | Divisores finos | Inicio, Perfil, Contacto | Si | No | Resolver con CSS |

## Recursos Reproducibles Mediante CSS

| Recurso | IDs | Archivo grafico necesario | Motivo |
|---|---|---|---|
| Fondos planos de marca | `AST-BG-001` a `007` | No | Colores y bandas se resuelven con tokens. |
| Cards, badges, chips y contenedores | `AST-SHAPE-006`, `AST-BADGE-001` a `003` | No | Deben ser HTML/CSS por accesibilidad y responsive. |
| Sombras, bordes y radios | `AST-SHAPE-006` | No | Efecto de estilo, no activo grafico. |
| Divisores y lineas de tiempo simples | `AST-SHAPE-003`, `AST-SHAPE-007` | No | CSS permite adaptar escritorio/movil. |
| Mascara rectangular del retrato | `AST-SHAPE-002` | No | Border-radius/object-fit suficiente. |
| Layout de mapa card | `AST-MAP-001` parcialmente | Parcial | La base puede ser CSS, pero mapa/marcador requiere decision. |

## Recursos Que Deben Solicitarse

| Recurso | Motivo | Responsable sugerido | Prioridad |
|---|---|---|---|
| `AST-LOGO-001/002` SVG maestro y variantes | Identidad final, favicon, patrones | Cliente / disenador de marca | Critica |
| Fotografias originales `AST-PHOTO-001` a `005` | No deben extraerse de capturas | Cliente / fotografo / disenador | Alta |
| Confirmacion de derechos de fotografias | Produccion no puede asumir licencia | Cliente / legal | Alta |
| URLs oficiales de redes | Iconos visibles en footer | Cliente | Media |
| Canales reales de contacto | Iconos/CTAs dependen de datos reales | Cliente / operacion | Alta |
| Fuente/tipografia exacta | Marca menciona Josefin Sans como inferencia | Cliente / marca | Media |

## Recursos Que Deben Producirse O Recrearse

| Recurso | Produccion requerida | Razon | Prioridad |
|---|---|---|---|
| `AST-LOGO-002-V03` favicon/app icon | Crear desde isotipo | Ausente en bocetos | Alta |
| `AST-SHAPE-001` patron lineal | Recrear vectorialmente | No usar captura raster | Alta |
| Set final de iconos | Redibujar, exportar o elegir familia consistente | Hay muchas familias funcionales | Alta |
| Retrato profesional `AST-PHOTO-001` | Producir si el actual es placeholder/no licenciado | Recurso de confianza | Alta |
| Variantes responsive de fotografias | Exportar/producir | Faltan movil Inicio y Contacto; Servicios cambia composicion | Alta |
| Mapa `AST-MAP-001` | Mantener preview estatico/no interactivo hasta datos reales y URL aprobada | Mapa actual parece provisional | Alta |

## Archivos Maestros Pendientes

| Archivo maestro | Recursos afectados | Impacto |
|---|---|---|
| SVG logo horizontal | `AST-LOGO-001-*` | Header/footer no deben depender de raster. |
| SVG isotipo | `AST-LOGO-002-*`, `AST-SHAPE-001`, `AST-MAP-001` marcador | Bloquea favicon, patron y coherencia de marca. |
| Biblioteca/vector de iconos | `AST-ICON-*` | Evita mezcla de grosores y estilos. |
| Fotografias originales | `AST-PHOTO-*` | Necesarias para calidad, recorte, responsive y derechos. |
| Mapa/base de ubicacion | `AST-MAP-001` | Depende de sedes reales y decision de integracion. |
| Sistema de badges/chips | `AST-BADGE-*` | Debe ser HTML/CSS, pero requiere regla visual. |

## Problemas De Licencias, Derechos Y Privacidad

| Recurso | Riesgo | Evidencia | Validacion requerida | Prioridad |
|---|---|---|---|---|
| `AST-PHOTO-001` a `005` | Origen y derechos desconocidos | Fotografias visibles en capturas | Propiedad/licencia/autorizaciones | Alta |
| `AST-PHOTO-001` | Puede representar profesional o placeholder | Silueta/persona generica | Confirmar si sustituye retrato real | Alta |
| `AST-ICON-018` | Marca WhatsApp | Icono visible | Lineamientos oficiales y URL real | Alta |
| `AST-ICON-021/022` | Marcas Instagram/Facebook | Footer visible | URLs oficiales y uso de marca | Media |
| `AST-MAP-001` | Ubicacion/datos personales del consultorio | Mapa y sedes visibles | Sedes reales, URL/proveedor y privacidad; sin esos datos debe ser no interactivo | Alta |
| Avisos/footer | Texto legal y medico | Mensajes visibles | Revision juridica/contenido | Alta |

## Matriz Recurso-Pagina

| Recurso | Inicio | Servicios | Perfil | Contacto | Global | Observaciones |
|---|---|---|---|---|---|---|
| `AST-LOGO-001/002` | Si | Si | Si | Si | Si | Header/footer/patron. |
| `AST-PHOTO-001` | No | No | Si | No | No | Retrato perfil. |
| `AST-PHOTO-002` | Si | No | No | No | No | Hero Inicio, sin movil. |
| `AST-PHOTO-003` | Si | No | Probable no | No | No | Preview perfil; no confirmar como misma de perfil. |
| `AST-PHOTO-004` | No | Si | No | No | No | Hero Servicios desktop. |
| `AST-PHOTO-004-V02` | No | Si | No | No | No | Hero Servicios movil. |
| `AST-PHOTO-005` | No | No | No | Si | No | Hero Contacto desktop; movil no visible. |
| `AST-ILL-001` | No | Si | No | No determinado | No | Preparacion/contacto. |
| `AST-MAP-001` | No | No | No | Si | No | Mapa de sedes. |
| `AST-BG-001` | Si | No | Si | No | Compartido | Lavanda. |
| `AST-BG-003` | Si | Si | Si | Si | Compartido | Contacto seguro. |
| `AST-BG-004` | Si | Si | Si | Si | Si | Footer; tambien hero home. |
| `AST-SHAPE-001` | Si | Si | Si | Si | Si | Patron de petalos. |
| `AST-BADGE-001` | No | No | Si | No | No | Credenciales. |
| `AST-BADGE-002` | No | Si | No | No | Compartido potencial | Servicios. |
| `AST-BADGE-003` | No | No | No | Si | Compartido potencial | Contacto/canales. |
| `AST-ICON-001/002/020/033` | Si | Si | Si | Si | Si | Navegacion/acciones. |
| `AST-ICON-003` a `006` | Si parcial | No | Si | No | Compartido parcial | Credenciales/perfil preview. |
| `AST-ICON-007` a `010` | Si parcial | No | Si | No | Compartido parcial | Valores. |
| `AST-ICON-016` a `019` | Si | Si | Si | Si | Compartido | Contacto/canales. |
| `AST-ICON-021/022` | Probable | Si | Si | Si | Footer | URLs pendientes. |
| `AST-ICON-023` a `028` | Si | Si | No | No | Compartido | Servicios. |
| `AST-ICON-029` a `032` | No | No | No | Si | No | Sedes/horarios/urgencia. |

## Matriz Recurso-Componente

| Recurso | Componente | Obligatorio | Variante | Uso | Dependencia |
|---|---|---|---|---|---|
| `AST-LOGO-001/002` | Header | Si | Desktop/movil, claro/oscuro | Identidad/navegacion | Marca |
| `AST-LOGO-001/002` | Footer | Si | Claro sobre oliva | Identidad/cierre | Marca |
| `AST-ICON-001` | Header | Si en movil | Cerrado/abierto pendiente | Menu | UX responsive |
| `AST-ICON-002` | Header, Hero CTA | Probable | Claro/oscuro | Agenda | Decision de agenda |
| `AST-PHOTO-002` | HomeHero | Probable | Desktop; movil faltante | Primera vista | Fotografia/derechos |
| `AST-PHOTO-004` | ServicesHero | Probable | Desktop/movil | Ambientacion servicios | Fotografia/derechos |
| `AST-PHOTO-001` | ProfessionalHero, ProfessionalPortrait | Probable | Desktop/movil | Retrato | Cliente/legal |
| `AST-PHOTO-005` | ContactHero | Probable | Desktop; movil no visible | Ambientacion contacto | Fotografia/derechos |
| `AST-ICON-023` a `028` | ServiceCard, ServicesGrid | Si | Desktop/movil | Servicios | Iconografia |
| `AST-BADGE-002` | ServiceCard, EditorialStatusBadge | Si mientras haya pendientes | Largo/corto | Estado editorial | Contenido |
| `AST-ICON-003` a `006` | CredentialItem | Probable | Cards desktop/movil | Credenciales | Validacion humana |
| `AST-BADGE-001` | CredentialItem | Si mientras haya pendientes | Desktop/movil | Estado | Contenido |
| `AST-ICON-007` a `010` | TrustStrip, ValueCard | Probable | Desktop/movil | Valores | Iconografia |
| `AST-ICON-011` a `015` | Enfoque / Timeline | Probable | Desktop/movil | Etapas | UX responsive |
| `AST-ICON-016` a `020` | ContactCTA, SafeContactCard | Si | Desktop/movil | Contacto seguro | Datos reales |
| `AST-ICON-029` a `032` | LocationsHours, MapCard, UrgencyNotice | Si en Contacto | Desktop/movil | Sedes, horarios, urgencia | Datos reales/legal |
| `AST-ICON-033` | FaqList | Si si acordeon | Desktop/movil | Expandir | Estados accesibles |
| `AST-ILL-001` | ContactPreparationCard | Probable | Desktop/movil | Preparacion | Ilustracion |
| `AST-MAP-001` | MapCard / LocationsHours | Probable | Desktop/movil | Ubicacion | Sedes/proveedor |
| `AST-SHAPE-001` | Hero, ContactCTA, Footer, Notice | No | Responsive | Decoracion | Isotipo |
| `AST-SHAPE-006` | Cards, badges, panels | Si como estilo | Responsive | Estructura | CSS tokens |

## Duplicados E Inconsistencias Detectadas

| Recursos afectados | Inconsistencia | Impacto | Recomendacion | Prioridad |
|---|---|---|---|---|
| `AST-LOGO-001/002` | Varia color, escala y composicion por pagina | Identidad puede fragmentarse | Definir set oficial de lockups | Alta |
| `AST-PHOTO-004` vs `AST-PHOTO-004-V02` | Desktop y movil de Servicios parecen composiciones distintas | Produccion responsive no clara | Confirmar si son dos fotos o una direccion de recorte | Alta |
| Inicio | No hay version movil | No se pueden cerrar recortes ni recursos first view movil | Solicitar/disenar captura movil | Alta |
| Contacto | Hero desktop tiene foto; movil no muestra foto | Recurso puede ocultarse o cambiar | Definir regla responsive | Media |
| `AST-ICON-028` | Crecimiento aparece como regla/grafica segun contexto | Icono de servicio no canonico | Elegir simbolo definitivo | Media |
| `AST-ICON-011` | Planta significa enfoque y privacidad | Semantica puede confundirse | Definir variante o uso contextual | Media |
| `AST-BADGE-*` | Pendiente, verificable y proximamente disponible usan estilos distintos | Estados no unificados | Crear sistema de status badges | Alta |
| Footer | Desktop completo; movil variable por pagina | Legal/navegacion inconsistente | Definir footer responsive canonico | Alta |
| Navegacion | "Preguntas frecuentes" vs "Avisos importantes" | IA del sitio inconsistente | Excluir de navegacion canonica hasta aprobar contenido/ruta | Alta |
| Copyright | 2024 vs 2026 | Inconsistencia legal | Usar ano canonico/dinamico | Media |

## Recursos Faltantes

| Recurso faltante | Evidencia | Pagina/componente | Prioridad | Accion |
|---|---|---|---|---|
| Version movil de Inicio | `IMG-01` solo desktop | HomeHero, TrustStrip, Footer | Alta | Solicitar/disenar |
| Menu movil abierto | Capturas solo muestran hamburger cerrado | Header | Alta | Disenar estado abierto |
| Logo/isotipo SVG maestro | Visible en capturas, no archivo | Header/Footer/Favicon/Pattern | Critica | Solicitar |
| Favicon/app icons | No visible | Global | Alta | Producir desde isotipo |
| Fotografias originales | Todas las fotos son capturas | Heroes/previews | Alta | Solicitar/producir |
| Set final de iconos | Muchos iconos visibles sin maestro | Componentes repetidos | Alta | Seleccionar/redibujar |
| Mapa definitivo | Mapa actual parece esquematico/provisional | Contacto | Alta | Mantener preview estatico; definir datos/proveedor/formato antes de enlazar |
| Footer movil canonico | Varia o falta en Servicios/Perfil | Footer | Alta | Definir responsive |
| Estados interactivos | Hover/focus/open no visibles | Header, FAQ, Cards | Media | Definir en UI spec |

## Estado De Produccion

| Grupo | Diseno | Archivo maestro | Derechos | Variante movil | Estado general |
|---|---|---|---|---|---|
| Identidad | Visible | Pendiente | Pendiente de marca | Parcial | Bloqueado para produccion final |
| Fotografias | Visible | Pendiente | Pendiente | Parcial/incompleta | Bloqueado para produccion final |
| Iconos | Visible | Pendiente | Parcial por marcas de tercero | Parcial | Requiere unificacion |
| Fondos CSS | Definido | No aplica | No aplica | Definido | Listo conceptualmente |
| Formas/patrones | Visible | Pendiente isotipo | Pendiente de marca | Parcial | Requiere recreacion |
| Mapa | Visible | Pendiente | Pendiente por proveedor/datos | Visible en Contacto movil | Requiere decision |
| Badges/chips | Visible | No aplica | No aplica | Visible | Requiere sistema canonico |

## Backlog General Ordenado Por Prioridad

| Orden | ID tarea | Recurso | Accion | Responsable sugerido | Prioridad | Dependencias | Estado |
|---:|---|---|---|---|---|---|---|
| 1 | `AST-TASK-GLOBAL-001` | `AST-LOGO-001/002` | Solicitar SVG maestro y variantes oficiales | Cliente / marca | Critica | Marca | Pendiente |
| 2 | `AST-TASK-GLOBAL-002` | Fotografias `AST-PHOTO-001` a `005` | Confirmar origen, derechos y archivos originales | Cliente / legal | Critica | Aprobacion humana | Bloqueado |
| 3 | `AST-TASK-GLOBAL-003` | `AST-PHOTO-001` | Confirmar si retrato compuesto es definitivo o placeholder | Cliente / diseno | Alta | Derechos | Pendiente |
| 4 | `AST-TASK-GLOBAL-004` | Version movil Inicio | Solicitar o disenar captura responsive | UX / diseno | Alta | Direccion A+B | Pendiente |
| 5 | `AST-TASK-GLOBAL-005` | Header movil | Disenar estado de menu abierto | UX / frontend | Alta | Navegacion final | Pendiente |
| 6 | `AST-TASK-GLOBAL-006` | Footer responsive | Definir footer canonico desktop/movil | UX / legal | Alta | Enlaces legales | Pendiente |
| 7 | `AST-TASK-GLOBAL-007` | Set de iconos | Unificar familia, grosores, tamanos y colores | Diseno UI | Alta | Sistema visual | Pendiente |
| 8 | `AST-TASK-GLOBAL-008` | Badges/chips | Consolidar estados "pendiente", "verificable", "proximamente" | UX / contenido | Alta | Copy aprobado | Pendiente |
| 9 | `AST-TASK-GLOBAL-009` | `AST-MAP-001` | Mantener preview estatico/no interactivo y definir datos reales antes de enlazar | Producto / legal / frontend | Alta | Sedes reales, URL/proveedor | Pendiente |
| 10 | `AST-TASK-GLOBAL-010` | Canales y redes | Confirmar telefono, WhatsApp, correo y URLs sociales | Cliente / operacion | Alta | Datos reales | Pendiente |
| 11 | `AST-TASK-GLOBAL-011` | `AST-LOGO-002-V03` | Crear favicon/app icons desde isotipo aprobado | Diseno UI | Alta | Tarea 1 | Pendiente |
| 12 | `AST-TASK-GLOBAL-012` | `AST-SHAPE-001` | Recrear patron organico desde isotipo | Diseno UI | Media | Tarea 1 | Pendiente |
| 13 | `AST-TASK-GLOBAL-013` | Fotografias responsive | Definir recortes desktop/movil y focal points | Diseno UI / frontend | Media | Tarea 2 | Pendiente |
| 14 | `AST-TASK-GLOBAL-014` | Navegacion FAQ/Avisos | Mantener fuera de nav canonica hasta aprobar contenido y ruta | Producto / contenido | Alta | Arquitectura informacion | Pendiente |
| 15 | `AST-TASK-GLOBAL-015` | Estados interactivos | Definir hover/focus/open/disabled visuales | UX / frontend | Media | Componentes finales | Pendiente |

## Decisiones Pendientes

| ID | Decision | Recursos afectados | Responsable | Prioridad | Bloquea implementacion |
|---|---|---|---|---|---|
| `DEC-AST-GLOBAL-001` | Entregar logo/isotipo maestro | `AST-LOGO-001/002`, `AST-SHAPE-001`, favicon | Cliente / marca | Critica | Si, produccion final |
| `DEC-AST-GLOBAL-002` | Confirmar uso legal de fotografias actuales | `AST-PHOTO-001` a `005` | Cliente / legal | Critica | Si, produccion final |
| `DEC-AST-GLOBAL-003` | Definir si se produce sesion fotografica propia | `AST-PHOTO-*` | Cliente / diseno | Alta | No para prototipo, si para final |
| `DEC-AST-GLOBAL-004` | Resolver version movil de Inicio | HomeHero | UX / diseno | Alta | Si para responsive completo |
| `DEC-AST-GLOBAL-005` | Menu final: rutas principales dedicadas; FAQ/Avisos fuera de nav hasta aprobacion | Header, Footer, FAQ | Producto / contenido | Alta | Si para navegacion final |
| `DEC-AST-GLOBAL-006` | Definir destino de "Agendar cita" | Header, CTAs, `AST-ICON-002` | Producto / privacidad / legal | Critica | Si para CTA final |
| `DEC-AST-GLOBAL-007` | Confirmar datos reales de contacto/sedes | Contacto, mapa, canales | Cliente / operacion | Critica | Si para produccion |
| `DEC-AST-GLOBAL-008` | Usar mapa estatico/no interactivo hasta contar con URL/proveedor y datos aprobados | `AST-MAP-001` | Producto / privacidad / frontend | Alta | Si para Contacto final |
| `DEC-AST-GLOBAL-009` | Seleccionar/redibujar familia iconografica | Todos los `AST-ICON-*` | Diseno UI | Alta | No para prototipo, si para consistencia |
| `DEC-AST-GLOBAL-010` | Validar footer legal canonico | Footer, avisos, redes | Legal / contenido | Alta | Si para produccion |

## Resumen Ejecutivo

| Metrica | Resultado |
|---|---:|
| Recursos consolidados principales | 76 |
| Logotipos/identidad | 7 variantes registradas |
| Fotografias | 5 recursos principales + variantes |
| Ilustraciones | 1 recurso principal |
| Mapas | 1 recurso |
| Fondos CSS | 7 fondos/superficies |
| Formas decorativas | 7 recursos |
| Badges/chips | 3 familias |
| Iconos/sociales | 34 IDs |
| Recursos globales claros | 9 |
| Recursos con derechos pendientes | Fotografias, logo/isotipo, marcas sociales, mapa |
| Recursos listos conceptualmente via CSS | Fondos, cards, badges, divisores, mascaras simples |
| Bloqueantes de produccion visual | Logo maestro, derechos/fotos originales, contacto/sedes reales, footer legal |

Recursos criticos para reproducir adecuadamente el frontend:

1. `AST-LOGO-001/002` y variantes.
2. Fotografias originales y recortes `AST-PHOTO-001` a `005`.
3. Set iconografico canonico `AST-ICON-*`.
4. Sistema de estados visuales `AST-BADGE-*`.
5. Footer responsive y recursos legales.
6. Mapa/contacto real `AST-MAP-001`, `AST-ICON-017` a `019`, `AST-ICON-029` a `032`.

Proximo paso recomendado: cerrar primero los recursos maestros de identidad y derechos de
fotografia. Sin eso puede avanzarse en prototipo local con placeholders, pero no en una
produccion visual fiable.
