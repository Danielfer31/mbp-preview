# Mapa Estructural Del Sitio Segun Bocetos

Fecha: 2026-06-17

## 1. Validacion Del Inventario

Fuente validada: `docs/inventario-capturas-responsive.md`.

Nota: se conservan los identificadores del Modulo 1. Las rutas temporales originales del inventario ya no son la fuente visual directa; el set actual esta en `Bocetos/`, pero los IDs se mantienen por pagina/dispositivo.

| Pagina identificada | Imagenes asociadas | Escritorio | Movil | Nivel de certeza |
|---|---|---|---|---|
| Inicio | IMG-01 | Si | No | Alto |
| Servicios | IMG-02, IMG-05 | Si | Si | Alto |
| Perfil | IMG-03, IMG-06 | Si | Si | Alto |
| Contacto | IMG-04, IMG-07 | Si | Si | Alto |

Versiones faltantes: Inicio movil, tablet para todas las paginas, menu movil abierto, estados de acordeon abierto, estado expandido de "Ver mas servicios", sistema o destino de "Agendar cita".

Clasificaciones con certeza media: si "Preguntas frecuentes" y "Avisos importantes" son paginas separadas, si "Ver mas servicios" expande contenido o navega, si las flechas de tarjetas de servicios abren detalles individuales.

## 2. Paginas Confirmadas, Mencionadas Y Deducidas

| Elemento | Clasificacion | Evidencia visual | Imagenes relacionadas | Nivel de certeza | Confirmacion necesaria |
|---|---|---|---|---|---|
| Inicio | Pagina confirmada | Menu activo "Inicio", hero general y resumen de areas | IMG-01 | Alto | Ruta definitiva, normalmente `/` |
| Servicios | Pagina confirmada | Menu activo "Servicios"; titulo de servicios | IMG-02, IMG-05 | Alto | Si las tarjetas tienen detalle individual |
| Perfil | Pagina confirmada | Menu activo "Perfil"; pantalla profesional | IMG-03, IMG-06 | Alto | Datos publicables y credenciales aprobadas |
| Contacto | Pagina confirmada | Menu activo "Contacto"; canales y sedes | IMG-04, IMG-07 | Alto | Datos reales y canales activos |
| Preguntas frecuentes | Pagina o seccion mencionada | Nav en IMG-01, bloque FAQ en IMG-01/IMG-04/IMG-07, CTA "Ver todas" | IMG-01, IMG-04, IMG-07 | Medio | Mantener pendiente por `PH-FAQ`; no publicar respuestas sin aprobacion. |
| Avisos importantes | Pagina mencionada | Nav desktop en Servicios, Perfil y Contacto | IMG-02, IMG-03, IMG-04 | Alto | No crear destino sin contenido; evaluar integracion con `/privacidad`. |
| Aviso de privacidad | Pagina legal mencionada | Footer de Perfil | IMG-03 | Alto | Ruta y copy juridico |
| Terminos de uso | Pagina legal mencionada | Footer de Perfil | IMG-03 | Alto | Ruta y copy juridico |
| Aviso legal | Pagina legal mencionada | Footer de Perfil | IMG-03 | Alto | Confirmar si es distinta de aviso de privacidad |
| Politica de cookies | Pagina legal mencionada | Footer de Perfil | IMG-03 | Medio | Puede no aplicar si no hay cookies |
| Agendar cita | Accion externa o futura | Boton destacado en headers y hero | IMG-01, IMG-02, IMG-03, IMG-04 | Medio | Destino: contacto, agenda externa o CTA deshabilitado |
| Telefono | Accion externa | Canal de contacto | IMG-01, IMG-04, IMG-07 | Alto | Numero y esquema `tel:` |
| WhatsApp | Accion externa | Canal de contacto | IMG-01, IMG-04, IMG-07 | Alto | Numero y esquema oficial |
| Correo electronico | Accion externa | Canal de contacto | IMG-01, IMG-04, IMG-07 | Alto | Correo y esquema `mailto:` |
| Mapa / ubicacion | Preview estatico pendiente | Mapa visual y pin | IMG-04, IMG-07 | Medio | Usar recurso estatico/no interactivo hasta tener URL o coordenadas aprobadas. |
| Redes sociales | Accion externa potencial | Iconos Instagram/Facebook en footer | IMG-02, IMG-04, IMG-07 | Medio | Ocultar o dejar no interactivo hasta tener URLs oficiales. |

## 3. Ficha De Cada Pagina

### Pagina: Inicio

Estado: confirmada.
Ruta propuesta: `/`.
Nivel de certeza de la ruta: alto.
Imagenes relacionadas: IMG-01.
Versiones disponibles: escritorio.
Objetivo principal: presentar a la pediatra, generar confianza inicial y conducir a servicios, perfil, contacto o agendamiento.
Necesidad principal del usuario: entender rapidamente quien es la doctora, que ofrece y como avanzar.
Contenido principal esperado: hero, valores, resumen de servicios, resumen de perfil, contacto seguro, preguntas frecuentes y footer.
Accion principal: "Agendar cita".
Acciones secundarias: "Conocer servicios", "Ver todos los servicios", "Conocer mas", "Ver todas".
Pagina de origen probable: entrada directa, logo desde otras paginas.
Destinos probables: Servicios, Perfil, Contacto, Preguntas frecuentes, Agendar cita.
Presencia en menu principal: si.
Presencia en footer: si en varias pantallas.
Dependencias: contenido aprobado, decision del destino de agenda, datos de contacto.
Pendiente: captura movil y definicion de FAQ/Avisos.

### Pagina: Servicios

Estado: confirmada.
Ruta propuesta: `/servicios`.
Nivel de certeza de la ruta: alto.
Imagenes relacionadas: IMG-02, IMG-05.
Versiones disponibles: escritorio y movil.
Objetivo principal: listar servicios pediatricos y orientar al usuario sobre el canal de contacto adecuado.
Necesidad principal del usuario: saber si la consulta o necesidad administrativa corresponde a la practica.
Contenido principal esperado: catalogo de servicios, orientacion de canales, aviso importante y CTA hacia contacto.
Accion principal: consultar/contactar por canales oficiales.
Acciones secundarias: flechas de tarjetas, "Ver mas servicios", "Ver contacto", "Ver canales de contacto".
Pagina de origen probable: nav, home, footer.
Destinos probables: Contacto, detalles de servicios (pendiente), agenda (pendiente).
Presencia en menu principal: si.
Presencia en footer: si.
Dependencias: nombres y descripciones aprobadas de servicios.
Pendiente: si las tarjetas son clicables y si existen paginas individuales.

### Pagina: Perfil

Estado: confirmada.
Ruta propuesta: `/perfil`.
Nivel de certeza de la ruta: alto.
Imagenes relacionadas: IMG-03, IMG-06.
Versiones disponibles: escritorio y movil.
Objetivo principal: comunicar credenciales, enfoque profesional y principios de atencion.
Necesidad principal del usuario: evaluar confianza, formacion y forma de atencion antes de contactar.
Contenido principal esperado: presentacion profesional, especialidad, registro, experiencia, modalidad, principios, enfoque de atencion y CTA de contacto.
Accion principal: ir a contacto o agendar.
Acciones secundarias: revisar informacion legal en footer.
Pagina de origen probable: nav, home, footer.
Destinos probables: Contacto, Avisos importantes, paginas legales, Agendar cita.
Presencia en menu principal: si.
Presencia en footer: si.
Dependencias: validacion de credenciales, registro profesional y copy medico aprobado.
Pendiente: contenido final de credenciales y footer completo en movil.

### Pagina: Contacto

Estado: confirmada.
Ruta propuesta: `/contacto`.
Nivel de certeza de la ruta: alto.
Imagenes relacionadas: IMG-04, IMG-07.
Versiones disponibles: escritorio y movil.
Objetivo principal: ofrecer canales administrativos seguros, ubicacion, horarios y reglas de privacidad.
Necesidad principal del usuario: saber como contactar sin enviar informacion clinica y que hacer ante urgencias.
Contenido principal esperado: telefono, WhatsApp, correo, aviso de privacidad, sedes, horarios, mapa, urgencias y FAQ.
Accion principal: usar un canal administrativo confirmado.
Acciones secundarias: desplegar FAQ solo si hay contenido aprobado, ver mapa estatico y usar CTAs hacia canales.
Pagina de origen probable: nav, CTAs desde Inicio/Servicios/Perfil, footer.
Destinos probables: apps externas de telefono/WhatsApp/correo solo cuando existan datos aprobados; mapa sin destino hasta URL aprobada; FAQ/Avisos pendientes.
Presencia en menu principal: si.
Presencia en footer: si.
Dependencias: telefono, WhatsApp, correo, sede, horarios, responsable de privacidad.
Pendiente: canales reales y decision sobre mapa externo.

### Pagina: Preguntas frecuentes

Estado: mencionada.
Ruta propuesta: `/preguntas-frecuentes`.
Nivel de certeza de la ruta: medio.
Imagenes relacionadas: IMG-01, IMG-04, IMG-07.
Versiones disponibles: no como pagina propia; solo bloques.
Objetivo principal: resolver dudas administrativas y de seguridad antes del contacto.
Necesidad principal del usuario: confirmar como agendar, que no enviar, seguros, urgencias o cancelaciones.
Contenido principal esperado: listado de preguntas con respuestas aprobadas.
Accion principal: leer respuesta o volver a contacto.
Acciones secundarias: "Ver todas", desplegar acordeones.
Pagina de origen probable: Inicio, Contacto.
Destinos probables: Contacto, Avisos importantes.
Presencia en menu principal: si en IMG-01; no en IMG-02/IMG-03/IMG-04.
Presencia en footer: no determinada.
Dependencias: copy aprobado.
Pendiente: pagina independiente o seccion.

### Pagina: Avisos importantes

Estado: mencionada.
Ruta propuesta: `/avisos-importantes`.
Nivel de certeza de la ruta: alto como enlace; medio como contenido.
Imagenes relacionadas: IMG-02, IMG-03, IMG-04.
Versiones disponibles: ninguna pantalla propia.
Objetivo principal: reunir avisos medicos/administrativos y condiciones de uso del sitio.
Necesidad principal del usuario: entender limites del sitio, privacidad, urgencias y ausencia de consulta medica.
Contenido principal esperado: avisos de no diagnostico, no urgencias, no envio de informacion clinica y enlaces legales.
Accion principal: leer informacion preventiva.
Acciones secundarias: volver a Contacto o Inicio.
Pagina de origen probable: nav desktop y footer.
Destinos probables: Privacidad, Terminos, Contacto.
Presencia en menu principal: si en IMG-02/IMG-03/IMG-04.
Presencia en footer: si en IMG-02/IMG-03/IMG-04.
Dependencias: revision juridica/contenido.
Pendiente: alcance frente a legales y FAQ.

### Paginas Legales

Estado: mencionadas o deducidas.
Rutas propuestas: `/aviso-de-privacidad`, `/terminos-de-uso`, `/aviso-legal`, `/politica-de-cookies`.
Nivel de certeza: alto para privacidad/terminos/aviso legal por footer; medio para cookies.
Imagenes relacionadas: IMG-03 principalmente.
Objetivo: cubrir informacion legal, privacidad y condiciones de contacto.
Accion principal: lectura informativa.
Dependencias: aprobacion legal y decision de cookies.
Pendiente: si todas seran paginas separadas o una sola pagina de privacidad/terminos.

## 4. Propuesta De Rutas

| Pagina | Ruta propuesta | Tipo de pagina | Evidencia | Nivel de certeza | Alternativa |
|---|---|---|---|---|---|
| Inicio | `/` | Principal | Menu y logo | Alto | `/inicio` no recomendado |
| Servicios | `/servicios` | Principal | Menu activo y pagina propia | Alto | Seccion `/#servicios` solo si one-page |
| Perfil | `/perfil` | Principal | Menu activo y pagina propia | Alto | `/doctora` |
| Contacto | `/contacto` | Contacto | Menu activo y pagina propia | Alto | Usar `/contacto#canales` solo para CTAs contextuales hacia canales. |
| Preguntas frecuentes | Pendiente | Informativa | Nav IMG-01, bloques FAQ | Medio | Mantener omitida o en placeholder `PH-FAQ` hasta aprobar contenido. |
| Avisos importantes | Pendiente | Informativa/legal | Nav en IMG-02/03/04 | Alto | Integrar en `/privacidad` o crear ruta solo cuando exista contenido aprobado. |
| Aviso de privacidad | `/aviso-de-privacidad` | Legal | Footer IMG-03 | Alto | `/privacidad` |
| Terminos de uso | `/terminos-de-uso` | Legal | Footer IMG-03 | Alto | Seccion dentro de `/privacidad` |
| Aviso legal | `/aviso-legal` | Legal | Footer IMG-03 | Medio | Seccion dentro de `/privacidad` |
| Politica de cookies | `/politica-de-cookies` | Legal | Footer IMG-03 | Medio | Omitir si no hay cookies |
| Agendar cita | Pendiente | Servicio externo/accion | Botones visibles | Medio | `/contacto`, enlace externo o disabled |

## 5. Navegacion Principal De Escritorio

| Posicion | Elemento | Tipo | Destino probable | Estado activo visible | Imagenes donde aparece | Observaciones |
|---|---|---|---|---|---|---|
| 1 | Logotipo | Logotipo | `/` | No aplica | IMG-01, IMG-02, IMG-03, IMG-04 | Probablemente enlaza a Inicio |
| 2 | Inicio | Enlace interno | `/` | Activo en IMG-01 | IMG-01, IMG-02, IMG-03, IMG-04 | Consistente |
| 3 | Servicios | Enlace interno | `/servicios` | Activo en IMG-02 | IMG-01, IMG-02, IMG-03, IMG-04 | Ruta dedicada recomendada. |
| 4 | Perfil | Enlace interno | `/perfil` | Activo en IMG-03 | IMG-01, IMG-02, IMG-03, IMG-04 | Ruta dedicada recomendada. |
| 5 | Contacto | Enlace interno | `/contacto` | Activo en IMG-04 | IMG-01, IMG-02, IMG-03, IMG-04 | Ruta dedicada recomendada. |
| 6 | Preguntas frecuentes | Pendiente | Pendiente | No | IMG-01 | No incluir en nav canonica hasta resolver `PH-FAQ`. |
| 6 | Avisos importantes | Pendiente | Pendiente | No | IMG-02, IMG-03, IMG-04 | No incluir en nav canonica hasta definir contenido/ruta. |
| 7 | Agendar cita | Boton principal/accion | Pendiente | No | IMG-01, IMG-02, IMG-03, IMG-04 | Puede ser externo o ir a Contacto |

### Consistencia De La Navegacion De Escritorio

- Se repiten Inicio, Servicios, Perfil, Contacto, logo y Agendar cita.
- IMG-01 usa "Preguntas frecuentes"; IMG-02, IMG-03 e IMG-04 usan "Avisos importantes".
- La accion principal se mantiene como "Agendar cita".
- El estado activo es reconocible por subrayado.
- El logotipo probablemente enlaza al inicio, pero no esta demostrado.

## 6. Navegacion Movil

| Elemento movil | Visible en el boceto | Accion probable | Equivalente en escritorio | Estado representado | Confirmacion necesaria |
|---|---|---|---|---|---|
| Logotipo | Si | Ir a Inicio | Logotipo desktop | Cerrado | Confirmar destino |
| Hamburguesa | Si | Abrir menu | Nav horizontal | Cerrado | Layout del menu abierto |
| Enlaces de menu | No | Mostrar Inicio, Servicios, Perfil, Contacto, Avisos/FAQ | Nav desktop | Oculto | Orden y contenido |
| Agendar cita | No como header movil | Dentro del menu o CTA contextual | Boton desktop | No representado | Si aparece en menu movil |
| CTAs internos | Si | Ver contacto/canales/mas servicios | CTAs desktop | Visible | Destinos exactos |
| Footer | Parcial/variable | Navegacion secundaria y redes | Footer desktop | Visible en IMG-07 | Contenido completo por pagina |

### Menu Movil Esperado

Interpretacion recomendada: el menu cerrado debe contener Inicio, Servicios, Perfil y Contacto, usando las rutas dedicadas `/`, `/servicios`, `/perfil` y `/contacto`. Preguntas frecuentes y Avisos importantes no deben incluirse hasta tener contenido aprobado y ruta definida. "Agendar cita" puede aparecer como CTA destacado solo si mantiene estado seguro: deshabilitado o dirigido a contacto seguro, sin prometer agenda real.

## 7. Comparacion Responsive De Navegacion

| Elemento | Escritorio | Movil | Diferencia | Requisito que debe definirse |
|---|---|---|---|---|
| Logotipo | Visible con nav horizontal | Visible con hamburguesa | Se mantiene | Destino del logo |
| Menu principal | Visible completo | Oculto/cerrado | Cambia formato | Contenido y panel abierto |
| Estado activo | Subrayado | No visible | Se pierde en cerrado | Estado dentro del menu movil |
| Agendar cita | Boton persistente | No visible en header | Posible ocultamiento | Si va dentro del menu |
| Enlaces legales | En footer desktop | Reducidos o ausentes segun captura | Variacion | Footer movil definitivo |
| Redes sociales | En footer de algunas paginas | Visibles en IMG-07 | Variable | URLs y paginas donde aparecen |
| Contacto | CTAs y cards | Cards apiladas | Mismo contenido reorganizado | Destinos reales |

## 8. Inventario De CTA Y Enlaces

| CTA o enlace | Pagina de origen | Ubicacion general | Tipo de accion | Destino probable | Evidencia | Estado |
|---|---|---|---|---|---|---|
| Agendar cita | Inicio y headers desktop | Header/hero | Sistema de citas o contacto | Pendiente | IMG-01/02/03/04 | Pendiente; primario |
| Conocer servicios | Inicio | Hero | Navegacion interna | `/servicios` | IMG-01 | Confirmado visualmente; secundario |
| Ver todos los servicios | Inicio | Seccion servicios | Navegacion interna | `/servicios` | IMG-01 | Deducido |
| Conocer mas | Inicio | Perfil resumido | Navegacion interna | `/perfil` | IMG-01 | Deducido |
| Ver todas | Inicio | FAQ | Navegacion interna | `/preguntas-frecuentes` | IMG-01 | Pendiente |
| Flechas de tarjetas | Servicios | Cards | No determinado | Detalle de servicio o contacto | IMG-02, IMG-05 | Pendiente |
| Ver mas servicios | Servicios movil | Listado | Despliegue o navegacion | Mas tarjetas | IMG-05 | Pendiente |
| Ver contacto | Servicios movil / Perfil movil | CTA | Navegacion interna | `/contacto` | IMG-05, IMG-06 | Deducido |
| Ver canales / Ver canales de contacto | Contacto movil / Servicios desktop | CTA | Navegacion interna / ancla contextual | `/contacto#canales` desde otras paginas; `#canales` dentro de Contacto | IMG-02, IMG-07 | Decision funcional 2026-06-18 |
| Ver informacion de contacto | Perfil desktop | CTA | Navegacion interna | `/contacto` | IMG-03 | Deducido |
| Telefono | Contacto | Canal | Apertura de contacto | `tel:` | IMG-01, IMG-04, IMG-07 | Pendiente por datos |
| WhatsApp | Contacto | Canal | Apertura de contacto | `wa.me` | IMG-01, IMG-04, IMG-07 | Pendiente por datos |
| Correo electronico | Contacto | Canal | Apertura de contacto | `mailto:` | IMG-01, IMG-04, IMG-07 | Pendiente por datos |
| Acordeones FAQ | Inicio/Contacto | FAQ | Despliegue de informacion | Respuesta en pagina | IMG-01, IMG-04, IMG-07 | Deducido |

## 9. Navegacion Del Footer

| Elemento del footer | Tipo | Pagina o destino probable | Escritorio | Movil | Consistencia | Observaciones |
|---|---|---|---|---|---|---|
| Logotipo | Identidad | `/` | Si | Si en IMG-07 | Alta | Varia tamano/distribucion |
| Descripcion de practica | Identidad | No aplica | Si | Reducida | Media | Copy cambia levemente |
| Navegacion | Navegacion principal | Inicio, Servicios, Perfil, Contacto | Si | Parcial/no visible | Media | IMG-07 prioriza marca/redes |
| Avisos importantes | Informacion | `/avisos-importantes` | Si | No claro | Media | Aparece desktop |
| Privacidad y seguridad | Aviso | Informativo/legal | Si | Parcial | Alta | Mensaje de no informacion clinica |
| Aviso de privacidad | Legal | `/aviso-de-privacidad` | IMG-03 | No claro | Media | Requiere unificacion |
| Terminos de uso | Legal | `/terminos-de-uso` | IMG-03 | No claro | Media | Requiere unificacion |
| Aviso legal | Legal | `/aviso-legal` | IMG-03 | No claro | Media | Requiere unificacion |
| Politica de cookies | Legal | `/politica-de-cookies` | IMG-03 | No claro | Baja | Depende de cookies |
| Redes sociales | Externo potencial | Instagram/Facebook | IMG-02/04 | IMG-07 | Media | Ocultar o dejar no interactivo hasta URLs oficiales |
| Copyright | Legal | No aplica | 2024/2026 segun imagen | 2026 | Baja | Hay inconsistencia de ano |

Agrupacion: navegacion principal (Inicio, Servicios, Perfil, Contacto), informacion (Avisos importantes, FAQ), legal (privacidad, terminos, aviso legal, cookies), contacto (canales), redes sociales, avisos clinicos, identidad de marca.

## 10. Mapa De Relaciones Entre Paginas

```text
Inicio
|-- Servicios
|   |-- Ver mas servicios / detalle de servicio -> pendiente
|   `-- Contacto
|-- Perfil
|   `-- Contacto
|-- Contacto
|   |-- Telefono -> externo pendiente
|   |-- WhatsApp -> externo pendiente
|   |-- Correo -> externo pendiente
|   |-- Mapa -> preview estatico sin destino hasta URL aprobada
|   `-- Preguntas frecuentes -> omitida/placeholder hasta contenido aprobado
|-- Preguntas frecuentes -> destino pendiente por PH-FAQ
|-- Avisos importantes -> contenido legal/informativo pendiente
`-- Agendar cita -> destino por confirmar
```

| Pagina de origen | Elemento utilizado | Pagina o accion de destino | Relacion | Nivel de certeza |
|---|---|---|---|---|
| Cualquier desktop | Header nav | Inicio/Servicios/Perfil/Contacto | Navegacion principal | Alto |
| Cualquier desktop | Agendar cita | Agenda/contacto | CTA | Medio |
| Inicio | Conocer servicios | Servicios | CTA | Alto |
| Inicio | Conocer mas | Perfil | CTA | Medio |
| Inicio | Contacto seguro | Contacto/canales | CTA | Alto |
| Servicios | Ver canales de contacto | Contacto | CTA | Alto |
| Perfil | Ver informacion de contacto | Contacto | CTA | Alto |
| Contacto | Canales | Tel/WhatsApp/mail | Accion externa solo con datos aprobados | Alto como accion; medio por destino real |
| Contacto | FAQ | Acordeon o pagina | Seccion interna pendiente por `PH-FAQ` | Medio |
| Footer | Legales | Paginas legales | Footer | Medio |

## 11. Flujos Principales Del Usuario

| Flujo | Punto de entrada | Pasos | Accion final | Elementos faltantes | Nivel de certeza |
|---|---|---|---|---|---|
| Conocer servicios | Inicio o nav | Inicio -> Servicios -> leer servicios -> Contacto/agendar | Contactar o agendar | Detalles de servicio y destino de flechas | Alto |
| Conocer perfil profesional | Inicio o nav | Inicio -> Perfil -> credenciales/principios -> Contacto | Contactar/agendar | Credenciales validadas | Alto |
| Contactar al consultorio | Cualquier pagina | CTA/nav -> Contacto -> elegir canal | Tel/WhatsApp/correo | Datos reales y enlaces | Alto |
| Agendar una cita | Cualquier pagina | Agendar cita -> destino pendiente | Agenda externa o contacto | Sistema y politica de agenda | Medio |
| Consultar informacion importante | Nav/footer/FAQ | Avisos o FAQ -> leer aviso -> volver/contactar | Lectura informativa | Contenido y pagina independiente | Medio |

## 12. Paginas O Estados No Representados

| Elemento no representado | Evidencia de que podria existir | Tipo | Prioridad | Requiere diseno | Requiere confirmacion |
|---|---|---|---|---|---|
| Inicio movil | Home solo tiene desktop | Responsive | Alta | Si | Si |
| Menu movil abierto | Hamburguesa cerrada | Estado responsive | Alta | Si | Si |
| Avisos importantes | Nav desktop | Pagina informativa/legal | Alta | Si | Si |
| Preguntas frecuentes completas | CTA "Ver todas" | Pagina/seccion | Media | Si | Si |
| Paginas legales | Footer Perfil | Legal | Alta | Si o plantilla | Si |
| Sistema de agendamiento | CTA recurrente | Externo/futuro | Alta | No necesariamente | Si |
| Detalle individual de servicio | Flechas en tarjetas | Pagina/estado | Media | Si si se adopta | Si |
| Ver mas servicios expandido | CTA movil | Estado | Media | Si | Si |
| Acordeon FAQ abierto | Preguntas con chevron | Estado | Media | Si | Si |
| Mapa externo | Mapa visual | Accion externa | Media | No necesariamente | Si |
| Estados de hover/focus | No visibles | Interaccion | Media | Si en UI spec | Si |
| Confirmacion de cita | Agendar cita | Flujo externo | Baja/MVP diferido | Si si hay agenda | Si |

## 13. Inconsistencias Y Decisiones Pendientes

| Inconsistencia o duda | Imagenes afectadas | Impacto | Decision necesaria | Prioridad |
|---|---|---|---|---|
| "Preguntas frecuentes" vs "Avisos importantes" en nav | IMG-01 vs IMG-02/03/04 | IA y menu principal | Mantener ambas fuera de la navegacion canonica hasta aprobar contenido y ruta | Alta |
| Ano de copyright 2024 vs 2026 | IMG-01 vs IMG-02/03/04/07 | Legal/consistencia | Unificar ano dinamico o final | Media |
| "Pediatria" vs "Pediatra" | Varias imagenes y footer actual | Identidad profesional | Definir etiqueta oficial | Media |
| Agendar cita sin destino claro | IMG-01/02/03/04 | Flujo principal | Definir externo, contacto o deshabilitado | Critica |
| Footer diferente por pagina | IMG-01/02/03/04/07 | Navegacion secundaria | Definir footer canonico | Alta |
| Servicios desktop muestra 6; movil 4 + "Ver mas" | IMG-02/IMG-05 | Responsive/descubrimiento | Expandir, cargar o navegar | Media |
| Sedes desktop muestra dos; movil enfatiza una | IMG-04/IMG-07 | Informacion operativa | Confirmar sedes reales | Alta |
| CTA "Ver contacto", "Ver canales", "Ver informacion de contacto" | IMG-02/03/05/06/07 | Consistencia de accion | Unificar o mapear equivalencias | Media |
| Texto clinico/administrativo con placeholders | Todas | Produccion bloqueada | Reemplazar con contenido aprobado | Critica |
| Redes sociales visibles sin URLs | IMG-02/04/07 | Enlaces externos | Ocultar o dejar no interactivo hasta confirmar cuentas oficiales | Media |

## 14. Mapa Del Sitio Propuesto

### Nivel 1 - Paginas principales confirmadas

- Inicio (`/`) - confirmado por IMG-01.
- Servicios (`/servicios`) - confirmado por IMG-02, IMG-05.
- Perfil (`/perfil`) - confirmado por IMG-03, IMG-06.
- Contacto (`/contacto`) - confirmado por IMG-04, IMG-07.

### Nivel 2 - Paginas informativas mencionadas

- Avisos importantes - mencionado en nav desktop, pero sin ruta aprobada; evaluar integracion con `/privacidad`.
- Preguntas frecuentes - mencionado en IMG-01 y bloques FAQ; pendiente por `PH-FAQ`, sin ruta aprobada.

### Nivel 3 - Paginas legales mencionadas o deducidas

- Aviso de privacidad (`/aviso-de-privacidad` o `/privacidad`).
- Terminos de uso (`/terminos-de-uso`).
- Aviso legal (`/aviso-legal`).
- Politica de cookies (`/politica-de-cookies`) solo si aplica.

### Acciones o servicios externos

- Agendar cita - pendiente de destino y aprobacion.
- Telefono - externo, pendiente de dato real.
- WhatsApp - externo, pendiente de dato real.
- Correo electronico - externo, pendiente de dato real.
- Mapa - preview estatico/no interactivo hasta tener datos y URL aprobados.
- Redes sociales - ocultas o no interactivas hasta tener URLs oficiales.

## 15. Checklist De Decisiones Pendientes

### Paginas

- [ ] Confirmar paginas definitivas del MVP.
- [ ] Confirmar si Avisos importantes se integra en `/privacidad` y si FAQ tendra contenido aprobado.
- [ ] Confirmar si servicios tendran paginas individuales.
- [ ] Confirmar si legales seran paginas separadas o secciones de `/privacidad`.
- [ ] Solicitar o disenar Inicio movil.

### Rutas

- [ ] Aprobar `/`, `/servicios`, `/perfil`, `/contacto`.
- [ ] Aprobar destino futuro para Avisos importantes y/o Preguntas frecuentes si se publican.
- [ ] Definir rutas legales.
- [ ] Confirmar rutas externas o estados disabled.

### Navegacion

- [ ] Aprobar menu desktop canonico.
- [ ] Resolver contenido y rutas de "Preguntas frecuentes" y "Avisos importantes"; mientras tanto, excluirlos de navegacion canonica.
- [ ] Definir menu movil abierto.
- [ ] Confirmar si "Agendar cita" aparece en menu movil.
- [ ] Confirmar destino del logotipo.

### Acciones

- [ ] Definir destino de "Agendar cita".
- [ ] Definir comportamiento de flechas en tarjetas.
- [ ] Definir "Ver mas servicios".
- [ ] Confirmar telefono, WhatsApp, correo y mapa; hasta entonces mantener placeholders y mapa no interactivo.
- [ ] Confirmar si CTAs de contacto son navegacion interna o apertura externa.

### Footer

- [ ] Aprobar footer canonico para desktop y movil.
- [ ] Unificar copyright.
- [ ] Confirmar redes sociales.
- [ ] Confirmar enlaces legales.
- [ ] Mantener aviso de no enviar informacion clinica en todas las paginas.
