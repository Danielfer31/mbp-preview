# Segmentacion Estructural - Pagina Servicios

Fecha: 2026-06-17

## Alcance

Este documento guarda el analisis estructural de la pagina **Servicios** a partir de:

- Imagen de escritorio: IMG-02.
- Imagen movil: IMG-05.
- Ruta propuesta: `/servicios`.
- Secciones indicadas para la ejecucion actual:
  - SERVICIOS-SEC-01 - Header.
  - SERVICIOS-SEC-02 - Hero de servicios.
  - SERVICIOS-SEC-03 - Cuadricula de especialidades.
  - SERVICIOS-SEC-04 - Orientacion de canales.
  - SERVICIOS-SEC-05 - Aviso importante.
  - SERVICIOS-SEC-06 - Contacto seguro.
  - SERVICIOS-SEC-07 - Footer.

No analiza en profundidad Inicio, Perfil o Contacto, aunque aparezcan en navegacion o enlaces.

## 1. Validacion De La Pagina

| Dato | Resultado | Evidencia | Nivel de certeza |
|---|---|---|---|
| Pagina probable | Servicios | Menu activo "Servicios", etiqueta "Servicios", hero de servicios | Alto |
| Ruta propuesta | `/servicios` | Informacion del Modulo 2 y navegacion principal | Alto |
| Imagen escritorio | IMG-02 | Captura completa de Servicios en escritorio | Alto |
| Imagen movil | IMG-05 | Captura movil con mismo titulo y tarjetas de servicios | Alto |
| Objetivo general | Presentar areas pediatricas y orientar hacia contacto seguro | Hero, tarjetas, bloque de canales y CTA de contacto | Alto |
| Accion principal | Consultar servicios y avanzar a canales de contacto | "Ver canales de contacto", "Ver contacto", tarjetas con flecha | Alto |
| Consistencia escritorio/movil | Misma pagina, version reorganizada | Mismo titulo, misma etiqueta, mismos primeros servicios | Alto |

No hay inconsistencia suficiente para detener la segmentacion. Se analiza unicamente Servicios.

## 2. Recorrido Visual General

Numero provisional de secciones: 7.

1. Header global con marca, navegacion y CTA.
2. Hero de servicios con titulo, texto introductorio e imagen pediatrica.
3. Cuadricula/listado de especialidades.
4. Orientacion sobre canales de contacto.
5. Aviso importante preventivo.
6. Contacto seguro y responsable.
7. Footer global.

En escritorio, el hero ocupa todo el ancho visual y combina texto a la izquierda con imagen a la derecha. La cuadricula usa contenedor central. Los bloques de orientacion, aviso y contacto aparecen como bandas o tarjetas anchas dentro del contenido.

En movil, el hero se vuelve una composicion vertical/mixta, las tarjetas se apilan y aparecen controles compactos como "Ver mas servicios".

## 3. Mapa Vertical

```text
Pagina: Servicios

|-- SERVICIOS-SEC-01 - Header
|-- SERVICIOS-SEC-02 - Hero de servicios
|   |-- SERVICIOS-SEC-02-A - Texto introductorio
|   `-- SERVICIOS-SEC-02-B - Imagen/ambientacion pediatrica
|-- SERVICIOS-SEC-03 - Cuadricula de especialidades
|   `-- SERVICIOS-SEC-03-A - Tarjetas de servicios pediatricos
|-- SERVICIOS-SEC-04 - Orientacion de canales
|   |-- SERVICIOS-SEC-04-A - Ilustracion de preparacion/contacto
|   `-- SERVICIOS-SEC-04-B - Canales: llamada, WhatsApp, correo
|-- SERVICIOS-SEC-05 - Aviso importante
|-- SERVICIOS-SEC-06 - Contacto seguro
|   |-- SERVICIOS-SEC-06-A - Mensaje preventivo
|   `-- SERVICIOS-SEC-06-B - CTA hacia contacto
`-- SERVICIOS-SEC-07 - Footer
```

## 4. Inventario De Secciones

| Orden | ID | Nombre sugerido | Tipo | Objetivo general | Inicio visual | Final visual | Certeza |
|---|---|---|---|---|---|---|---|
| 1 | SERVICIOS-SEC-01 | Header | Global / Navegacion | Identidad, navegacion y agenda | Parte superior fija visual | Cambio al hero | Alto |
| 2 | SERVICIOS-SEC-02 | Hero de servicios | Especifica / Promocional | Presentar la pagina | Fondo verde claro e imagen | Corte antes de tarjetas | Alto |
| 3 | SERVICIOS-SEC-03 | Cuadricula de especialidades | Especifica / Informativa | Mostrar servicios | Inicio de tarjetas | Fin de grilla / "Ver mas" movil | Alto |
| 4 | SERVICIOS-SEC-04 | Orientacion de canales | Compartida / Informativa | Explicar canales adecuados | Tarjeta/banda ilustrada | Antes del aviso o CTA | Medio |
| 5 | SERVICIOS-SEC-05 | Aviso importante | Compartida / Legal-informativa | Reforzar limites medicos | Tarjeta lila "Importante" | Fin de tarjeta | Alto |
| 6 | SERVICIOS-SEC-06 | Contacto seguro | Compartida / Contacto | Llevar a canales seguros | Banda turquesa | Antes del footer/aviso inferior | Alto |
| 7 | SERVICIOS-SEC-07 | Footer | Global / Legal | Cierre, navegacion, aviso y redes | Fondo oscuro | Fin de pagina | Alto en escritorio, bajo en movil |

## 5. Ficha Estructural De Cada Seccion

### SERVICIOS-SEC-01 - Header

**Ubicacion:** parte superior; anterior ninguna; posterior hero; ancho completo con contenido central.

**Proposito general:** marca, navegacion principal y acceso rapido a agenda.

**Limites visuales:** empieza en el borde superior; termina con el cambio de fondo al hero. Limite claro.

**Estructura interna:** fila horizontal en escritorio; logo a la izquierda, navegacion al centro y CTA a la derecha. En movil: logo y menu hamburguesa.

**Subsecciones detectadas:** marca, navegacion, CTA agenda.

**Elementos principales visibles:** logotipo, nombre, especialidad, enlaces, boton "Agendar cita", icono de calendario.

**Contenido general:** identidad y navegacion.

**Elementos dominantes:** marca, navegacion activa, CTA.

**Relacion con otras secciones:** prepara la entrada al hero y mantiene orientacion global.

**Naturaleza:** navegacional / estructural.

**Reutilizacion aparente:** global.

**Estado de definicion:** claramente definida.

**Dudas detectadas:** destino real de "Agendar cita"; menu movil abierto no visible.

**Nivel de certeza:** Alto.

### SERVICIOS-SEC-02 - Hero De Servicios

**Ubicacion:** debajo del header; anterior header; posterior tarjetas.

**Proposito general:** introducir servicios pediatricos con tono calido.

**Limites visuales:** fondo verde claro; termina antes de la zona blanca de tarjetas. Limite claro.

**Estructura interna:** escritorio con composicion dividida texto/imagen; movil con texto dominante e imagen recortada organica.

**Subsecciones detectadas:**

- SERVICIOS-SEC-02-A - Texto introductorio.
- SERVICIOS-SEC-02-B - Imagen/ambientacion pediatrica.

**Elementos principales visibles:** etiqueta "Servicios", titulo principal, parrafo, imagen pediatrica, forma decorativa.

**Contenido general:** presentacion de la pagina.

**Elementos dominantes:** titulo, imagen, fondo verde.

**Relacion con otras secciones:** abre la narrativa y da paso al catalogo.

**Naturaleza:** informativa / persuasiva.

**Reutilizacion aparente:** exclusiva de Servicios, con patron reutilizable de hero.

**Estado de definicion:** claramente definida.

**Dudas detectadas:** confirmar imagen final aprobada.

**Nivel de certeza:** Alto.

### SERVICIOS-SEC-03 - Cuadricula De Especialidades

**Ubicacion:** despues del hero; antes de orientacion de canales.

**Proposito general:** listar areas de atencion pediatrica.

**Limites visuales:** inicia con las primeras tarjetas; termina al cerrar la grilla o con "Ver mas servicios" en movil.

**Estructura interna:** escritorio en cuadricula de 3 columnas por 2 filas; movil en tarjetas apiladas.

**Subsecciones detectadas:**

- SERVICIOS-SEC-03-A - Tarjetas de servicios pediatricos.

**Elementos principales visibles:** 6 tarjetas en escritorio; 4 visibles en movil; iconos, titulos, descripciones, aviso de pendiente, flechas.

**Contenido general:** servicios pediatricos y estados de aprobacion.

**Elementos dominantes:** tarjetas, iconos circulares, titulos.

**Relacion con otras secciones:** materializa la promesa del hero y conduce hacia contacto.

**Naturaleza:** informativa / funcional.

**Reutilizacion aparente:** especifica, aunque las tarjetas son componente reutilizable.

**Estado de definicion:** parcialmente definida por descripciones pendientes.

**Dudas detectadas:** las flechas podrian abrir detalle o contacto; "Ver mas servicios" movil requiere confirmacion.

**Nivel de certeza:** Alto para estructura, medio para interaccion.

### SERVICIOS-SEC-04 - Orientacion De Canales

**Ubicacion:** debajo de servicios; en escritorio comparte fila con aviso importante.

**Proposito general:** orientar sobre cuando usar llamada, WhatsApp o correo.

**Limites visuales:** tarjeta clara en escritorio; en movil aparece reformulada como "Como prepararse para contactar?".

**Estructura interna:** escritorio con ilustracion lateral y tres canales; movil con ilustracion, texto y boton circular.

**Subsecciones detectadas:**

- SERVICIOS-SEC-04-A - Ilustracion de preparacion/contacto.
- SERVICIOS-SEC-04-B - Canales: llamada, WhatsApp, correo.

**Elementos principales visibles:** ilustracion de lista/florero, texto explicativo, tres canales con iconos.

**Contenido general:** preparacion administrativa para contacto.

**Elementos dominantes:** ilustracion, titulo, iconos de canales.

**Relacion con otras secciones:** conecta servicios con contacto seguro.

**Naturaleza:** informativa / transicional.

**Reutilizacion aparente:** compartida posible.

**Estado de definicion:** parcialmente definida.

**Dudas detectadas:** en movil cambia el texto y reduce canales visibles; confirmar si es la misma seccion o una variante.

**Nivel de certeza:** Medio.

### SERVICIOS-SEC-05 - Aviso Importante

**Ubicacion:** en escritorio junto a orientacion de canales; en movil no aparece completo como tarjeta equivalente dentro del tramo visible.

**Proposito general:** advertir que los canales no reemplazan consulta medica ni emergencias.

**Limites visuales:** tarjeta lila separada; claro en escritorio.

**Estructura interna:** bloque de icono, titulo y texto.

**Subsecciones detectadas:** no requiere subsecciones.

**Elementos principales visibles:** icono informativo, titulo "Importante", texto preventivo, decoracion floral.

**Contenido general:** aviso medico/legal.

**Elementos dominantes:** titulo, icono, fondo lila.

**Relacion con otras secciones:** refuerza el uso correcto antes del CTA.

**Naturaleza:** legal / informativa.

**Reutilizacion aparente:** compartida probable.

**Estado de definicion:** claramente definida en escritorio; no determinada en movil.

**Dudas detectadas:** el equivalente movil podria estar fusionado con el aviso inferior "No envie informacion clinica".

**Nivel de certeza:** Alto en escritorio, bajo en movil.

### SERVICIOS-SEC-06 - Contacto Seguro

**Ubicacion:** despues de orientacion/aviso; antes del footer.

**Proposito general:** conducir a canales oficiales con advertencia preventiva.

**Limites visuales:** banda turquesa de ancho amplio; limite claro.

**Estructura interna:** escritorio en fila con icono, texto y boton; movil apilada con boton ancho inferior.

**Subsecciones detectadas:**

- SERVICIOS-SEC-06-A - Mensaje preventivo.
- SERVICIOS-SEC-06-B - CTA hacia contacto.

**Elementos principales visibles:** icono de escudo/candado, titulo, texto, boton "Ver canales de contacto" o "Ver contacto".

**Contenido general:** contacto seguro y no envio de informacion clinica.

**Elementos dominantes:** fondo turquesa, titulo, CTA blanco.

**Relacion con otras secciones:** cierre funcional de la pagina antes del footer.

**Naturaleza:** contacto / funcional / preventiva.

**Reutilizacion aparente:** compartida probable.

**Estado de definicion:** claramente definida.

**Dudas detectadas:** unificar texto del CTA entre escritorio y movil.

**Nivel de certeza:** Alto.

### SERVICIOS-SEC-07 - Footer

**Ubicacion:** cierre de la pagina; visible completo en IMG-02.

**Proposito general:** cerrar con identidad, navegacion secundaria, redes y aviso.

**Limites visuales:** empieza con fondo verde oscuro; termina al borde inferior.

**Estructura interna:** varias columnas en escritorio; movil no visible completo en IMG-05.

**Subsecciones detectadas:** marca, descripcion, redes, navegacion, aviso/copyright.

**Elementos principales visibles:** logo, texto descriptivo, Instagram/Facebook, enlaces, aviso, copyright.

**Contenido general:** navegacion, legalidad, privacidad basica.

**Elementos dominantes:** fondo oscuro, marca, columnas de enlaces.

**Relacion con otras secciones:** cierre global del sitio.

**Naturaleza:** global / legal / navegacional.

**Reutilizacion aparente:** global.

**Estado de definicion:** claro en escritorio; pendiente en movil.

**Dudas detectadas:** footer movil no se confirma completo en IMG-05.

**Nivel de certeza:** Alto en escritorio, bajo en movil.

## 6. Elementos Globales

| Seccion | ID | Es global | Evidencia | Paginas donde parece repetirse | Variaciones visibles |
|---|---|---|---|---|---|
| Header | SERVICIOS-SEC-01 | Si | Marca/nav/CTA recurrentes | Inicio, Servicios, Perfil, Contacto | Desktop nav; movil hamburguesa |
| Navegacion principal | SERVICIOS-SEC-01 | Si | Enlaces principales | Paginas principales | "Avisos importantes" vs FAQ pendiente |
| CTA agenda | SERVICIOS-SEC-01 | Probable | Boton persistente desktop | Paginas desktop | No visible en header movil |
| Aviso medico | SERVICIOS-SEC-05 / SEC-06 | Probable | Mensajes preventivos | Servicios y Contacto | Puede variar de formato |
| Contacto seguro | SERVICIOS-SEC-06 | Probable | Bloque CTA compartido | Servicios, Perfil, Inicio | Texto del CTA varia |
| Footer | SERVICIOS-SEC-07 | Si | Cierre con marca/nav/legal | Paginas principales | Movil no confirmado aqui |

## 7. Secciones Compartidas Y Especificas

| ID | Seccion | Clasificacion | Posible repeticion | Diferencias detectadas | Confirmacion necesaria |
|---|---|---|---|---|---|
| SERVICIOS-SEC-01 | Header | Global | Todo el sitio | Desktop/movil | Menu movil abierto |
| SERVICIOS-SEC-02 | Hero | Especifica | Solo Servicios | Patron de hero reutilizable | Imagen final |
| SERVICIOS-SEC-03 | Especialidades | Especifica | Inicio puede resumir servicios | 6 desktop, 4 movil | Comportamiento "Ver mas" |
| SERVICIOS-SEC-04 | Orientacion de canales | Compartida | Contacto/avisos | Texto cambia en movil | Si es componente compartido |
| SERVICIOS-SEC-05 | Aviso importante | Compartida | Contacto/legales | No claro en movil | Equivalente movil |
| SERVICIOS-SEC-06 | Contacto seguro | Compartida | Inicio/Perfil/Servicios | CTA cambia | Copy definitivo |
| SERVICIOS-SEC-07 | Footer | Global | Todo el sitio | Movil pendiente | Footer canonico |

## 8. Segmentacion De Escritorio

| Orden | ID de seccion | Nombre | Composicion | Ancho visual | Secciones relacionadas |
|---|---|---|---|---|---|
| 1 | SERVICIOS-SEC-01 | Header | Fila horizontal | Ancho completo | Global |
| 2 | SERVICIOS-SEC-02 | Hero | Texto + imagen | Ancho completo | Pagina |
| 3 | SERVICIOS-SEC-03 | Especialidades | Grilla 3x2 | Contenedor central | Servicios |
| 4 | SERVICIOS-SEC-04 | Orientacion canales | Banda/tarjeta ancha | Contenedor central | Contacto |
| 5 | SERVICIOS-SEC-05 | Aviso importante | Tarjeta lateral | Contenedor central | Avisos |
| 6 | SERVICIOS-SEC-06 | Contacto seguro | Banda CTA | Contenedor central | Contacto |
| 7 | SERVICIOS-SEC-07 | Footer | Columnas | Ancho completo | Global |

```text
[HEADER]
[HERO: TEXTO | IMAGEN]
[CUADRICULA DE SERVICIOS 3x2]
[ORIENTACION DE CANALES | AVISO IMPORTANTE]
[CONTACTO SEGURO + CTA]
[FOOTER]
```

## 9. Segmentacion Movil

| Orden | ID movil | Nombre | Composicion movil | Equivalente escritorio | Certeza |
|---|---|---|---|---|---|
| 1 | SERVICIOS-MOB-SEC-01 | Header movil | Logo + hamburguesa | SERVICIOS-SEC-01 | Alto |
| 2 | SERVICIOS-MOB-SEC-02 | Hero movil | Texto grande + imagen organica | SERVICIOS-SEC-02 | Alto |
| 3 | SERVICIOS-MOB-SEC-03 | Servicios apilados | Cards verticales, 4 visibles | SERVICIOS-SEC-03 | Alto |
| 4 | SERVICIOS-MOB-SEC-04 | Ver mas servicios | Control textual con chevron | Parte de SERVICIOS-SEC-03 | Medio |
| 5 | SERVICIOS-MOB-SEC-05 | Prepararse para contactar | Tarjeta informativa + flecha | SERVICIOS-SEC-04 | Medio |
| 6 | SERVICIOS-MOB-SEC-06 | Contacto seguro | Banda turquesa apilada + CTA | SERVICIOS-SEC-06 | Alto |
| 7 | SERVICIOS-MOB-SEC-07 | Aviso inferior parcial | Aviso "No envie informacion clinica" | SERVICIOS-SEC-05 o SERVICIOS-SEC-07 | Bajo |

## 10. Correspondencia Estructural Preliminar

| Seccion de escritorio | Seccion movil equivalente | Correspondencia | Observacion |
|---|---|---|---|
| SERVICIOS-SEC-01 | SERVICIOS-MOB-SEC-01 | Reorganizada | Nav se oculta en hamburguesa |
| SERVICIOS-SEC-02 | SERVICIOS-MOB-SEC-02 | Directa | Misma funcion, composicion adaptada |
| SERVICIOS-SEC-03 | SERVICIOS-MOB-SEC-03/04 | Parcial | Movil muestra 4 servicios + control |
| SERVICIOS-SEC-04 | SERVICIOS-MOB-SEC-05 | Reorganizada | Cambia de canales explicitos a preparacion |
| SERVICIOS-SEC-05 | SERVICIOS-MOB-SEC-07 | No determinada | Puede estar fusionado o desplazado |
| SERVICIOS-SEC-06 | SERVICIOS-MOB-SEC-06 | Directa | CTA equivalente |
| SERVICIOS-SEC-07 | No visible completo | No visible | IMG-05 no confirma footer completo |

## 11. Elementos Fuera De La Estructura Principal

| Elemento | Imagen | Ubicacion | Seccion probable | Funcion aparente | Certeza |
|---|---|---|---|---|---|
| Flores/decoracion lineal | IMG-02/IMG-05 | Hero, aviso, contacto, footer | Decoracion interna | Identidad visual | Alto |
| Flechas en tarjetas | IMG-02/IMG-05 | Cards de servicios | SERVICIOS-SEC-03 | Accion o detalle | Medio |
| "Ver mas servicios" | IMG-05 | Bajo tarjetas | SERVICIOS-SEC-03 | Expandir listado | Medio |
| Boton circular con flecha | IMG-05 | Tarjeta preparacion | SERVICIOS-SEC-04 | Ir a contacto | Medio |
| Aviso inferior parcial | IMG-05 | Parte baja visible | SERVICIOS-SEC-05 o SERVICIOS-SEC-07 | Prevencion clinica | Bajo |

## 12. Limites Ambiguos

### Ambiguedad 1

**Observacion:** en escritorio, orientacion de canales y aviso importante comparten la misma fila visual.

**Interpretacion A:** son dos secciones independientes: orientacion y aviso.

**Interpretacion B:** forman una sola seccion informativa de preparacion/contacto.

**Recomendacion:** tratarlas como secciones separadas por funcion distinta.

**Nivel de certeza:** Medio.

**Confirmacion necesaria:** definir si el aviso sera componente global independiente.

### Ambiguedad 2

**Observacion:** en movil, "Ver mas servicios" aparece entre tarjetas y preparacion para contacto.

**Interpretacion A:** es parte de la seccion de servicios.

**Interpretacion B:** es una subseccion/control independiente.

**Recomendacion:** clasificarlo como control interno de SERVICIOS-SEC-03.

**Nivel de certeza:** Medio.

**Confirmacion necesaria:** estado expandido.

### Ambiguedad 3

**Observacion:** el aviso "No envie informacion clinica" aparece parcial al final de IMG-05.

**Interpretacion A:** equivale al aviso importante.

**Interpretacion B:** pertenece al footer o a una banda legal inferior.

**Recomendacion:** marcar como pendiente hasta ver captura completa.

**Nivel de certeza:** Bajo.

**Confirmacion necesaria:** parte inferior completa de Servicios movil.

## 13. Validacion De Completitud

- [x] Area de escritorio clasificada.
- [x] Header incluido.
- [x] Hero incluido.
- [x] Tarjetas de servicios incluidas.
- [x] Avisos incluidos en escritorio.
- [x] CTA asociado a contacto seguro.
- [x] Decoraciones registradas.
- [x] Versiones escritorio y movil separadas.
- [x] Identificadores IMG-02 e IMG-05 conservados.
- [x] Identificadores SERVICIOS-SEC-01 a SERVICIOS-SEC-07 conservados.
- [ ] Footer movil completo pendiente de confirmar.
- [ ] Estado expandido de "Ver mas servicios" pendiente.
- [ ] Menu movil abierto pendiente.

## 14. Resumen Estructural

- Nombre: Servicios.
- Ruta propuesta: `/servicios`.
- Imagenes analizadas: IMG-02 escritorio, IMG-05 movil.
- Numero de secciones de escritorio: 7.
- Numero de secciones moviles: 7, con una parcial/no confirmada.
- Numero de secciones globales: 2 claras, Header y Footer.
- Numero de secciones compartidas: 3 probables, orientacion, aviso y contacto seguro.
- Numero de secciones especificas: 2, hero y especialidades.
- Numero de limites ambiguos: 3.
- Seccion principal: SERVICIOS-SEC-03 - Cuadricula de especialidades.
- CTA principal: "Ver canales de contacto" / "Ver contacto".
- Estado general de definicion: alto en escritorio; medio-alto en movil por partes no visibles o estados pendientes.

| Orden | ID | Nombre definitivo propuesto | Clasificacion | Estado | Proximo analisis requerido |
|---|---|---|---|---|---|
| 1 | SERVICIOS-SEC-01 | Header | Global | Definido | Interaccion / responsive |
| 2 | SERVICIOS-SEC-02 | Hero de servicios | Especifica | Definido | Recursos visuales / contenido |
| 3 | SERVICIOS-SEC-03 | Especialidades pediatricas | Especifica | Parcial | Contenido / interaccion |
| 4 | SERVICIOS-SEC-04 | Orientacion de canales | Compartida | Parcial | Contenido / composicion |
| 5 | SERVICIOS-SEC-05 | Aviso importante | Compartida | Parcial en movil | Legal / responsive |
| 6 | SERVICIOS-SEC-06 | Contacto seguro | Compartida | Definido | Interaccion / copy |
| 7 | SERVICIOS-SEC-07 | Footer | Global | Parcial en movil | Responsive / legal |

## 15. Recomendacion Para El Siguiente Modulo

Priorizar `SERVICIOS-SEC-03 - Cuadricula de especialidades`, porque es el nucleo de la pagina y concentra las decisiones pendientes mas importantes:

- Cantidad de servicios visibles en movil.
- Comportamiento de flechas en tarjetas.
- Estado "Ver mas servicios".
- Nivel de detalle permitido para descripciones aun pendientes de aprobacion.

