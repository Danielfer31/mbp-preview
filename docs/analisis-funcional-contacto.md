# Analisis Funcional - Contacto

Fecha: 2026-06-18

## Alcance

Pagina: Contacto.
Ruta: `/contacto`.
Imagenes: `IMG-04`, `IMG-07`.
Secciones: `CONTACTO-SEC-01` a `CONTACTO-SEC-09`.

Este documento registra las decisiones funcionales tomadas a partir del analisis de
la pagina Contacto y de la respuesta humana del 2026-06-18. No introduce numeros,
direcciones, correos, URLs, respuestas FAQ ni integraciones externas.

## Decisiones Aplicadas

| ID | Tema | Decision funcional | Estado |
|---|---|---|---|
| `DEC-CONTACTO-001` | Canales reales | Mantener espacios y placeholders para telefono, WhatsApp, correo, sede, horarios y canal alternativo. | Aprobado para prototipo |
| `DEC-CONTACTO-002` | CTA "Ver canales" | Usar desplazamiento a la seccion de canales cuando el usuario ya esta en `/contacto`; desde otras paginas usar `/contacto#canales`. | Aprobado conceptualmente |
| `DEC-CONTACTO-003` | Mapa | Usar `MapPreview` estatico/no interactivo mientras no existan direccion, coordenadas o URL aprobadas. | Aprobado conceptualmente |
| `DEC-CONTACTO-004` | Marcador del mapa | El marcador no tiene destino hasta que exista URL o proveedor aprobado. Debe mostrarse como placeholder visual, no como enlace. | Pendiente por datos |
| `DEC-CONTACTO-005` | FAQ / Avisos | Mantener FAQ como seccion pendiente por `PH-FAQ`; no publicar respuestas ni crear pagina independiente hasta tener contenido aprobado. Avisos importantes se tratan como contenido legal/informativo pendiente. | Pendiente |
| `DEC-CONTACTO-006` | Redes sociales | No mostrar enlaces activos ni URLs ficticias. Reservar capacidad visual solo si se confirma que el footer debe mantener el espacio. | Pendiente por URLs |
| `DEC-CONTACTO-007` | Navegacion Header/Footer | Resolver la contradiccion usando rutas dedicadas para paginas principales: `/`, `/servicios`, `/perfil`, `/contacto`. Usar anclas solo para CTAs contextuales dentro de una pagina. | Recomendado |
| `DEC-CONTACTO-008` | Avisos asociados | Todo canal o CTA de contacto debe mantener visible el aviso de no enviar informacion clinica. | Aprobado |

## Regla De Placeholders

Los placeholders no son errores de contenido: son espacios seguros para datos que
todavia no deben publicarse. Mientras esten activos:

- Las tarjetas de telefono, WhatsApp y correo no deben tener `href`.
- No deben existir enlaces `tel:`, `mailto:` o `wa.me` ficticios.
- El canal alternativo debe mostrarse como pendiente si tampoco esta definido.
- Sedes, horarios, mapa y marcador deben evitar datos reales no aprobados.
- Ningun placeholder debe solicitar informacion al visitante.

## Comportamiento Por Componente

| Componente | Funcion | Comportamiento definido |
|---|---|---|
| `Header` | Navegacion global | Rutas dedicadas para paginas principales; estado activo por ruta. |
| `MobileNavigation` | Navegacion movil | Debe incluir las mismas rutas principales. Estado abierto sigue pendiente de diseno. |
| `ContactChannel` | Canal de contacto | Clicable solo con dato aprobado; deshabilitado con placeholder. |
| `PrivacyNotice` | Aviso de privacidad | Informativo, no interactivo, asociado a canales y CTAs. |
| `LocationCard` | Sede | Informativa hasta confirmar direccion/sede. |
| `ScheduleCard` | Horarios | Informativa hasta confirmar horario. |
| `MapPreview` | Ubicacion | Estatico/no interactivo mientras no haya URL o coordenadas aprobadas. |
| `EmergencyNotice` | Urgencias | Aviso informativo; no triage, no WhatsApp 24h, no recomendacion medica. |
| `FAQAccordion` | Preguntas frecuentes | Omitido o placeholder hasta tener preguntas y respuestas aprobadas. |
| `ContactCTA` | Llevar a canales | En `/contacto`, bajar a `#canales`; desde otras paginas, ir a `/contacto#canales`. |
| `Footer` | Cierre y legales | Rutas canonicas; redes inactivas/ocultas sin URLs oficiales. |
| `SocialLinks` | Redes sociales | No interactivo o no renderizado hasta confirmar URLs. |

## Requisitos Funcionales

| ID | Requisito | Prioridad | Estado |
|---|---|---|---|
| `RF-CONTACTO-001` | La seccion de canales debe tener un identificador estable `canales` para permitir `/contacto#canales`. | Alta | Listo para implementar |
| `RF-CONTACTO-002` | Los canales pendientes deben mostrarse como deshabilitados y sin enlace real. | Critica | Ya definido |
| `RF-CONTACTO-003` | Cada accion de contacto debe conservar junto a ella el aviso de no enviar informacion clinica. | Critica | Ya definido |
| `RF-CONTACTO-004` | El mapa debe iniciar como preview estatico sin enlace externo. | Alta | Listo para implementar |
| `RF-CONTACTO-005` | El marcador del mapa no debe tener destino hasta que exista URL aprobada. | Alta | Pendiente por datos |
| `RF-CONTACTO-006` | Las redes sociales no deben enlazar si no existen URLs oficiales. | Media | Pendiente por datos |
| `RF-CONTACTO-007` | Header y footer deben apuntar a rutas dedicadas para paginas principales. | Alta | Recomendado para siguiente ajuste |
| `RF-CONTACTO-008` | FAQ debe permanecer omitida o en placeholder hasta tener contenido aprobado. | Media | Pendiente |

## Solucion Recomendada Para Navegacion

Para resolver el problema entre rutas dedicadas y anclas:

1. Navegacion principal y footer:
   - Inicio: `/`
   - Servicios: `/servicios`
   - Perfil: `/perfil`
   - Contacto: `/contacto`

2. CTAs contextuales:
   - "Ver canales" desde otras paginas: `/contacto#canales`
   - "Ver canales" dentro de Contacto: `#canales`
   - "Agendar cita" permanece deshabilitado o dirigido a contacto seguro mientras no exista flujo aprobado.

3. Anclas internas:
   - Solo se usan dentro de paginas o para llevar a secciones especificas ya existentes.
   - No reemplazan la navegacion principal cuando existe pagina dedicada.

Esta solucion respeta el MVP estatico, evita prometer agenda real y reduce la
confusion de estado activo en header/footer.

## Pendientes Que No Deben Inventarse

| Pendiente | Placeholder / evidencia | Responsable sugerido |
|---|---|---|
| Telefono publicable | `PH-PHONE` | Administracion |
| WhatsApp oficial | `PH-WHATSAPP` | Administracion |
| Correo publicable | `PH-EMAIL` | Administracion |
| Canal alternativo | `PH-ALTERNATE-CHANNEL` | Administracion |
| Direccion / sede | `PH-ADDRESS`, `PH-CITY` | Administracion / Doctora |
| Horarios | `PH-PUBLIC-HOURS` | Administracion |
| URL o proveedor de mapa | `AST-MAP-001` | Producto / privacidad / frontend |
| Redes sociales | `AST-ICON-021`, `AST-ICON-022` | Doctora / marketing |
| FAQ | `PH-FAQ` | Contenido / Doctora |
| Avisos legales definitivos | `PH-LEGAL-REVIEW` | Legal / privacidad |

## Criterios De Aceptacion Conceptuales

### `FN-CONTACT-001` - Canal pendiente

Dado que un canal de contacto no tiene dato aprobado, cuando el visitante vea la
tarjeta del canal, entonces debe percibirla como pendiente o deshabilitada y no
debe poder abrir una aplicacion externa.

### `FN-CTA-001` - Ver canales

Dado que el visitante activa "Ver canales" desde otra pagina, cuando el sitio
navegue, entonces debe llegar a `/contacto#canales` y encontrar los canales con
sus estados seguros.

### `FN-MAP-001` - Mapa pendiente

Dado que no existe URL ni direccion aprobada, cuando el visitante vea el mapa,
entonces debe mostrarse como referencia visual o placeholder no interactivo, sin
abrir proveedor externo.

### `FN-SOCIAL-001` - Redes sin URL

Dado que no existen URLs oficiales de redes sociales, cuando se renderice el
footer, entonces no deben existir enlaces activos hacia redes ficticias.

### `FN-LEGAL-001` - Aviso asociado

Dado que el visitante esta por usar un canal de contacto, cuando vea o active el
canal, entonces el aviso de no enviar informacion clinica debe permanecer visible
en el mismo contexto funcional.
