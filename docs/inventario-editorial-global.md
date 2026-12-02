# Inventario Editorial Global Del Sitio

Fecha: 2026-06-17

## 1. Alcance Y Fuentes

Este documento consolida el inventario editorial global para las paginas Inicio,
Servicios, Perfil y Contacto, usando solo evidencia disponible en el repositorio.

Fuentes usadas:

- `.planning/content/CONTENT-INVENTORY.md`
- `.planning/content/PLACEHOLDER-REGISTER.md`
- `docs/inventario-capturas-responsive.md`
- `docs/mapa-estructural-bocetos.md`
- `docs/segmentacion-servicios.md`
- `docs/analisis-servicios-sec-03.md`
- `docs/componentes-servicios-sec-03.md`
- `docs/inventario-visual-global.md`
- `docs/recursos-visuales-perfil.md`
- `src/content/**.json`
- `src/pages/index.astro`
- `src/pages/servicios.astro`
- `src/pages/perfil.astro`
- `src/pages/contacto.astro`
- `src/components/Header.astro`
- `src/components/Footer.astro`
- `src/components/SafeContactCard.astro`
- `src/components/LocationsHours.astro`
- `src/components/ServiceCard.astro`

No se recibieron inventarios editoriales completos por pagina. Por eso, esta
consolidacion diferencia entre contenido aprobado, candidato, placeholder, visible
en boceto e implementado en preview local.

## 2. Validacion De Entrada

| Dato | Resultado | Estado | Impacto |
|---|---|---|---|
| Paginas principales | Inicio, Servicios, Perfil, Contacto | Disponible | Base del inventario global |
| Capturas | `IMG-01` a `IMG-07` | Disponible | Inicio no tiene version movil |
| Inventarios editoriales por pagina | No encontrados como documentos separados | Parcial | La consolidacion usa bocetos, contenido estructurado y documentos previos |
| Inventario maestro `CNT-*` | `.planning/content/CONTENT-INVENTORY.md` | Disponible | Fuente canonica de candidatos |
| Placeholders `PH-*` | `.planning/content/PLACEHOLDER-REGISTER.md` y `src/content/**` | Disponible | Define bloqueos de produccion |
| Servicios / secciones / componentes | `SERVICIOS-SEC-03`, `CMP-SERVICIOS-*` | Parcial | Solo Servicios tiene analisis profundo de seccion y componentes |
| Aprobacion medica/legal | No cerrada | Pendiente | Bloquea produccion |

## 3. Reglas De Consolidacion

- Mantener todos los identificadores existentes.
- No convertir placeholders en datos reales.
- No elevar contenido `pendiente` o `verificar` a `aprobado`.
- Los contenidos `rechazado` no se publican ni se reutilizan como copy.
- Las variantes se mantienen solo cuando tienen una funcion clara por contexto,
  dispositivo o componente.
- Las diferencias entre boceto e implementacion se registran como contradiccion o
  decision pendiente, no como verdad final.

## 4. Paginas Y Rutas Consolidadas

| Pagina | Ruta canonica propuesta | Imagenes | Estado | Observaciones |
|---|---|---|---|---|
| Inicio | `/` | `IMG-01` | Confirmada | Falta version movil |
| Servicios | `/servicios` | `IMG-02`, `IMG-05` | Confirmada | Ruta dedicada recomendada para navegacion principal; evitar `/#servicios` en Header/Footer. |
| Perfil | `/perfil` | `IMG-03`, `IMG-06` | Confirmada | Ruta dedicada recomendada para navegacion principal; evitar `/#perfil` en Header/Footer. |
| Contacto | `/contacto` | `IMG-04`, `IMG-07` | Confirmada | Ruta dedicada recomendada para navegacion principal; CTAs contextuales pueden usar `/contacto#canales`. |
| Preguntas frecuentes | Seccion pendiente / futura ruta | `IMG-01`, `IMG-04`, `IMG-07` | Pendiente | Mantener omitida o en placeholder `PH-FAQ` hasta tener preguntas y respuestas aprobadas. |
| Avisos importantes | Contenido legal/informativo pendiente | `IMG-02`, `IMG-03`, `IMG-04` | Pendiente | No crear destino nuevo sin contenido; evaluar integrarlo en `/privacidad` o seccion de avisos. |
| Privacidad / legales | `/privacidad` u otras rutas legales | Footer de bocetos | Pendiente | Requiere revision legal |

## 5. Inventario Consolidado De Identidad

| ID | Contenido consolidado | Estado | Uso global | Responsable | Accion requerida |
|---|---|---|---|---|---|
| `CNT-I01` | Centro Pediatrico Integral 77 | pendiente | Marca comercial posible | Doctora / marca | Confirmar si existe y si se publica |
| `CNT-I02`, `PH-PUBLIC-NAME` | Doctora Maria Bernarlda Pacheco Martelo / Dra. Maria Bernarlda Pacheco Martelo | aprobado como nombre completo; forma publica pendiente | Header, hero, perfil, footer, metadata | Doctora | Definir forma publica exacta |
| `CNT-I03` | Forma corta del nombre profesional | pendiente | Header, footer, CTA, metadatos | Doctora / UX writing | Decidir forma corta |
| `PH-BRAND-NAME` | Sitio profesional de la doctora | placeholder no bloqueante | Metadatos / preview | Producto | Reemplazar si existe marca comercial aprobada |
| `PH-LOGO` | Monograma tipografico temporal | placeholder no bloqueante | Header/footer | Diseno / marca | Sustituir por logo aprobado |

Decision editorial sugerida, pendiente de aprobacion: usar una sola forma publica
en todo el sitio, por ejemplo `Dra. Maria Bernarlda Pacheco Martelo`, y reservar
`Maria Bernarda Pacheco` solo si marca confirma esa grafia. No se corrige el
nombre por inferencia.

## 6. Mensajes De Marca Y Enfoque

| ID | Contenido | Estado | Paginas / ubicacion | Riesgo | Accion |
|---|---|---|---|---|---|
| `CNT-M01` | Medicina pediatrica con proposito | pendiente | Inicio / hero o propuesta de valor | Afirmacion editorial sin aprobacion | Validar o reemplazar |
| `CNT-M02` | Cada nino llega con una historia | pendiente | Inicio / narrativa | Autoria y tono | Confirmar autoria |
| `CNT-M03` | Consulta sin afan, con tiempo para escuchar | pendiente | Inicio / Perfil | Promesa operativa | Confirmar capacidad real |
| `CNT-M04` | Enfoque integral | pendiente | Perfil / servicios | Alcance medico | Validacion medica |
| `CNT-M05` | Busqueda de la causa raiz | pendiente | Perfil / enfoque | Puede sonar como promesa clinica | Validacion medica |
| `CNT-M06` | Acompanamiento emocional a familias | pendiente | Inicio / Perfil | Alcance profesional | Validacion medica y editorial |
| Implementado sin `CNT-*` | Prevencion y promocion de la salud; Neurodesarrollo y crianza respetuosa; Acompanamiento integral de la familia; Nutricion y microbiota infantil | visible en preview, sin ID maestro asignado | Inicio / Perfil | Falta trazabilidad `CNT-*` | Asignar IDs o vincular a `CNT-M*` |

## 7. Servicios Consolidados

| ID | Nombre consolidado | Variantes encontradas | Estado | Paginas | Responsable | Accion requerida |
|---|---|---|---|---|---|---|
| `CNT-S01` | Consulta pediatrica general | Consulta pediatrica general / Consulta Pediatrica General / consulta general integral | pendiente | Inicio, Servicios | Doctora / UX writer | Confirmar nombre publicable |
| `CNT-S02` | Patologia respiratoria | Patologia respiratoria / Patologia Respiratoria | aprobado como prestado; descripcion pendiente | Inicio, Servicios | Doctora | Aprobar descripcion y alcance |
| `CNT-S03` | Conducta y desarrollo | Conducta y desarrollo / Conducta y Desarrollo / Conducta y desarrollo infantil | aprobado como prestado; descripcion pendiente | Inicio, Servicios, Perfil | Doctora | Aprobar descripcion y alcance |
| `CNT-S04` | Nutricion pediatrica | Nutricion pediatrica / Nutricion Pediatrica | aprobado como prestado; descripcion pendiente | Inicio, Servicios, Perfil | Doctora | Aprobar descripcion y alcance |
| `CNT-S05` | Atencion al recien nacido | Atencion al recien nacido / Atencion al Recien Nacido | aprobado como prestado; descripcion pendiente | Servicios | Doctora | Aprobar descripcion y alcance |
| `CNT-S06` | Control de crecimiento | Control de crecimiento / Control de Crecimiento | aprobado como prestado; descripcion pendiente | Inicio, Servicios | Doctora | Aprobar descripcion y alcance |
| `CNT-S07`, `PH-SPECIAL-PROGRAM-NAMES` | Programas pediatricos especiales | Programas pediatricos especiales | aprobado como prestado; nombres pendientes | Servicios / futuro | Doctora | Confirmar nombres y contenido |
| `CNT-S08` | Los Primeros 1.000 Dias | Nombre de programa legado | pendiente | No publicar todavia | Doctora | Confirmar si existe |
| `CNT-S09` | Ninos que se Enferman Mucho | Nombre de programa legado | pendiente | No publicar todavia | Doctora | Confirmar si existe |
| `CNT-S10` | Crecer Bien y Dormir Mejor | Nombre de programa legado | pendiente | No publicar todavia | Doctora | Confirmar si existe |
| `PH-SERVICE-DESCRIPTIONS` | Descripciones y alcances medicos | Descripcion detallada pendiente de aprobacion / Informacion disponible proximamente | pendiente, bloqueante | Servicios | Doctora | Aprobar copy medico antes de produccion |

Regla consolidada: publicar nombres confirmados de servicios solo cuando su estado lo
permita; no publicar descripciones medicas hasta que `PH-SERVICE-DESCRIPTIONS`
deje de bloquear produccion.

## 8. Datos Profesionales Y Credenciales

| ID | Contenido consolidado | Estado | Uso | Bloquea | Accion requerida |
|---|---|---|---|---|---|
| `CNT-C01` | Mas de 15 anos de experiencia en atencion pediatrica en Barranquilla y la Costa Caribe | aprobado, pendiente redaccion final | Perfil, Inicio | Si si se usa como afirmacion publica sin redaccion aprobada | Redactar version final y aprobar |
| `CNT-C02` | Mas de 2.500 familias atendidas | verificar | No publicar | Si | Aportar fuente cuantificable o retirar |
| `CNT-C03`, `PH-PROFESSIONAL-TITLE` | Especialidad en Medicina Pediatrica | verificar, bloqueante | Perfil, Inicio, schema futuro | Si | Verificar titulo y registro |
| `CNT-C04` | Patologia respiratoria o neumologia pediatrica | verificar | Perfil / servicios | Si | Confirmar titulo o convertir en area de interes validada |
| `CNT-C05` | Conducta y desarrollo infantil | verificar | Perfil / servicios | Si | Confirmar alcance exacto |
| `CNT-C06` | Fundadora y directora del centro | verificar | Perfil | Si si se publica | Confirmar |
| `CNT-C07` | Equipo de tres pediatras especializadas | verificar | No publicar en MVP si no hay evidencia | Si | Confirmar nombres y credenciales o retirar |
| `PH-PROFESSIONAL-REGISTRY` | Registro profesional pendiente | pendiente, bloqueante | Perfil / schema | Si | Aportar credencial verificable |
| `PH-AGE-RANGE` | Edades atendidas | pendiente, bloqueante | Perfil / servicios | Si | Confirmar rango atendido |
| `PH-CARE-MODALITY` | Modalidad de atencion | pendiente, bloqueante | Perfil / contacto | Si | Confirmar presencial, virtual o ambas |

## 9. Contacto, Sedes Y Horarios

| ID | Contenido consolidado | Estado | Uso | Responsable | Accion requerida |
|---|---|---|---|---|---|
| `CNT-I04`, `PH-CITY` | Barranquilla, Colombia / Barranquilla pendiente de confirmacion final | pendiente, bloqueante | Contacto, metadata | Doctora / administracion | Confirmar ciudad publicable |
| `CNT-I05`, `PH-ADDRESS` | Calle 77B #57-141, Oficina 619 / Informacion disponible proximamente | verificar, bloqueante | Contacto, mapa | Doctora / administracion | Confirmar direccion vigente |
| `CNT-O01`, `PH-WHATSAPP` | WhatsApp oficial | pendiente, bloqueante | Contacto, CTA | Administracion | Entregar numero oficial |
| `PH-PHONE` | Telefono | pendiente, bloqueante | Contacto, CTA | Administracion | Entregar numero publicable |
| `PH-EMAIL` | Correo electronico | pendiente, bloqueante | Contacto, CTA | Administracion | Entregar correo publicable |
| `CNT-O02`, `PH-PUBLIC-HOURS` | Lun-Vie 7:00-18:00, Sab 8:00-13:00 / Horario pendiente de confirmacion | verificar, bloqueante | Contacto | Administracion | Confirmar horario real |
| Dato recibido sin ID propio | `8pm- 6pm` | no interpretable | No publicar | Administracion | Corregir o descartar |
| `CNT-O06`, `PH-ALTERNATE-CHANNEL` | Canal alternativo | pendiente, bloqueante | Contacto seguro | Administracion | Definir canal humano alternativo |
| `CNT-O03` | Sura, Sanitas y Compensar | verificar | FAQ / contacto, si aplica | Administracion | Confirmar convenios antes de publicar |
| `CNT-O04` | Respuesta en menos de 2 horas | rechazado | No publicar | Producto | Mantener excluido |
| `CNT-O05` | Urgencias WhatsApp 24 horas | rechazado | No publicar | Producto / legal | Mantener excluido |

Regla de Contacto acordada el 2026-06-18: conservar los espacios de placeholders
para todos los datos operativos pendientes. Los canales no confirmados permanecen
deshabilitados, sin enlaces reales ni destinos inventados.

## 10. Avisos Consolidados

| ID | Aviso consolidado | Variantes encontradas | Estado | Ubicacion | Responsable | Accion |
|---|---|---|---|---|---|---|
| `PH-CLINICAL-MESSAGE-PROCEDURE`, `CNT-O08` | No enviar sintomas, diagnosticos, resultados, documentos medicos ni informacion clinica por canales de contacto | Footer persistente, contacto, tarjetas de contacto | pendiente, bloqueante | Global / Contacto | Legal / privacidad / doctora | Aprobar texto canonico |
| `PH-EMERGENCY-PROCEDURE`, `CNT-O07` | En emergencia, acudir al servicio de urgencias mas cercano o llamar a servicios de emergencia locales | Footer, Contacto | pendiente, bloqueante | Global / Contacto | Legal / doctora | Aprobar sin convertirlo en protocolo clinico |
| Sin `CNT-*` especifico | Sitio solo informativo; no sustituye consulta medica | Footer / aviso | pendiente de revision legal | Global | Legal | Asignar ID y aprobar |
| `PH-PRIVACY-OWNER` | Responsable de privacidad pendiente | pendiente, bloqueante | Privacidad / contacto | Humano designado | Designar responsable |
| `PH-LEGAL-REVIEW` | Revision juridica pendiente | pendiente, bloqueante | Legal / produccion | Legal | Registrar revision |

Regla consolidada: un solo aviso clinico/legal canonico debe alimentar footer,
contacto, tarjetas de contacto y paginas legales, con variantes breves solo cuando
el componente lo requiera.

## 11. Navegacion Consolidada

| Elemento | Bocetos | Implementacion actual | Estado | Decision |
|---|---|---|---|---|
| Inicio | `/` | `/` | Consistente | Mantener |
| Servicios | `/servicios` como pagina | `/#servicios` en Header/Footer; pagina `/servicios` existe | Contradictorio | Solucion recomendada: usar `/servicios` en Header/Footer. |
| Perfil | `/perfil` como pagina | `/#perfil` en Header/Footer; pagina `/perfil` existe | Contradictorio | Solucion recomendada: usar `/perfil` en Header/Footer. |
| Contacto | `/contacto` como pagina | `/#contacto` en Header/Footer; pagina `/contacto` existe | Contradictorio | Solucion recomendada: usar `/contacto` en Header/Footer; reservar `/contacto#canales` para CTAs contextuales. |
| Preguntas frecuentes | Visible en `IMG-01` | No en nav actual | Pendiente | Mantener fuera de nav hasta resolver `PH-FAQ` y relacion con Avisos importantes. |
| Avisos importantes | Visible en `IMG-02`, `IMG-03`, `IMG-04` | No en nav actual | Pendiente | No crear ruta hasta definir contenido; evaluar integracion con `/privacidad`. |
| Agendar cita | CTA principal en bocetos | `Agendar consulta` a `/#contacto` en header; `AGENDAR CITA` deshabilitado en home | Contradictorio | No prometer agenda real; mantener deshabilitado o dirigir a contacto seguro hasta flujo aprobado. |

## 12. CTA Consolidados

| CTA | Variantes | Estado | Destino canonico pendiente | Accion |
|---|---|---|---|---|
| Agendar cita | Agendar cita / Agendar consulta | Pendiente | Contacto, agenda futura o deshabilitado | Unificar texto y comportamiento |
| Conocer servicios | Conocer servicios / Ver todos los servicios | Parcial | `/servicios` | Mantener como navegacion interna |
| Conocer mas | Conocer mas | Parcial | `/perfil` | Mantener si apunta a perfil |
| Ver contacto | Ver contacto / Ver canales / Ver canales de contacto / Ver informacion de contacto / Ver formas de contacto | Parcial | `/contacto#canales` cuando el objetivo sea elegir canal; `/contacto` cuando el objetivo sea la pagina completa | Usar ancla solo como CTA contextual. |
| Ver mas servicios | `SERVICIOS-SEC-03-MOB-EL-01` | Pendiente | Expandir servicios 5 y 6 o navegar | Definir estado expandido |
| Flechas de tarjetas | `SERVICIOS-SEC-03-GR-01-IT-*` | Pendiente | Detalle, contacto o no interactivo | Definir antes de implementar detalle |
| Llamar ahora | Contacto | Deshabilitado por `PH-PHONE` | `tel:` futuro | Activar solo con dato aprobado |
| Enviar correo | Contacto | Deshabilitado por `PH-EMAIL` | `mailto:` futuro | Activar solo con dato aprobado |
| WhatsApp | Contacto | Deshabilitado por `PH-WHATSAPP` | `wa.me` futuro | Activar solo con dato aprobado |

## 13. Footer Consolidado

| Elemento | Estado | Identificadores | Observaciones |
|---|---|---|---|
| Marca / nombre profesional | Pendiente de forma publica | `CNT-I02`, `CNT-I03`, `PH-PUBLIC-NAME` | Unificar grafia entre header, footer y metadata |
| Navegacion principal | Contradictoria | Rutas de mapas y Header/Footer actual | Header/Footer usan anclas para Servicios/Perfil/Contacto |
| Aviso clinico persistente | Pendiente de revision | `PH-CLINICAL-MESSAGE-PROCEDURE`, `PH-EMERGENCY-PROCEDURE` | Es global y debe ser canonico |
| Legales | Pendiente | `PH-LEGAL-REVIEW` | Bocetos mencionan privacidad, terminos, aviso legal, cookies |
| Redes sociales | Pendiente | Sin `CNT-*` confirmado | URLs no confirmadas; no mostrar enlaces activos hasta confirmacion |
| Copyright | Inconsistente en bocetos; implementacion usa anio actual | Sin `CNT-*` | Definir regla: anio dinamico o anio fijo aprobado |

## 14. Contradicciones Y Repeticiones

| Hallazgo | Ubicaciones | Tipo | Prioridad | Recomendacion |
|---|---|---|---|---|
| `Preguntas frecuentes` vs `Avisos importantes` | `IMG-01` frente a `IMG-02/03/04` | Navegacion / IA | Alta | Mantener ambos fuera de navegacion canonica hasta aprobar contenido; FAQ queda por `PH-FAQ`. |
| Rutas de paginas dedicadas vs anclas en header/footer actual | `docs/mapa-estructural-bocetos.md`, `Header.astro`, `Footer.astro` | Arquitectura de informacion | Alta | Solucion recomendada: Header/Footer con rutas dedicadas; anclas solo para CTAs contextuales. |
| `Agendar cita` vs `Agendar consulta` | Bocetos, Header, Home | CTA | Alta | No resolver como agenda real sin flujo aprobado; usar estado deshabilitado o contacto seguro. |
| `Ver contacto`, `Ver canales`, `Ver formas de contacto` | Servicios, Perfil, Contacto | CTA | Media | Mantener variantes solo por jerarquia, con destino comun |
| Descripciones de servicios en boceto vs preview local omitido | `IMG-02/05`, `ServiceCard.astro` | Contenido medico | Critica | No publicar descripciones hasta aprobacion |
| Copyright 2024/2026 vs anio dinamico | Bocetos, Footer actual | Legal | Media | Definir regla legal |
| Footer completo en desktop vs parcial en movil | `IMG-05`, `IMG-06`, `IMG-07` | Responsive | Media | Definir footer movil canonico |
| Nombre `Maria Bernarda` vs `Maria Bernarlda` | Bocetos/docs/codigo | Identidad | Critica | Confirmar grafia oficial; no corregir por inferencia |

## 15. Contenido Global Y Especifico

| Contenido | Tipo | Identificadores | Global / especifico | Estado |
|---|---|---|---|---|
| Nombre profesional | Identidad | `CNT-I02`, `CNT-I03`, `PH-PUBLIC-NAME` | Global | Parcial |
| Especialidad / titulo | Credencial | `CNT-C03`, `PH-PROFESSIONAL-TITLE` | Global / Perfil | Verificar, bloqueante |
| Servicios | Servicios | `CNT-S01` a `CNT-S10`, `PH-SERVICE-DESCRIPTIONS` | Servicios, resumen en Inicio | Parcial |
| Aviso no enviar informacion clinica | Aviso | `CNT-O08`, `PH-CLINICAL-MESSAGE-PROCEDURE` | Global | Pendiente, bloqueante |
| Emergencias | Aviso | `CNT-O07`, `PH-EMERGENCY-PROCEDURE` | Global / Contacto | Pendiente, bloqueante |
| Contacto | Datos operativos | `CNT-O01`, `PH-PHONE`, `PH-EMAIL`, `PH-WHATSAPP`, `PH-ALTERNATE-CHANNEL` | Global / Contacto | Pendiente, bloqueante |
| Sede y ciudad | Ubicacion | `CNT-I04`, `CNT-I05`, `PH-CITY`, `PH-ADDRESS` | Contacto / schema | Pendiente, bloqueante |
| Horarios | Operacion | `CNT-O02`, `PH-PUBLIC-HOURS` | Contacto / schema | Verificar, bloqueante |
| Navegacion | IA | Rutas del mapa, Header/Footer actual | Global | Contradictorio |
| Footer | Legal / IA | Footer actual, legales pendientes | Global | Parcial |

## 16. Modelos Conceptuales Definitivos

### Modelo: Identidad Profesional

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| Nombre completo legal/publicable | Si | Parcial | `CNT-I02`, `PH-PUBLIC-NAME` |
| Forma corta | Si | Pendiente | `CNT-I03` |
| Titulo profesional | Si | Verificar | `CNT-C03`, `PH-PROFESSIONAL-TITLE` |
| Registro profesional | Si para produccion | Pendiente | `PH-PROFESSIONAL-REGISTRY` |
| Marca comercial | Opcional | Pendiente | `CNT-I01`, `PH-BRAND-NAME` |

### Modelo: Servicio

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| ID de contenido | Si | Disponible | `CNT-S*` |
| Nombre publicable | Si | Parcial | Inventario + bocetos |
| Descripcion corta | Si para publicacion final | Pendiente | `PH-SERVICE-DESCRIPTIONS` |
| Alcance medico | Si | Pendiente | Doctora |
| Icono | Opcional | Visible en boceto | `SERVICIOS-SEC-03-GR-01-IT-*` |
| Estado de aprobacion | Si | Disponible | `pending/verificar/aprobado/rechazado` |
| Destino de accion | Opcional | Pendiente | Flechas / CTA |

### Modelo: Canal De Contacto

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| Tipo de canal | Si | Disponible | Telefono, correo, WhatsApp |
| Valor publicable | Si | Pendiente | `PH-PHONE`, `PH-EMAIL`, `PH-WHATSAPP` |
| Href seguro | Si cuando exista valor | Pendiente | `tel:`, `mailto:`, `wa.me` |
| Aviso clinico breve | Si | Pendiente legal | `PH-CLINICAL-MESSAGE-PROCEDURE` |
| Canal alternativo | Si mientras falte canal principal | Pendiente | `PH-ALTERNATE-CHANNEL` |

### Modelo: Sede Y Horario

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| Nombre de sede | Opcional | No confirmado | Bocetos |
| Direccion | Si | Pendiente/verificar | `CNT-I05`, `PH-ADDRESS` |
| Ciudad | Si | Pendiente | `CNT-I04`, `PH-CITY` |
| Horario publico | Si | Verificar | `CNT-O02`, `PH-PUBLIC-HOURS` |
| Mapa / URL externa | Opcional | Pendiente | Bocetos contacto |

### Modelo: Aviso

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| ID | Si | Parcial | `PH-*`, requiere `CNT-*` para avisos legales |
| Texto canonico | Si | Pendiente | Legal / doctora |
| Variante breve | Opcional | Pendiente | Componentes de contacto |
| Nivel | Si | Disponible conceptual | Critico / importante / informativo |
| Responsable | Si | Disponible | Legal, privacidad, doctora |

### Modelo: CTA

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| Texto | Si | Parcial | Bocetos / preview |
| Jerarquia | Si | Parcial | Primario/secundario/auxiliar |
| Destino | Si | Pendiente en varios | Mapa estructural |
| Estado | Si | Disponible | Habilitado/deshabilitado/pendiente |
| Dependencia | Si | Disponible | Contacto, agenda, rutas |

### Modelo: Navegacion

| Campo | Obligatorio | Estado | Fuente |
|---|---|---|---|
| Etiqueta | Si | Parcial | Bocetos / Header |
| Ruta | Si | Contradictoria | Mapa vs Header/Footer actual |
| Contexto | Si | Disponible | Header/footer/mobile |
| Estado activo | Si | Visible en bocetos desktop | `IMG-01` a `IMG-04` |
| Version movil | Si | Parcial | Menu cerrado visible; abierto pendiente |

## 17. Priorizacion De Contenido Bloqueante

| Orden | Contenido | IDs | Motivo | Responsable |
|---|---|---|---|---|
| 1 | Grafia oficial y forma publica del nombre | `CNT-I02`, `CNT-I03`, `PH-PUBLIC-NAME` | Identidad global | Doctora |
| 2 | Titulo, registro y credenciales | `CNT-C03`, `PH-PROFESSIONAL-TITLE`, `PH-PROFESSIONAL-REGISTRY` | Credibilidad y schema medico | Doctora |
| 3 | Descripciones y alcances de servicios | `CNT-S01` a `CNT-S07`, `PH-SERVICE-DESCRIPTIONS` | Contenido medico | Doctora |
| 4 | Contacto real | `PH-PHONE`, `PH-EMAIL`, `PH-WHATSAPP`, `PH-ALTERNATE-CHANNEL` | CTA y operacion | Administracion |
| 5 | Sede, ciudad y horario | `CNT-I04`, `CNT-I05`, `CNT-O02`, `PH-CITY`, `PH-ADDRESS`, `PH-PUBLIC-HOURS` | Contacto y SEO local | Administracion / doctora |
| 6 | Procedimientos de mensajes clinicos y emergencias | `CNT-O07`, `CNT-O08`, `PH-CLINICAL-MESSAGE-PROCEDURE`, `PH-EMERGENCY-PROCEDURE` | Privacidad y seguridad | Legal / doctora |
| 7 | Navegacion final y CTA de agenda | Rutas, `Agendar cita`, `Agendar consulta` | Flujo principal | Producto |
| 8 | Legales y privacidad | `PH-PRIVACY-OWNER`, `PH-LEGAL-REVIEW` | Produccion | Legal / privacidad |

## 18. Backlog Editorial General

| ID de tarea | Contenido | Accion | Responsable | Prioridad | Dependencias | Estado |
|---|---|---|---|---|---|---|
| `ED-GLOBAL-001` | Nombre profesional | Confirmar grafia oficial y forma corta | Doctora | Critica | `CNT-I02`, `CNT-I03` | Pendiente |
| `ED-GLOBAL-002` | Titulo y registro profesional | Aportar evidencia verificable | Doctora | Critica | `CNT-C03`, `PH-PROFESSIONAL-REGISTRY` | Pendiente |
| `ED-GLOBAL-003` | Servicios | Aprobar nombres publicables y alcances | Doctora | Critica | `CNT-S01` a `CNT-S07` | Pendiente |
| `ED-GLOBAL-004` | Descripciones de servicios | Redactar y validar copy medico | UX writer / doctora | Critica | `PH-SERVICE-DESCRIPTIONS` | Pendiente |
| `ED-GLOBAL-005` | Programas especiales | Confirmar si existen nombres publicables | Doctora | Alta | `CNT-S07` a `CNT-S10` | Pendiente |
| `ED-GLOBAL-006` | Contacto | Entregar telefono, correo y WhatsApp oficiales | Administracion | Critica | `PH-PHONE`, `PH-EMAIL`, `PH-WHATSAPP` | Pendiente |
| `ED-GLOBAL-007` | Canal alternativo | Definir canal humano alternativo | Administracion | Alta | `PH-ALTERNATE-CHANNEL` | Pendiente |
| `ED-GLOBAL-008` | Sede y horarios | Confirmar direccion, ciudad y horarios | Administracion / doctora | Critica | `PH-ADDRESS`, `PH-CITY`, `PH-PUBLIC-HOURS` | Pendiente |
| `ED-GLOBAL-009` | Urgencias y mensajes clinicos | Aprobar redaccion preventiva | Legal / doctora | Critica | `PH-EMERGENCY-PROCEDURE`, `PH-CLINICAL-MESSAGE-PROCEDURE` | Pendiente |
| `ED-GLOBAL-010` | FAQ vs Avisos | Mantener FAQ omitida/placeholder y definir si Avisos se integra en `/privacidad` | Producto / contenido | Alta | Mapa de paginas, `PH-FAQ`, revision legal | Pendiente |
| `ED-GLOBAL-011` | Navegacion | Cambiar Header/Footer a rutas dedicadas y reservar anclas para CTAs contextuales | Producto / frontend | Alta | Decision IA | Listo para implementar |
| `ED-GLOBAL-012` | CTA agenda | Definir texto, destino y estado | Producto / administracion | Alta | Contacto o agenda futura | Pendiente |
| `ED-GLOBAL-013` | Footer legal | Definir enlaces legales, copyright y redes | Legal / contenido | Alta | Revision legal | Pendiente |
| `ED-GLOBAL-014` | Contenido implementado sin ID | Asignar IDs o retirar copy no trazado | Producto / contenido | Alta | Auditoria de copy | Pendiente |
| `ED-GLOBAL-015` | Textos alternativos | Redactar cuando existan recursos aprobados | Diseno / UX writer | Media | Recursos visuales aprobados | Pendiente |

## 19. Decisiones Pendientes

| ID | Decision | Afecta | Responsable | Prioridad | Bloquea produccion |
|---|---|---|---|---|---|
| `DEC-ED-001` | Grafia oficial: `Bernarda` vs `Bernarlda` y forma publica | Todo el sitio | Doctora | Critica | Si |
| `DEC-ED-002` | Usar paginas dedicadas en Header/Footer y anclas solo para CTAs contextuales | Header, footer, SEO | Producto | Alta | Si para IA final |
| `DEC-ED-003` | `Preguntas frecuentes` queda pendiente por `PH-FAQ`; Avisos importantes no tendra ruta hasta definir contenido legal | Nav, footer, contenido legal | Producto / legal | Alta | Si |
| `DEC-ED-004` | CTA de agenda: contacto, agenda futura o disabled | Header, heroes, CTA | Producto / administracion | Critica | Si |
| `DEC-ED-005` | Uso de descripciones medicas del boceto | Servicios | Doctora | Critica | Si |
| `DEC-ED-006` | Footer canonico desktop/movil | Footer | Legal / UX | Alta | Si |
| `DEC-ED-007` | Redes sociales oficiales: ocultar o dejar no interactivo hasta tener URLs | Footer / contacto | Doctora / marketing | Media | No si se ocultan |
| `DEC-ED-008` | Si se publican convenios/seguros | FAQ / contacto | Administracion | Media | No si se omiten |

## 20. Checklist Global

### Identidad

- [ ] Grafia oficial confirmada.
- [ ] Forma corta definida.
- [ ] Marca comercial confirmada o descartada.
- [ ] Logo/isotipo aprobado.

### Servicios

- [ ] Nombres finales aprobados.
- [ ] Descripciones medicas aprobadas.
- [ ] Alcances definidos.
- [ ] Programas especiales confirmados o retirados.

### Perfil

- [ ] Titulo profesional verificado.
- [ ] Registro profesional verificado.
- [ ] Experiencia redactada y aprobada.
- [ ] Modalidad y rango de edad confirmados.

### Contacto

- [ ] Telefono oficial.
- [ ] WhatsApp oficial.
- [ ] Correo oficial.
- [ ] Canal alternativo.
- [ ] Direccion/sedes.
- [ ] Horarios.

### Avisos Y Legal

- [ ] Aviso clinico canonico.
- [ ] Procedimiento ante mensajes clinicos.
- [ ] Procedimiento de urgencias sin triage.
- [ ] Privacidad revisada.
- [ ] Legales/footer revisados.

### Navegacion Y CTA

- [ ] Header canonico.
- [ ] Footer canonico.
- [ ] FAQ/Avisos resuelto; mientras tanto quedan fuera de navegacion canonica.
- [ ] CTA de agenda resuelto.
- [ ] Rutas finales confirmadas.

## 21. Resumen Ejecutivo

La consolidacion global identifica cuatro paginas principales confirmadas:
Inicio, Servicios, Perfil y Contacto. Los contenidos mas maduros son los nombres
de varios servicios prestados por la doctora y el nombre completo declarado, pero
la produccion sigue bloqueada por credenciales, contacto, sede, horarios, avisos
clinicos/legalidad y descripciones medicas.

Duplicados eliminados o centralizados:

- Servicios repetidos entre Inicio y Servicios.
- Avisos de no enviar informacion clinica.
- CTA de contacto.
- Marca/nombre profesional.
- Navegacion principal.

Variantes justificadas:

- CTA de contacto puede variar por contexto si apunta al mismo destino.
- Aviso clinico puede tener version larga en footer/contacto y breve junto a CTA.
- Servicios pueden tener resumen en Inicio y listado completo en Servicios.

Contradicciones prioritarias:

- `Preguntas frecuentes` vs `Avisos importantes`.
- Rutas de paginas dedicadas vs anclas en Header/Footer actual.
- `Agendar cita` vs `Agendar consulta`.
- Grafia del nombre profesional.
- Descripciones medicas visibles en bocetos pero no aprobadas para preview.

Proximo paso recomendado: resolver `ED-GLOBAL-001` a `ED-GLOBAL-004` antes de
redactar o aprobar cualquier copy final de pagina.
