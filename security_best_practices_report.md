# Auditoría de seguridad web y privacidad

> **Adenda de remediación — 2026-09-09.** Este informe conserva la evidencia de la auditoría inicial. El estado vigente de cada hallazgo está en la sección **14. Estado de remediación**; esa sección prevalece sobre los checklists y el dictamen redactados antes de aplicar las correcciones.

## 1. Resumen ejecutivo

**Fecha:** 2026-09-09  
**Alcance primario:** http://127.0.0.1:4321/  
**Comparación pasiva adicional:** https://114b8159.consultorio-mbp.pages.dev/, el despliegue indicado en el encargo adjunto.  
**Tecnología observada:** Astro 7.3.2, salida estática, Cloudflare Pages en el despliegue.  
**Naturaleza de la revisión:** pruebas no destructivas, inspección de HTML/CSS/JS públicos, crawling de rutas conocidas, revisión de cabeceras, TLS, dependencias y código fuente del repositorio.

El sitio no presenta un compromiso remoto evidente: no se confirmó XSS, CSRF, open redirect, endpoint de escritura, cookies de sesión, almacenamiento de tokens, source map sensible, secreto frontend ni API pública propia. El formulario codifica correctamente los caracteres introducidos antes de construir el enlace de WhatsApp y el destino no es controlable por el usuario.

Sin embargo, no lo publicaría hoy para recibir pacientes reales. Hay bloqueadores de salida:

1. npm audit encuentra una vulnerabilidad crítica en Astro 6.4.6 y vulnerabilidades altas en sharp y smol-toml; el comando npm run verify termina con código 1.
2. El formulario envía nombre y teléfono en el query string de una URL GET hacia WhatsApp. El formulario no enlaza de forma visible la política de privacidad ni obtiene una autorización/confirmación operativa revisada.
3. El artefacto publicado devuelve 404 para /src/styles/global.css, recurso que todas las páginas todavía referencian.
4. El canonical y el sitemap apuntan a doctora-maria-bernarlda.pages.dev, dominio que no resolvió en la prueba, mientras que el despliegue observado está en 114b8159.consultorio-mbp.pages.dev.
5. El despliegue está marcado como noindex y robots.txt contiene Disallow: /; eso es apropiado para un preview, pero no para la presencia oficial si se desea descubrimiento público.
6. npm run check reporta 14 errores de tipos en el menú y la pantalla de carga, aunque las pruebas unitarias, E2E y el build estático pasan.

### Dictamen

**🟠 NO PUBLICAR HASTA CORREGIR**

Este resultado no significa que exista una explotación confirmada contra el visitante. Significa que la combinación de dependencia crítica, flujo de datos personales no terminado, artefacto con recurso 404 y configuración de preview no cumple una puerta razonable de producción. Una auditoría externa no puede confirmar MFA, permisos del proyecto Cloudflare, retención interna de WhatsApp, borrado de mensajes, logs administrativos, DNSSEC ni los procedimientos humanos del consultorio.

## 2. Score de seguridad

Puntuación orientativa, no certificación:

| Área | Puntuación |
|---|---:|
| TLS/HTTPS | 9/10 |
| HTTP headers | 12/15 |
| Frontend | 11/15 |
| Formularios | 6/15 |
| Privacidad | 6/15 |
| Infraestructura | 8/10 |
| Dependencias | 3/10 |
| Hardening | 6/10 |
| **Total** | **61/100** |

## 3. Alcance y superficie observada

### Inventario de tecnologías y terceros

| Elemento | Evidencia | Evaluación |
|---|---|---|
| Framework | Astro 6.4.6; output: static | Sitio estático, sin servidor de aplicación propio |
| Hosting observado | Server: cloudflare, dominio *.pages.dev | Cloudflare Pages confirmado |
| Fuentes | Google Fonts CSS y fuentes de fonts.gstatic.com en desarrollo/código | Tercero de bajo impacto; no es JavaScript |
| Mapa | Enlace externo a Google Maps | Se abre con target=_blank y rel=noreferrer |
| Mensajería | https://wa.me/573243363349 | Tercero; recibe el texto administrativo construido por el formulario |
| Analytics/pixels | No observados en DOM, red ni código del sitio principal | Correcto para el MVP |
| iframes | 0 | No hay superficie de iframe embebido |
| APIs propias | No observadas; no hay fetch, XHR ni endpoints de escritura | No hay CSRF de aplicación en el MVP |
| Cookies | document.cookie vacío | No hay cookie de sesión visible |
| Storage | Solo sessionStorage["splash-seen"]; localStorage vacío | No se guardan tokens ni datos del formulario |

### Conteo de crawling

- 6 documentos HTML generados: /, /perfil/, /servicios/, /contacto/, /privacidad/, /404.html.
- 15 referencias locales únicas extraídas del artefacto: 14 responden 200 y 1 responde 404: /src/styles/global.css.
- 16 URLs de producción comprobadas de forma dirigida: 9 200, 7 404, 0 3xx, 0 5xx.
- 4 clases de terceros observadas: Cloudflare, Google Fonts, Google Maps y WhatsApp.
- No se hizo fuerza bruta ni enumeración masiva.

## 4. Hallazgos

### [SEC-001] Cadena de dependencias con vulnerabilidad crítica/alta

**Severidad:** 🔴 CRÍTICO como bloqueador de la cadena de build  
**Estado:** Confirmado por npm audit  
**URL afectada:** No es una URL remota del visitante; afecta el build, CI y el entorno de desarrollo  
**Ubicación:** package.json:17,32-44; package-lock.json  
**Evidencia:**

- npm audit --omit=dev --audit-level=high reportó 3 vulnerabilidades: 1 crítica en astro <=7.2.7, 1 alta en sharp y 1 alta en smol-toml.
- npm audit --audit-level=high reportó 17 vulnerabilidades totales al incluir herramientas de desarrollo.
- Versiones instaladas relevantes: astro@6.4.6, sharp@0.34.5, smol-toml@1.6.1.
- npm run verify terminó con código 1 en el paso audit.

**Descripción:** Astro 6.4.6 queda dentro del rango afectado por varios avisos publicados por npm audit, incluidos XSS en rutas concretas, RCE en optimización AVIF y un bypass de autorización. En el sitio actual no se demostró que esas rutas sean alcanzables con el contenido estático vigente; aun así, el toolchain no debe aprobarse para producción sin actualizar o justificar formalmente la excepción.

**Impacto:** Compromiso del entorno de build, generación de artefactos inseguros o ejecución de código durante tareas de desarrollo/CI. El impacto directo sobre el HTML ya publicado no se puede deducir únicamente del advisory.

**Escenario de riesgo:** Un cambio futuro añade contenido o una capacidad que activa una ruta vulnerable de Astro, o un actor controla una entrada procesada por el pipeline de build.

**OWASP:** A03 Software Supply Chain Failures, como asociación de contexto.  
**ASVS:** Validar el control de dependencias y actualizaciones antes de mapearlo a un requisito concreto de v5.0.0.  
**CWE:** No se asigna uno único sin revisar cada advisory.  
**CVSS aproximado:** No se agrega una cifra única: npm combina varios advisories con superficies diferentes.

#### Cómo corregir

1. Actualizar Astro a una versión corregida compatible con el proyecto y actualizar sharp/smol-toml.
2. Revisar el cambio mayor propuesto por npm antes de aplicar npm audit fix --force; no ejecutar ese comando a ciegas.
3. Regenerar el lockfile con una instalación reproducible, revisar changelogs y ejecutar npm audit, npm run check, tests y build.
4. Mantener el lockfile y activar un flujo de actualizaciones revisadas. No introducir una dependencia nueva sin verificar origen, actividad y costo.

### [SEC-002] Datos personales en el query string de WhatsApp

**Severidad:** 🟠 ALTO para privacidad; no es una inyección confirmada  
**Estado:** Confirmado en el despliegue y en el código  
**URL afectada:** https://wa.me/573243363349?text=...  
**Ubicación:** src/pages/index.astro:160-248  
**Evidencia:** Con datos sintéticos, el navegador construyó:

    https://wa.me/573243363349?text=Hola%2C+quisiera+agendar...
    Nombre%3A+Audit+%3Cname%3E%26
    Contacto%3A+%2B57 300 000 0000
    Modalidad%3A+Paciente+particular
    Horario+preferido%3A+En+la+ma%C3%B1ana

El origen del enlace es fijo y los caracteres <, >, &, comillas y saltos de línea quedaron percent-encoded; no se confirmó XSS ni open redirect. El problema es de exposición y retención del dato, no de ejecución de script.

**Descripción:** Nombre y teléfono salen del navegador en una URL GET para WhatsApp. Pueden terminar en historial, telemetría del navegador, registros del proveedor de mensajería, capturas o herramientas de soporte. La política de referrer del sitio evita que el sitio envíe la URL como Referer, pero no elimina el query string de la URL de destino.

**Impacto:** Exposición innecesaria de datos personales de quien agenda y posible envío a un tercero sin una decisión documentada de finalidad, retención y autorización.

**Escenario de riesgo:** Un navegador compartido, herramienta de soporte, historial sincronizado o registro del proveedor conserva una URL que contiene nombre y teléfono.

**OWASP:** No existe una correspondencia única con Top 10 2025; es un problema de protección de datos y diseño de privacidad.  
**ASVS:** v5.0.0-V14.2.1, los datos sensibles no deben viajar en URL/query string.  
**CWE:** CWE-598, Information Exposure Through Query Strings in GET Request.  
**CVSS aproximado:** No se asigna CVSS; la métrica no representa bien la pérdida de control sobre datos personales.

#### Cómo corregir

- Eliminar el formulario del MVP y conservar un CTA a WhatsApp con un mensaje fijo sin nombre ni teléfono en la URL, hasta que exista un flujo de tratamiento aprobado.
- Si se mantiene un formulario, enlazar la política antes de enviar, explicar finalidad, responsable, tercero, retención, derechos y advertencia de no enviar datos de salud; obtener la autorización que determine el responsable jurídico.
- No intentar ocultar el dato con base64: seguiría siendo visible y no sería protección.
- Para una agenda real, diseñar un endpoint HTTPS aprobado que reciba datos en body, valide esquema y limite retención; no agregarlo como parche a este MVP.

### [SEC-003] Formulario activo sin aviso de privacidad visible ni responsable aprobado

**Severidad:** 🟠 ALTO como puerta de privacidad  
**Estado:** Confirmado; la suficiencia jurídica requiere revisión humana  
**URL afectada:** / y /privacidad/  
**Ubicación:** src/pages/index.astro:160-200; src/pages/privacidad.astro:101-185; src/components/Footer.astro:54-83  
**Evidencia:**

- La página de inicio presenta cuatro campos y un botón de envío, pero document.querySelectorAll('a[href*=privacidad]').length devuelve 0.
- /privacidad/ responde 200, pero declara que el responsable está pendiente de verificación y que la política está en proceso de revisión y aprobación formal.
- El footer no incluye un enlace a privacidad.
- El plan vigente de Fase 1 documentaba un MVP sin formularios; el artefacto vigente sí expone uno.

**Descripción:** Existe texto preventivo correcto sobre no enviar síntomas, diagnósticos ni documentos, pero no está disponible la información completa antes de recolectar nombre/teléfono ni hay una decisión aprobada sobre responsable, autorización, conservación y tercero receptor.

**Impacto:** Tratamiento de datos personales sin transparencia operacional suficiente; riesgo elevado por el contexto pediátrico, aunque el formulario no pide síntomas ni documentos clínicos.

**Escenario de riesgo:** Un padre o cuidador cree que el formulario es un canal de atención clínica, introduce información de salud o desconoce quién trata y conserva el dato.

**OWASP:** Privacidad por diseño; no se fuerza una categoría Top 10 única.  
**ASVS:** Revisar v5.0.0-V14.2.4 y v5.0.0-V14.2.5 con el responsable de privacidad.  
**CWE:** No aplica de forma fiable.  
**CVSS aproximado:** No aplica; requiere análisis de privacidad y gobierno.

#### Cómo corregir

1. Antes de recolectar datos, enlazar /privacidad/ desde el formulario y el footer.
2. Completar y aprobar nombre/contacto del responsable, finalidades, categorías, tercero, retención, derechos y canal de consultas/reclamos.
3. Definir con responsable humano si se requiere casilla de autorización y cómo se conserva la evidencia.
4. Mantener la prohibición expresa de síntomas, diagnósticos, fotos, resultados y documentos.
5. Si no se puede completar esa puerta, retirar el formulario y dejar solo contacto administrativo directo.

### [SEC-004] Hoja de estilos inexistente publicada y referenciada

**Severidad:** 🟡 MEDIO; bloquea la calidad del artefacto, no demuestra una explotación  
**Estado:** Confirmado en preview y en Cloudflare Pages  
**URL afectada:** /src/styles/global.css  
**Ubicación:** src/layouts/BaseLayout.astro:62-63  
**Evidencia:**

- El build genera CSS en /_astro/*.css, pero conserva <link rel="stylesheet" href="/src/styles/global.css">.
- https://114b8159.consultorio-mbp.pages.dev/src/styles/global.css respondió 404 Not Found.
- El navegador registró ese 404 en todas las páginas; los CSS compilados de /_astro/ sí responden 200.

**Impacto:** El sitio publicado depende de un recurso que no existe. Puede causar degradación visual, pérdida de estilos globales o diferencias de seguridad visual/accesibilidad entre entornos.

**OWASP/ASVS/CWE:** No es una vulnerabilidad de aplicación confirmada; es un defecto de artefacto y configuración.

#### Cómo corregir

Importar el CSS global desde el layout para que Astro lo empaquete, o copiar conscientemente un archivo estático a public/; no apuntar desde HTML de producción a /src/. El criterio de aceptación es cero 404 de recursos propios esperados.

### [SEC-005] Canonical, sitemap y host publicado no coinciden

**Severidad:** 🟡 MEDIO para publicación y confianza; no es una intrusión  
**Estado:** Confirmado  
**URL afectada:** https://114b8159.consultorio-mbp.pages.dev/, /robots.txt, /sitemap.xml  
**Ubicación:** astro.config.ts:4-6; src/pages/robots.txt.ts; src/pages/sitemap.xml.ts  
**Evidencia:**

- El despliegue observado es 114b8159.consultorio-mbp.pages.dev.
- El HTML usa canonical https://doctora-maria-bernarlda.pages.dev/.
- robots.txt apunta a https://doctora-maria-bernarlda.pages.dev/sitemap.xml.
- La resolución de doctora-maria-bernarlda.pages.dev falló durante la prueba.
- robots.txt contiene Disallow: /, y la respuesta de Cloudflare añade X-Robots-Tag: noindex.

**Impacto:** SEO y navegación canónica quedan rotos; un paciente puede recibir un host distinto del publicado. Si se pretende publicar oficialmente, la configuración de preview impide indexación.

#### Cómo corregir

- Elegir un único dominio aprobado: dominio propio si ya está operativo, o el host Pages real mientras tanto.
- Generar canonical, sitemap, robots.txt y site de Astro desde la misma variable de entorno aprobada.
- Mantener noindex/Disallow: / únicamente en previews; retirar esa barrera solo después de aprobación de contenido y dominio.
- Probar la resolución DNS y HTTPS del dominio canónico desde una red externa.

### [SEC-006] CSP de producción permite scripts inline

**Severidad:** 🟡 MEDIO como hardening  
**Estado:** Confirmado; no hay XSS explotable demostrado  
**URL afectada:** Todas las respuestas de 114b8159.consultorio-mbp.pages.dev  
**Ubicación:** public/_headers:19-30  
**Evidencia:** La respuesta real incluye:

    Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; connect-src 'none'; media-src 'none';

La política tiene controles valiosos, pero script-src unsafe-inline reduce la protección frente a una futura inyección. El código auditado no usa innerHTML, eval, document.write, postMessage ni navegación controlada por input.

**Impacto:** Si aparece un sink DOM-XSS o un script inline adicional inseguro, la CSP ofrecerá menos contención.

**OWASP:** A02 Security Misconfiguration, en sentido de hardening.  
**ASVS:** v5.0.0-V3.4.3, CSP global con fuentes confiables, hashes o nonces.  
**CWE:** CWE-693, Protection Mechanism Failure, como defensa en profundidad.  
**CVSS aproximado:** No aplica sin un sink explotable.

#### Cómo corregir

- Mover scripts inline a archivos estáticos o usar hashes calculados para el build.
- Mantener frame-ancestors none, object-src none, base-uri self y form-action none solo mientras el flujo no dependa de una acción HTML.
- Evitar unsafe-eval; no está presente y no debe agregarse.
- Revisar si Google Fonts debe self-hostearse; así se puede reducir style-src/font-src de terceros.

### [SEC-007] Entorno de desarrollo expone código fuente y diagnóstico interno

**Severidad:** ⚪ INFORMATIVO en localhost; 🟠 ALTO si se expone a Internet  
**Estado:** Confirmado únicamente en http://127.0.0.1:4321/  
**URL afectada:** Rutas como /src/pages/index.astro, /node_modules/..., @vite/client  
**Ubicación:** npm run dev; configuración de desarrollo  
**Evidencia:**

- El servidor local respondió 200 para /src/pages/index.astro y /src/content/landing/home.json.
- El HTML de error incluyó data-astro-source-file con rutas absolutas de Windows y window.__astro_dev_toolbar__ con versión Astro/Node.
- Se observaron @vite/client, el toolbar de Astro y módulos de Vite.
- El build de producción no contiene esos marcadores.

**Impacto:** Revelación de estructura, rutas y versiones; en una interfaz de desarrollo expuesta, puede facilitar reconocimiento y acceso a módulos no destinados a usuarios.

**OWASP:** A02 Security Misconfiguration.  
**CWE:** CWE-200, Exposure of Sensitive Information to an Unauthorized Actor, condicional.  
**CVSS aproximado:** No aplica a localhost; sería dependiente de exposición de red.

#### Cómo corregir

- No publicar el servidor astro dev.
- Usar el artefacto estático y Cloudflare Pages para revisión externa.
- Restringir el bind del servidor de desarrollo a loopback, proteger previews con Cloudflare Access y verificar que el HTML de producción no contenga rutas de sistema, Vite ni toolbar.

### [SEC-008] Falta security.txt

**Severidad:** 🔵 BAJO  
**Estado:** Confirmado: /.well-known/security.txt respondió 404  
**URL afectada:** https://114b8159.consultorio-mbp.pages.dev/.well-known/security.txt  
**Ubicación:** No existe archivo correspondiente en public/  
**Impacto:** Investigadores no tienen un canal documentado para reportar vulnerabilidades.

**ASVS/CWE/CVSS:** No aplica de forma directa.

#### Cómo corregir

Crear un archivo UTF-8 en public/.well-known/security.txt con al menos un Contact controlado por la organización y un Expires futuro, una vez aprobados el correo y el proceso. RFC 9116 exige que el recurso se sirva por HTTPS, con text/plain, bajo /.well-known/.

### [SEC-009] La verificación de tipos falla en código cliente

**Severidad:** 🟡 MEDIO como gate de calidad y seguridad  
**Estado:** Confirmado por npm run check  
**Ubicación:** src/components/Header.astro:358-388; src/components/SplashScreen.astro:234-237  
**Evidencia:** astro check reportó 14 errores ts(18047) por posibles valores null. También reportó advertencias de API deprecada y variables no usadas.

**Impacto:** El pipeline no verifica de forma limpia el código que controla navegación, foco y pantalla inicial. Los tests actuales pasan, pero no sustituyen el análisis estático.

#### Cómo corregir

Capturar y estrechar los elementos DOM una sola vez, comprobar instanceof HTMLElement/HTMLButtonElement antes de usar sus métodos y volver a ejecutar npm run check. No silenciar errores con ! sin demostrar invariantes.

## 5. Controles correctos o sin hallazgo confirmado

- **TLS:** El certificado presentado para 114b8159.consultorio-mbp.pages.dev tiene SAN consultorio-mbp.pages.dev y *.consultorio-mbp.pages.dev, emisor Google Trust Services WE1, vigencia observada hasta 2026-11-10. La conexión validada negoció TLS 1.3/AES-256; TLS 1.2 también respondió; TLS 1.1 fue rechazado.
- **HSTS:** La respuesta real incluye max-age=31536000; includeSubDomains. No se recomienda añadir preload sin controlar todos los subdominios.
- **Clickjacking:** X-Frame-Options: DENY y frame-ancestors: none presentes.
- **MIME sniffing:** X-Content-Type-Options: nosniff presente.
- **Referrer:** Referrer-Policy: no-referrer presente en el despliegue.
- **Permissions Policy:** cámara, micrófono, geolocation, payment, usb y bluetooth deshabilitados.
- **CORS:** Cloudflare añade Access-Control-Allow-Origin: *; no se observaron credenciales ni respuestas privadas. Es aceptable solo para estos recursos públicos y debe revisarse si aparece una API.
- **Cookies:** no observadas.
- **Storage:** no hay token, teléfono o nombre en localStorage/sessionStorage; solo flag de splash.
- **CSRF:** no existe una operación propia POST/PUT/PATCH/DELETE; el formulario se intercepta en el cliente y abre un tercero.
- **XSS:** no se encontró flujo de input a innerHTML, outerHTML, insertAdjacentHTML, eval, Function o document.write. El texto del formulario se codifica con URLSearchParams.
- **Open redirect:** el destino base de WhatsApp es una constante de contenido; no se acepta next, url o dominio desde query string.
- **Archivos sensibles:** .env, .git/HEAD, manifest inexistente y source map probado devuelven 404 en producción.
- **404:** una ruta aleatoria devuelve HTTP 404 con página personalizada, sin stack trace.
- **Analytics:** no se observaron scripts de analítica, píxeles ni tag managers.
- **Imágenes:** las imágenes públicas probadas devolvieron 200.

## 6. Security Headers

Valores observados en https://114b8159.consultorio-mbp.pages.dev/:

| Header | Valor actual | Recomendado | Estado |
|---|---|---|---|
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Mantener; no añadir preload sin validar subdominios | ✅ |
| Content-Security-Policy | Presente; script-src unsafe-inline | Eliminar inline con archivos/hashes; conservar allowlist mínima | ⚠️ |
| X-Frame-Options | DENY | Mantener | ✅ |
| frame-ancestors | none | Mantener en header, no solo meta | ✅ |
| X-Content-Type-Options | nosniff | Mantener | ✅ |
| Referrer-Policy | no-referrer | Mantener para este flujo sensible | ✅ |
| Permissions-Policy | cámara/micrófono/geolocalización/payment/etc. vacíos | Mantener y revisar al agregar capacidades | ✅ |
| Cross-Origin-Opener-Policy | No observado | Considerar same-origin si se valida compatibilidad | 🛠 |
| Cross-Origin-Resource-Policy | No observado | Considerar same-origin/same-site según activos | 🛠 |
| Cross-Origin-Embedder-Policy | No observado | No necesario para el sitio actual | ⚪ |
| Cache-Control | public, max-age=0, must-revalidate | Correcto mientras no haya respuestas con datos de usuario | ✅ |
| Access-Control-Allow-Origin | * por defecto Cloudflare | Mantener solo para contenido público; no reutilizar para APIs | ⚠️ |
| Server | cloudflare | No es un secreto; no requiere cambio | ⚪ |

## 7. Errores HTTP y enlaces

### URLs dirigidas en producción

| URL | HTTP | Resultado |
|---|---:|---|
| / | 200 | Página principal |
| /perfil/ | 200 | Página de perfil |
| /servicios/ | 200 | Página de servicios |
| /contacto/ | 200 | Página de contacto |
| /privacidad/ | 200 | Política incompleta/no enlazada desde inicio |
| /robots.txt | 200 | Bloquea todo el rastreo |
| /sitemap.xml | 200 | Solo contiene el canonical roto |
| /_astro/index.C2FvP67_.css | 200 | CSS compilado |
| /assets/logo-mbp.svg | 200 | Recurso público |
| /src/styles/global.css | 404 | Referencia rota en todas las páginas |
| /.well-known/security.txt | 404 | Falta canal de divulgación |
| /does-not-exist | 404 | Página 404 correcta |
| /.env | 404 | No expuesto |
| /.git/HEAD | 404 | No expuesto |
| /_astro/index.C2FvP67_.css.map | 404 | No expuesto |
| /manifest.webmanifest | 404 | No está enlazado; no es necesario si no se implementa |

No se observaron respuestas 3xx ni 5xx en el conjunto dirigido.

## 8. Privacidad y datos personales

| Control | Estado | Observación |
|---|---|---|
| No pedir síntomas/documentos | ✅ correcto | Advertencia visible en formulario/footer |
| No almacenar datos en el sitio | ✅ correcto | Sin cookies, localStorage vacío, solo flag de splash |
| No usar analítica publicitaria | ✅ correcto | No se observaron scripts/pixels |
| Finalidad del formulario | ⚠️ mejorar | Texto existe, pero no está junto a política enlazada |
| Política accesible antes del envío | ❌ falta | /privacidad/ existe, pero no hay enlace desde home/formulario |
| Responsable identificado | ❌ falta | Se muestra como pendiente de verificación |
| Autorización/evidencia de autorización | ⚠️ no verificable | No hay checkbox ni mecanismo visible; requiere decisión jurídica |
| Datos sensibles de salud | ✅ correcto como diseño actual | El formulario no los solicita; debe mantenerse |
| Datos de menores | ⚠️ mejorar | El servicio es pediátrico; no se pide el dato del menor, pero falta política aprobada para el contexto |
| WhatsApp como tercero | ⚠️ mejorar | Nombre/teléfono viajan en URL y la retención interna no es verificable externamente |
| Retención y borrado | ❌ falta | No se publica plazo ni procedimiento operativo aprobado |
| Transferencia internacional | ⚠️ no verificable | Requiere revisión del responsable y proveedor |
| Derechos y canal de reclamo | ⚠️ no verificable | La página no muestra un responsable/contacto aprobado |

Esto no es asesoría jurídica. La Ley 1581 trata los datos relativos a la salud como sensibles y establece protección reforzada para niños, niñas y adolescentes; la aplicación concreta al dato del acudiente, al flujo de agenda y a WhatsApp debe ser validada por el responsable de privacidad. La SIC y el texto de la Ley deben usarse como base, no sustituirse por una conclusión automática del auditor.

## 9. Configuración concreta para producción

### Cloudflare Pages

public/_headers se copia a dist/_headers, y Cloudflare Pages interpreta ese archivo para aplicar cabeceras a recursos estáticos. La documentación oficial también advierte que las reglas no cubren automáticamente respuestas generadas por Pages Functions; si en el futuro aparece un Worker/API, sus respuestas deben establecer sus propias cabeceras y CORS.

Mantener como base:

    /*
      X-Content-Type-Options: nosniff
      X-Frame-Options: DENY
      Referrer-Policy: no-referrer
      Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()
      Strict-Transport-Security: max-age=31536000; includeSubDomains
      Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'; connect-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; upgrade-insecure-requests

La última CSP solo se puede usar después de eliminar estilos/scripts inline y self-hostear o aprobar las fuentes. Mientras existan scripts inline del build, usar hashes concretos o una política temporal documentada; no agregar unsafe-eval.

### Build Astro

En src/layouts/BaseLayout.astro, quitar la referencia directa a /src/styles/global.css y hacer que Astro empaque el CSS mediante un import del layout o mediante la estrategia estática elegida. El criterio de aceptación es que ninguna página solicite /src/* en producción y que el crawling publicado tenga cero 404 de recursos propios esperados.

### Dominio y robots

Configurar site, canonical, robots.txt y sitemap desde el dominio que efectivamente resuelve. Mantener previews con noindex; crear una comprobación de CI que falle si el canonical o sitemap apuntan a un host que no resuelve o si el build oficial mantiene Disallow: /.

## 10. Modelo de amenazas resumido

| Activo | Amenaza | Control actual | Brecha |
|---|---|---|---|
| Nombre/teléfono del acudiente | Exposición en URL/tercero | HTTPS y codificación URL | SEC-002; falta decisión de privacidad |
| Información clínica | Usuario la introduce en WhatsApp | Avisos repetidos | Mantener proceso humano y borrado aprobado |
| Reputación médica | Host/canonical incorrecto | Página publicada en Pages | SEC-005 |
| Integridad del build | Dependencia vulnerable | Lockfile y audit existente | SEC-001 |
| Disponibilidad/UX | CSS roto | CSS compilado adicional | SEC-004 |
| Integridad de contenido | Cambios no aprobados | Flujo de contenido versionado | Validar responsable y aprobación |
| Dominio/cuenta | Secuestro o cambio no autorizado | No verificable externamente | MFA, mínimo privilegio, DNSSEC y alertas |
| Investigadores | Reporte no recibido | No hay security.txt | SEC-008 |

## 11. Prioridades

### P0 — Bloquean publicación

- [ ] Resolver SEC-001: actualizar Astro, sharp y smol-toml; npm audit --omit=dev --audit-level=high sin críticos/altos.
- [ ] Resolver SEC-002/SEC-003: retirar el formulario o completar la aprobación de privacidad, enlace visible, responsable, finalidad, autorización y retención.
- [ ] Resolver SEC-004: publicar cero recursos propios esperados con 404.
- [ ] Resolver SEC-005: usar un dominio canónico resoluble y separar configuración de preview/producción.
- [ ] Corregir los 14 errores de astro check antes de llamar al build verificado.

### P1 — Antes de producción

- [ ] Eliminar unsafe-inline de script-src mediante archivos estáticos o hashes.
- [ ] Confirmar en respuesta real todas las cabeceras después del despliegue final.
- [ ] Agregar privacidad al footer y al formulario.
- [ ] Implementar security.txt con contacto y expiración aprobados.
- [ ] Revisar MFA, roles, tokens de despliegue y permisos DNS de Cloudflare.
- [ ] Documentar tratamiento y borrado de mensajes administrativos en WhatsApp.

### P2 — Primera semana

- [ ] Self-hostear fuentes si el costo de privacidad/operación lo justifica.
- [ ] Añadir comprobación automática de recursos 404, canonical, sitemap, robots y cabeceras.
- [ ] Revisar Cross-Origin-Opener-Policy y Cross-Origin-Resource-Policy.
- [ ] Añadir monitorización de disponibilidad y alerta de cambios de contenido/headers.
- [ ] Confirmar política de caché por tipo de recurso y conservar ETag.

### P3 — Mejora continua

- [ ] Revisión trimestral de dependencias y advisories.
- [ ] Ensayo de rollback y recuperación de cuenta/dominio.
- [ ] Revisión anual de privacidad y proceso de solicitudes de titulares.
- [ ] Reauditoría después de introducir agenda, API, analítica, pagos o automatización.

## 12. Checklist final

- [x] HTTPS sirve el host de Pages
- [x] Certificado válido para el hostname observado
- [x] TLS 1.2 aceptado
- [x] TLS 1.3 aceptado
- [x] TLS 1.1 rechazado
- [x] HSTS presente
- [ ] HSTS verificado para el dominio canónico final
- [x] Protección clickjacking con X-Frame-Options
- [x] Protección clickjacking con CSP frame-ancestors
- [x] X-Content-Type-Options
- [x] Referrer-Policy
- [x] Permissions-Policy
- [ ] CSP sin unsafe-inline en script-src
- [x] CSP sin unsafe-eval
- [x] CSP object-src none
- [x] CSP base-uri self
- [x] CSP connect-src none para el sitio estático
- [x] No iframes propios
- [x] Sin API propia observada
- [x] Sin operaciones POST/PUT/PATCH/DELETE propias
- [x] Sin cookies visibles
- [x] Sin tokens en localStorage
- [x] Sin PII en localStorage/sessionStorage
- [ ] Datos del formulario fuera de query string
- [ ] Política de privacidad enlazada antes del envío
- [ ] Responsable de tratamiento aprobado y publicado
- [ ] Finalidad aprobada y visible
- [ ] Retención y borrado documentados
- [x] Advertencia de no enviar información clínica
- [ ] Proceso aprobado para mensajes clínicos accidentales
- [x] Destination WhatsApp fijo y no controlable por input
- [x] Caracteres de formulario percent-encoded
- [x] No XSS confirmado con el flujo probado
- [x] No open redirect confirmado
- [x] No eval/Function/document.write en el código principal auditado
- [x] .env no expuesto en producción
- [x] .git/HEAD no expuesto en producción
- [x] Source maps probados no expuestos
- [ ] security.txt
- [x] 404 real para ruta inexistente
- [x] Sin stack trace en 404
- [ ] Cero 404 en recursos esperados
- [ ] Canonical apunta a host resoluble
- [ ] Sitemap apunta al host canónico
- [ ] robots.txt diferenciado por preview/producción
- [ ] Dependencias sin vulnerabilidades altas/críticas
- [ ] npm run check sin errores
- [x] Tests unitarios pasan: 45/45
- [x] E2E pasa: 146 tests passed (1.2m)
- [x] Build de preview pasa
- [x] Build de producción pasa, con warnings de colecciones vacías
- [ ] MFA y permisos Cloudflare verificados por responsable humano
- [ ] DNSSEC evaluado para el dominio propio
- [ ] Rollback ensayado
- [ ] Monitorización y alertas activas

## 13. Referencias

- [OWASP ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP ASVS 5.0.0, requisitos en JSON](https://github.com/OWASP/ASVS/blob/master/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.json)
- [Cloudflare Pages — custom headers](https://developers.cloudflare.com/pages/configuration/headers/)
- [Cloudflare Pages — headers por defecto y caché](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [RFC 9116 — security.txt](https://www.rfc-editor.org/rfc/rfc9116.html)
- [Ley 1581 de 2012, Gestor Normativo de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=49981D)
- [Ley 1581 de 2012, SUIN Juriscol](https://www.suin-juriscol.gov.co/clp/contenidos.dll/Leyes/1684507)
- [SIC — datos sensibles relativos a la salud](https://www.sic.gov.co/boletin-juridico-abril-2017/tratamiento-de-los-datos-sensibles-en-casos-relativos-a-la-salud)
- [SIC — tratamiento excepcional y autorización de representantes de menores](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/tratamiento-excepcional-y-autorizacion-del-representante-legal-con-interes-superior)
- [Advisories reportados por npm audit para Astro](https://github.com/advisories/GHSA-f48w-9m4c-m7f5)
- [Advisories reportados por npm audit para sharp/libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj)

## Respuesta final

**¿Publicaría hoy esta página para recibir pacientes reales? NO.**

Primero corregiría SEC-001, SEC-002, SEC-003, SEC-004 y SEC-005; después repetiría la auditoría contra el dominio canónico final y exigiría la revisión humana de privacidad, contenido médico, Cloudflare y operación.

## 14. Estado de remediación

La auditoría inicial fue corregida en código y verificada localmente. No se ha desplegado ningún cambio a producción.

| Hallazgo | Estado actual | Corrección aplicada |
|---|---|---|
| SEC-001 Dependencias vulnerables | **Corregido** | Astro actualizado a 7.3.2; se retiró la cadena no utilizada de `@lhci/cli`; `npm audit --audit-level=high` reporta 0 vulnerabilidades. |
| SEC-002 PII en query string | **Mitigado con exposición residual aceptada** | Se restauró la captura mínima solicitada: nombre, teléfono, modalidad y horario. Hay consentimiento obligatorio, allowlists, límites, validación, destino fijo, URL codificada, `noopener,noreferrer`, `no-referrer`, sin almacenamiento ni logs y bloqueo explícito de contenido clínico. WhatsApp requiere `?text=` para el mensaje prellenado, por lo que la exposición temporal en la URL no puede eliminarse sin API/backend propio. |
| SEC-003 Privacidad incompleta | **Corregido en código; aprobación pendiente** | Se añadió enlace visible a privacidad, aviso de no enviar datos clínicos y descripción honesta del flujo externo. Falta designar y aprobar al responsable de privacidad. |
| SEC-004 CSS 404 | **Corregido** | El CSS global se importa desde Astro y el build ya no referencia `/src/styles/global.css`. |
| SEC-005 canonical/sitemap | **Corregido para el despliegue observado** | `site` apunta a `https://114b8159.consultorio-mbp.pages.dev`. Debe actualizarse si se aprueba un dominio propio definitivo. |
| SEC-006 CSP `unsafe-inline` en scripts | **Corregido** | Los scripts de aplicación son archivos externos y `script-src` quedó en `'self'`; `style-src` conserva inline por estilos existentes no ejecutables. |
| SEC-007 exposición dev | **No aplica a producción** | No hay exposición en el build estático; la verificación de producción se ejecuta con el artefacto compilado. |
| SEC-008 security.txt | **Corregido** | Se añadió `public/.well-known/security.txt`. Su canal de contacto debe ser confirmado operativamente. |
| SEC-009 errores de tipos | **Corregido** | `npm run check`: 0 errores y 0 warnings; permanecen únicamente hints informativos. |

### Verificación de remediación

- `npm audit --audit-level=high`: **0 vulnerabilidades**.
- `npm test`: **57 tests passed**.
- `npm run test:e2e`: **146 tests passed** en Chromium y mobile-Chrome.
- `npm run build:production`: **OK**.
- `npm run verify`: **OK**; incluye auditoría, validación de contenido, pruebas unitarias, E2E y build de preview.

### Pendientes que no puede aprobar un agente

- Confirmar el responsable humano del tratamiento de datos y la versión final de la política de privacidad.
- Confirmar el dominio canónico definitivo y volver a comprobar HSTS, sitemap, robots y `security.txt` después del despliegue.
- Obtener aprobación médica del contenido y autorización humana antes de publicar.
- Verificar en Cloudflare MFA, permisos, rollback, monitorización y alertas.
