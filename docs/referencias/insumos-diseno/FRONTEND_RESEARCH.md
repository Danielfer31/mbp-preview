# Frontend Research

Fecha de consulta: 2026-06-17

## 1. Resumen ejecutivo

El frontend actual ya tiene una base correcta para un MVP medico: Astro estatico, contenido versionado, placeholders bloqueantes, CTAs seguros, aviso clinico persistente y una marca visual real basada en el playbook MBP. La oportunidad no es cambiar la identidad, sino convertirla en una experiencia mas profunda: mas editorial, mas humana, mas clara en movil y con senales de confianza mejor distribuidas.

Recomendacion principal de investigacion: evolucionar desde una pagina informativa plana hacia una experiencia de "consulta pediatrica serena": una narrativa corta que explique quien atiende, que servicios existen, como prepararse para contactar, que no se debe enviar por canales abiertos y por que la doctora genera confianza. El sitio debe mantener cero formularios, cero datos clinicos y cero tracking en el MVP.

Estado de decision: no hay direccion creativa seleccionada. La implementacion debe permanecer bloqueada hasta seleccion humana.

## 2. Diagnostico del diseno actual

### Hallazgos del playbook MBP

- Identidad esencial: confianza, tranquilidad, profesionalismo, armonico, sobrio y divertido.
- Paleta esencial: oliva `#2D320F`, lavanda `#DCCDFF`, sage `#C8CD91`, teal `#87AAAF`, crema `#F0F0E6`, blanco.
- Tipografia: Josefin Sans, peso ligero, titulares en mayusculas con tracking amplio.
- Recursos visuales: isotipo organico de cuatro lobulos, fotografias pediatricas calidas, superficies amplias, cards blancas y composicion aireada.
- Tono: sereno, familiar, profesional, sin dramatismo ni promesas medicas.

### Hallazgos del codigo actual

- Stack: Astro 6.4.6, CSS custom properties, componentes `.astro`, sin framework cliente.
- Paginas: inicio, perfil, servicios, contacto, privacidad, 404, sitemap y robots.
- Componentes: `Header`, `Footer`, `ServiceCard`, `SafeContactCard`, `LocationsHours`, `PlaceholderNotice`, `SeoHead`.
- Fortalezas: buen gobierno de privacidad, CTAs deshabilitados cuando faltan datos, disclaimers, skip link, focus visible y `prefers-reduced-motion`.
- Debilidades: la home no incluye secciones reales ancladas para `#servicios`, `#perfil` y `#contacto`; la navegacion apunta a anchors que hoy no existen en `index.astro`.
- Debilidades visuales: hero plano, profundidad limitada, poca narrativa, servicios poco diferenciados, tarjetas con icono generico repetido, falta de estructura para "como funciona la consulta" y confianza verificable.
- Contradiccion documental: `01-UI-SPEC.md` antiguo propone paleta terracota `#C17A4A`, pero `tokens.css` ya corrige hacia la paleta real MBP. La extension debe conservar la paleta real.
- Riesgo tecnico: `global.css` importa Google Fonts, mientras documentos anteriores pedian sistema de fuentes por privacidad/rendimiento. Debe decidirse si Josefin Sans se sirve localmente, se elimina o se justifica formalmente.
- Riesgo de accesibilidad: tracking muy amplio y titulares all-caps pueden afectar legibilidad en movil; el CSS ya reduce tracking bajo 380px, pero la extension debe definir limites mas finos por componente.

## 3. Metodologia de investigacion

La investigacion combina:

- Revision local del playbook MBP, paginas, componentes, tokens y contrato UI.
- Benchmark directo de salud: hospitales pediatricos, clinicas, health-tech, portales de educacion y plataformas de reserva.
- Benchmark indirecto: bienestar, SaaS, fintech, hospitalidad, producto digital y storytelling editorial.
- Revision de sistemas y fuentes: WCAG 2.2, NHS Service Manual, Material Design, Apple HIG, NN/g, Baymard y Core Web Vitals.

Criterios de evaluacion: confianza, claridad, accesibilidad, rendimiento, conversion administrativa, sensibilidad medica, mobile-first, mantenibilidad y coherencia con la marca MBP.

## 4. Tabla comparativa de referencias

### Referencias directas de salud

| Referencia | Tipo | Hallazgo util | Riesgo a evitar | Decision transferible |
|---|---|---|---|---|
| Mayo Clinic | Hospital/contenido medico | IA clara, busqueda fuerte, autoridad visible | Volverse enciclopedico | Navegacion por necesidades y contenido muy escaneable |
| Cleveland Clinic | Hospital/contenido | Acceso rapido a proveedores, ubicaciones y biblioteca | Exceso de menus | Bloque "encuentre rapidamente" para contacto, sede y servicios |
| Boston Children's Hospital | Pediatria hospitalaria | Jerarquia emocional y prueba institucional | Escala demasiado corporativa | Lenguaje familiar con senales de autoridad |
| CHOP | Pediatria hospitalaria | Contacto y directorios visibles | Densidad alta | Footer y contacto con datos utiles desde cualquier pagina |
| Nemours KidsHealth | Educacion pediatrica | Segmentacion por padres, ninos, adolescentes y educadores | Contenido medico sin aprobacion | Separar contenido informativo de accion administrativa |
| Maven Clinic | Salud familiar digital | Cards de programas claros, tono moderno | Demasiado B2B | Servicios como rutas de acompanamiento, no lista seca |
| One Medical | Atencion primaria | Promesa operacional simple y app-centric | Agenda real fuera de alcance | Reemplazar reserva por contacto humano claro |
| Carbon Health | Urgencia/primaria | Booking visible y orientado a rapidez | Sensacion transaccional | CTA persistente, pero sin capturar datos |
| Tia | Clinica especializada | Voz cercana y whole-person care | Copia demasiado aspiracional | Mostrar enfoque integral sin promesas clinicas |
| Zocdoc | Reservas medicas | Busqueda/accion inmediata | Flujo de reserva no permitido | Aprender claridad de CTA, no implementar booking |
| Neko Health | Prevencion/health-tech | Storytelling de precision y datos | Tecnologizar de mas la pediatria | Usar visualizacion ligera para procesos, no diagnostico |
| Modern Fertility | Wellness medico | Explica temas sensibles con calma | Marca demasiado comercial | Microcopy de tranquilidad y control del usuario |

### Referencias indirectas

| Referencia | Sector | Hallazgo util | Decision transferible |
|---|---|---|---|
| Headspace | Bienestar/mental health | Ilustracion, color y tono reducen ansiedad | Microinteracciones suaves y lenguaje calmado |
| Linear | SaaS | Jerarquia, densidad y movimiento contenido | Interfaces sobrias con estados muy claros |
| Stripe | Fintech/SaaS | Storytelling tecnico con capas visuales | Profundidad por capas, no decoracion gratuita |
| Airbnb | Reservas/hospitalidad | Confianza mediante fotos, ubicacion y expectativas | Fichas de sede e indicaciones preparatorias |
| Aman / hoteles boutique | Hospitalidad premium | Serenidad, espacio y fotografia ambiental | Premium sereno sin lujo ostentoso |
| Apple HIG | Producto digital | Movimiento con proposito y accesibilidad | Animar para orientar, no para entretener |
| GOV/NHS | Servicios publicos | Claridad extrema y patrones probados | Salud primero: lenguaje simple y accion clara |
| Editorial digital moderno | Medios | Titulares, ritmo y bloques narrativos | Home como historia breve con secciones escaneables |

### Sistemas, recursos y guias

| Fuente | Aporte |
|---|---|
| WCAG 2.2 | Base obligatoria para percepcion, operacion, comprension y robustez. |
| NHS Service Manual | Patrones de servicios de salud accesibles, contenido claro y componentes probados. |
| Material Design 3 | Tokens de movimiento, estados y componentes adaptativos. |
| Apple Human Interface Guidelines | Movimiento intencional, accesibilidad y reduccion de carga cognitiva. |
| NN/g | Confianza web: calidad visual, disclosure, contenido completo y conexion externa. |
| Baymard | Buenas practicas para formularios, labels y reduccion de ansiedad al pedir datos. |
| Google Core Web Vitals | LCP, INP y CLS como calidad percibida y SEO. |

## 5. Patrones detectados

- Sitios medicos confiables priorizan contacto, ubicacion, credenciales y claridad antes que efectos visuales.
- Los sitios pediatricos efectivos reducen ansiedad de padres con lenguaje directo, fotos humanas, servicios entendibles y pasos concretos.
- Las marcas health-tech usan cards, rutas, datos y microcopy para hacer temas complejos menos intimidantes.
- En movil, el valor esta en menos friccion: CTA claro, telefono/WhatsApp cuando este aprobado, mapa, horario y aviso clinico visible.
- Las animaciones exitosas son discretas: entrada de contenido, hover de tarjetas, sticky header y revelado progresivo. Parallax pesado, scrolljacking o video auto-play perjudican confianza.

## 6. Tendencias del sector

- Mobile-first real: la mayoria de benchmarks trata el movil como primer flujo, no como version comprimida.
- Privacidad visible: los sitios que piden datos explican por que; este MVP no debe pedirlos, asi que la privacidad se convierte en ventaja.
- Credenciales contextualizadas: no basta decir "especialista"; se debe ubicar registro, experiencia, servicios y limites de contacto cuando esten aprobados.
- Contenido educativo modular: FAQs, pasos y preparacion ayudan, pero todo debe pasar aprobacion medica.
- Diseno sereno con profundidad sutil: superficies, capas, fotos, sombras discretas y fondos por bandas.

## 7. Tendencias transferibles desde otros sectores

- Editorial premium: ritmo narrativo con secciones amplias, titulares breves y bloques de apoyo.
- SaaS de alta confianza: componentes compactos, estados claros y microinteracciones consistentes.
- Hospitalidad boutique: fotografia de espacio, luz natural y calma, util si existen imagenes reales del consultorio.
- Fintech responsable: disclosure visible, confianza por detalles operativos y lenguaje sin ambiguedad.
- Wellness: tono cercano y visuales suaves, siempre evitando infantilizar la pediatria.

## 8. Problemas y oportunidades

| Area | Problema actual | Oportunidad |
|---|---|---|
| Home | Narrativa corta y anchors ausentes | Convertir en pagina completa con servicios, perfil, contacto y confianza |
| Hero | Mucho espacio, poca profundidad | Hero con foto, capas organicas y accion secundaria clara |
| Servicios | Cards repetidas y contenido pendiente | Presentar servicios como categorias aprobadas, con descripciones bloqueadas |
| Perfil | Credenciales pendientes | Preparar estructura verificable sin inventar contenido |
| Contacto | Seguro pero frio | Explicar canales, limites, horarios y urgencias con mas calidez |
| Mobile | Funcional pero poco memorable | CTA inferior no invasivo, secciones mas cortas, cards apiladas |
| Motion | Existe base tecnica | Definir catalogo ligero: reveal, hover, nav, accordions, focus |

## 9. Principios de diseno recomendados

1. Confianza antes que impacto.
2. Cero friccion administrativa, cero captura de datos clinicos.
3. Marca MBP intacta: oliva, lavanda, sage, teal, crema, Josefin Sans o alternativa documentada.
4. Profundidad por composicion, fotografia y capas, no por efectos pesados.
5. Movimiento corto, reversible y respetuoso de `prefers-reduced-motion`.
6. Mobile-first para padres con prisa: contacto, horarios, ubicacion y limites.
7. Todo contenido medico debe ser aprobado o permanecer como placeholder seguro.

## 10. Conceptos creativos

Los conceptos completos estan desarrollados en `DESIGN_DIRECTIONS.md`.

Resumen:

- Direccion A: Consulta Serena y Familiar.
- Direccion B: Pediatria Editorial Preventiva.
- Direccion C: Precision Calida Contemporanea.
- Direccion D: Jardin Clinico Moderno.

Recomendacion de investigacion: Direccion A, con elementos editoriales de la B.

## 11. Recomendaciones por pagina y seccion

| Seccion | Recomendacion | Prioridad | Complejidad |
|---|---|---:|---:|
| Header | Mantener sticky, corregir anchors o enlazar a rutas reales | Critica | Baja |
| Home hero | Agregar composicion 60/40 con foto o placeholder editorial y trust strip | Alta | Media |
| Home servicios | Incluir bloque `id="servicios"` con 6 servicios confirmados | Critica | Media |
| Perfil | Incluir bloque `id="perfil"` en home con estructura de credenciales pendientes | Alta | Media |
| Contacto | Incluir bloque `id="contacto"` con CTAs seguros y aviso clinico | Critica | Media |
| Servicios | Variar iconos y agregar "que puede esperar la familia" solo si aprobado | Media | Media |
| FAQ | Agregar FAQ administrativo sin diagnostico | Alta | Media |
| 404 | Hacer mas util: volver a inicio, servicios y contacto | Media | Baja |
| Footer | Mantener disclaimer, mejorar scaneabilidad y enlaces | Alta | Baja |

## 12. Catalogo de interacciones

| Interaccion | Objetivo | Implementacion | Accesibilidad |
|---|---|---|---|
| Reveal escalonado | Dar ritmo al scroll | IntersectionObserver pequeno | Desactivado por defecto en reduced motion |
| Hover de cards | Señalar interactividad | `transform: translateY(-3px)` y sombra | Solo decorativo, sin depender de hover |
| Header con sombra | Orientar posicion | JS existente | Sin bloqueo si JS falla |
| Accordion FAQ | Ahorrar espacio movil | `<details><summary>` nativo | Teclado y semantica nativa |
| CTA sticky movil | Acceso rapido a contacto | Solo si canal aprobado o ruta contacto | No cubrir contenido, alto 44px minimo |
| Estados de contacto | Evitar enlaces falsos | `aria-disabled`, sin `href` | Mensaje visible de razon |

## 13. Wireframes textuales

### Home escritorio

1. Header sticky.
2. Hero 60/40: izquierda nombre, especialidad aprobada o placeholder seguro, CTA principal deshabilitado/habilitado segun contenido; derecha foto pediatrica real o placeholder de marca.
3. Trust strip: anos de experiencia, especialidad, ciudad y enfoque, solo si aprobados.
4. Servicios: 6 cards con iconos MBP y copy aprobado o placeholder.
5. Perfil: foto/placeholder, credenciales verificables, enfoque de atencion.
6. Como contactarnos: canales, limites, horarios, urgencia.
7. FAQ administrativo.
8. Footer con disclaimer.

### Home movil

1. Header compacto.
2. Hero de una columna, foto debajo o recorte superior.
3. CTA visible hacia contacto; si datos pendientes, texto seguro.
4. Servicios en cards apiladas.
5. Perfil en bloque corto.
6. Contacto antes de FAQ.
7. Footer simplificado.

## 14. Mockups visuales

No se generaron imagenes finales en esta etapa porque la instruccion pide iniciar implementacion solo despues de seleccionar direccion creativa. Para bocetos de seleccion, usar los prompts detallados incluidos en `DESIGN_DIRECTIONS.md`.

## 15. Riesgos y mitigacion

| Riesgo | Mitigacion |
|---|---|
| Inventar afirmaciones medicas | Usar placeholders y aprobacion humana |
| Aumentar JS innecesario | CSS nativo y JS menor para nav/reveal |
| Perder privacidad con fuentes externas | Decidir fuente local o fallback antes de implementar |
| Animaciones molestas | Movimiento solo con `prefers-reduced-motion: no-preference` |
| Diseno demasiado infantil | Mantener sobriedad MBP; infancia mediante fotografia y tono, no caricaturas |
| Produccion accidental | Mantener build de produccion bloqueado por placeholders |

## 16. Fuentes y enlaces

- Mayo Clinic: https://www.mayoclinic.org/
- Cleveland Clinic: https://my.clevelandclinic.org/
- Boston Children's Hospital: https://www.childrenshospital.org/
- Children's Hospital of Philadelphia: https://www.chop.edu/
- Nemours KidsHealth: https://kidshealth.org/
- Maven Clinic: https://www.mavenclinic.com/
- One Medical: https://www.onemedical.com/
- Carbon Health: https://carbonhealth.com/
- Tia: https://asktia.com/
- Zocdoc: https://www.zocdoc.com/
- Neko Health: https://www.nekohealth.com/se/en
- Modern Fertility: https://modernfertility.com/
- Headspace: https://www.headspace.com/
- Linear: https://linear.app/
- Stripe design article: https://stripe.com/blog/connect-front-end-experience
- NHS Service Manual: https://service-manual.nhs.uk/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Material Design 3: https://m3.material.io/
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines
- NN/g Trustworthiness in Web Design: https://www.nngroup.com/articles/trustworthy-design/
- Baymard form design: https://baymard.com/learn/form-design
- Google Core Web Vitals: https://developers.google.com/search/docs/appearance/core-web-vitals
- Healthcare Design Magazine, hospitality-driven fertility clinics: https://healthcaredesignmagazine.com/trends/rising-demand-for-fertility-spaces-fuels-hospitality-inspired-clinic-designs/68257/
