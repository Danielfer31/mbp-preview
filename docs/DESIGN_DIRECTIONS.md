# Design Directions

Estado: direccion seleccionada.

Decision vigente: **A+B - Consulta Serena y Familiar con narrativa editorial preventiva**.

Fecha de seleccion: 2026-06-17.

Aprobacion humana: usuario coordinador del proyecto en conversacion Codex.

Alcance de la decision: direccion visual y narrativa para el sitio publico. La nueva
solicitud de registro administrativo de cita requiere especificacion separada porque implica
tratamiento de datos personales.

Regla de avance: los cambios visuales pueden planificarse usando A+B como base. No implementar
captura o almacenamiento de datos personales hasta cerrar privacidad, seguridad, responsable
humano y revision legal aplicable.

## Base comun obligatoria

Todas las direcciones conservan:

- Identidad MBP: oliva, lavanda, sage, teal, crema y blanco.
- Tono: confianza, tranquilidad, profesionalismo, armonia, sobriedad y calidez.
- Stack: Astro estatico, CSS tokens, componentes `.astro`, JS minimo.
- Privacidad: sin formularios, sin tracking, sin almacenamiento de datos clinicos.
- Accesibilidad: WCAG 2.2 AA, foco visible, touch targets de 44px, movimiento reducido.
- Contenido: ningun diagnostico, triage o recomendacion medica automatizada.

## Direccion A: Consulta Serena y Familiar

### Idea central

Una experiencia que se siente como llegar a una consulta pediatrica tranquila: clara, humana, ordenada y confiable. La marca se apoya en fotografia calida, superficies amplias y una narrativa corta para padres.

### Sensacion

Calma inmediata, acompanamiento, seguridad y cercania profesional.

### Perfil de paciente beneficiado

Padres y cuidadores que quieren confirmar rapido si la doctora atiende lo que necesitan, donde esta ubicada y como contactar sin sentirse abrumados.

### Relacion con el playbook

Es la extension mas fiel al playbook: conserva lavanda como entrada emocional, oliva como autoridad, sage como soporte y teal como canal de contacto.

### Paleta sugerida

- Fondo principal: crema `#F0F0E6`.
- Hero: lavanda `#DCCDFF` con bloque fotografico.
- Accion: oliva `#2D320F`.
- Secciones de servicios: sage suave.
- Contacto: teal con crema y oliva.

### Tipografia

Josefin Sans para headings y labels. Reducir tracking en parrafos, botones largos y movil. Titulares mayusculos solo para bloques principales.

### Fotografia

Luz natural, primeros planos no identificables de infancia, manos, juguetes de madera, consultorio real, sin escenas clinicas invasivas. Evitar fotos stock de doctores sonriendo sin contexto.

### Formas y recursos

Isotipo organico como patron de fondo muy sutil. Cards blancas con radios moderados. Divisores suaves por bandas de color.

### Espaciado

Secciones amplias en desktop, bloques compactos en movil. Mantener ritmo editorial: hero, confianza, servicios, perfil, contacto.

### Tarjetas y superficies

Cards blancas, borde sage claro, sombra minima. Cards de servicios con iconos especificos y descripcion segura.

### Profundidad visual

Media. Profundidad por capas, imagen, bandas y sombras suaves.

### Animaciones

Reveal vertical suave, hover de cards, header con sombra, FAQ nativo. Sin parallax pesado.

### Mobile

Hero de una columna, CTA visible, servicios apilados, contacto antes de contenido largo, FAQ colapsada con `<details>`.

### Ventajas

- Menor riesgo de incoherencia.
- Alta confianza.
- Buena compatibilidad con placeholders.
- Implementacion incremental.

### Riesgos

- Puede sentirse demasiado sobria si no se agregan fotografias o iconos diferenciados.
- Requiere cuidar que el lavanda no domine toda la experiencia.

### Complejidad tecnica

Media-baja.

### Referencias

Boston Children's, Nemours KidsHealth, Maven Clinic, Headspace, NHS Service Manual.

### Prompt de wireframe

Diseno web para pediatra, home desktop 1440x1800, identidad oliva lavanda sage teal crema, hero con texto a la izquierda y fotografia pediatrica calida a la derecha, header sticky limpio, seccion de confianza con tres indicadores, grid de seis servicios en cards blancas, bloque de perfil con foto o placeholder elegante, seccion de contacto seguro sin formulario, FAQ administrativa, footer oscuro con aviso medico, estilo sereno y profesional, alta legibilidad, sin caricaturas, sin efectos excesivos.

## Direccion B: Pediatria Editorial Preventiva

### Idea central

El sitio como una pequena guia editorial: explica el enfoque de la doctora y organiza servicios, preparacion y contacto con ritmo de revista calmada.

### Sensacion

Claridad, educacion, criterio y acompanamiento familiar.

### Perfil de paciente beneficiado

Padres que investigan antes de decidir y valoran entender el enfoque preventivo.

### Relacion con el playbook

Usa la sobriedad y el tracking del playbook, pero agrega jerarquia editorial y bloques de lectura mas ricos.

### Paleta sugerida

Crema dominante, oliva para titulares, lavanda en destacados, sage para servicios y teal para contacto.

### Tipografia

Headings Josefin Sans; body con stack del sistema o Josefin de menor tracking para legibilidad. Titulares editoriales breves.

### Fotografia

Fotos ambientales, detalles de consultorio, objetos pediatricos, no retratos genericos.

### Formas y recursos

Bloques tipo editorial: citas destacadas, columnas, indices, tarjetas de lectura. Patron organico muy discreto.

### Espaciado

Mas aire y mas contraste entre secciones. Anchors claros.

### Tarjetas y superficies

Menos cards, mas bloques narrativos y listas con iconos.

### Profundidad visual

Media. Profundidad por ritmo de contenido y superposiciones suaves.

### Animaciones

Indice sticky opcional en desktop, reveal por seccion, transiciones de acordeon nativo.

### Mobile

Indice reducido a chips horizontales; bloques cortos; contacto antes de articulos largos.

### Ventajas

- Diferencia al consultorio sin parecer tecnologico.
- Refuerza confianza medica mediante explicacion.
- Escala bien cuando haya contenido aprobado.

### Riesgos

- Sin contenido aprobado puede sentirse vacia.
- Requiere disciplina editorial para no publicar afirmaciones no aprobadas.

### Complejidad tecnica

Media.

### Referencias

Mayo Clinic, Cleveland Clinic Health Library, Nemours KidsHealth, Stripe storytelling, editorial digital moderno.

### Prompt de wireframe

Home editorial para consultorio pediatrico, desktop 1440x2000, fondo crema, titulares oliva en Josefin Sans, secciones tipo revista: hero sobrio con statement, indice de contenido, servicios explicados como rutas, bloque de enfoque preventivo, perfil profesional, preparacion para contacto, FAQ, CTA seguro, paleta MBP, mucho espacio blanco, cards pocas y elegantes, sin diagnosticos, sin formularios.

## Direccion C: Precision Calida Contemporanea

### Idea central

Una interpretacion mas moderna y precisa: la pediatria como servicio profesional claro, con componentes compactos, datos verificables y microinteracciones pulidas.

### Sensacion

Eficiencia, orden, exactitud, confianza tecnica y calidez contenida.

### Perfil de paciente beneficiado

Padres ocupados que quieren confirmar datos, servicios, ubicacion y contacto rapido.

### Relacion con el playbook

Usa la sobriedad del oliva y el sistema de cards, pero reduce el lado decorativo y aumenta la utilidad.

### Paleta sugerida

Crema y blanco dominantes; oliva como eje; teal para informacion operacional; lavanda solo para acentos humanos.

### Tipografia

Menos mayusculas. Labels con tracking, headings con tracking moderado, body mas funcional.

### Fotografia

Menos hero fotografico; mas iconografia y bloques de informacion. Foto de doctora cuando este aprobada.

### Formas y recursos

Cards compactas, tablas ligeras, chips, paneles de estado, listas de pasos.

### Espaciado

Mas denso que A y B, pero aun respirable.

### Tarjetas y superficies

Cards de 8 a 12px, bordes visibles, sombras casi nulas.

### Profundidad visual

Baja-media. Profundidad por jerarquia y estados.

### Animaciones

Microinteracciones funcionales: hover, focus, expansion de details, sticky nav.

### Mobile

Acciones rapidas, accordions y orden por tareas: contacto, servicios, ubicacion.

### Ventajas

- Muy mantenible.
- Buen rendimiento.
- Reduce ambiguedad operacional.

### Riesgos

- Puede perder memorabilidad si no se equilibra con imagen o color.
- Puede sentirse menos pediatrico.

### Complejidad tecnica

Baja-media.

### Referencias

Linear, Zocdoc, One Medical, Carbon Health, NHS Service Manual, Baymard.

### Prompt de wireframe

Home moderna y funcional para pediatra, desktop 1440x1800, sistema visual limpio con cards compactas, hero con propuesta clara y panel de informacion, servicios en grid con estados, bloque de contacto seguro, horarios y sedes destacados, FAQ nativo, colores MBP sobrios, poco ornamento, alta claridad, microinteracciones indicadas, mobile-first.

## Direccion D: Jardin Clinico Moderno

### Idea central

Un sistema visual organico inspirado en crecimiento infantil, naturaleza y acompanamiento, sin caer en decoracion infantil. Usa el isotipo como semilla visual.

### Sensacion

Crecimiento, suavidad, optimismo y cuidado continuo.

### Perfil de paciente beneficiado

Familias con bebes y ninos pequenos que valoran una marca mas emocional y memorable.

### Relacion con el playbook

Amplifica el lado organico y divertido del playbook. Usa sage y lavanda con mas presencia.

### Paleta sugerida

Sage y crema dominantes, lavanda en hero, oliva para texto, teal para contacto.

### Tipografia

Josefin Sans con mas jerarquia visual, pero controles estrictos de tracking en movil.

### Fotografia

Infancia, texturas naturales, juguetes, manos y consultorio. Evitar flores literales en exceso.

### Formas y recursos

Patrones organicos, blobs suaves derivados del isotipo, iconos lineales personalizados.

### Espaciado

Amplio, con transiciones suaves entre bandas.

### Tarjetas y superficies

Cards mas redondeadas pero sin exceder lo definido por el sistema; evitar que parezcan app infantil.

### Profundidad visual

Media-alta.

### Animaciones

Reveals suaves, micro movimiento de patron organico, iconos que aparecen en scroll. Siempre opcional y desactivable.

### Mobile

Patrones reducidos, foco en lectura y contacto. Sin fondos que compitan con texto.

### Ventajas

- Muy memorable.
- Diferenciacion clara frente a sitios medicos genericos.
- Conecta con pediatria sin copiar lenguaje infantil.

### Riesgos

- Mayor riesgo de exceso decorativo.
- Mas esfuerzo de QA visual y accesibilidad.
- Puede chocar con sobriedad si se sobreactua.

### Complejidad tecnica

Media-alta.

### Referencias

Headspace, Maven Clinic, Modern Fertility, hospitalidad boutique, playbook MBP.

### Prompt de wireframe

Home pediatrica organica y premium, desktop 1440x2000, paleta sage crema lavanda oliva teal, formas organicas derivadas de isotipo, hero calido con fotografia de detalle infantil no identificable, servicios como hojas o modulos suaves, perfil de doctora sobrio, confianza y contacto claros, motion representado con pequenas trayectorias, accesible, sin caricaturas, sin stock generico.

## Comparacion de conceptos

| Criterio | A Serena y Familiar | B Editorial Preventiva | C Precision Calida | D Jardin Clinico |
|---|---:|---:|---:|---:|
| Coherencia con playbook | Alta | Alta | Media | Media-alta |
| Confianza medica | Alta | Alta | Alta | Media |
| Diferenciacion | Media | Alta | Media | Alta |
| Riesgo de contenido pendiente | Bajo | Medio | Bajo | Bajo |
| Riesgo visual | Bajo | Medio | Bajo | Medio-alto |
| Complejidad | Media-baja | Media | Baja-media | Media-alta |
| Recomendacion | Principal | Complementaria | Alternativa segura | Exploratoria |

## Recomendacion principal

Seleccionar Direccion A: Consulta Serena y Familiar, incorporando de la Direccion B la estructura editorial para explicar enfoque, servicios y preparacion de contacto. Esta combinacion respeta mejor el playbook, reduce riesgo medico/legal y mejora memorabilidad sin exigir librerias ni animaciones pesadas.

## Decision tomada

Seleccion seleccionada:

- **A+B: Serena familiar con narrativa editorial preventiva.**

Implicaciones:

- La interfaz debe sentirse calida, serena y familiar, no tecnica ni infantilizada.
- La estructura debe explicar servicios, preparacion de contacto, avisos, privacidad y
  limites del sitio con claridad editorial.
- El CTA "Agendar cita" ya no debe resolverse como simple enlace a contacto: debe apuntar a
  un flujo nuevo de registro administrativo de cita, sujeto a especificacion de privacidad y
  seguridad antes de implementacion.
- El registro no debe pedir sintomas, diagnosticos, resultados, documentos medicos ni historia
  clinica en su primera version.
