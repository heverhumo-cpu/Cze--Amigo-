# Revisión de privacidad, condiciones y preparación de lanzamiento

**Fecha:** 19 de diciembre de 2026  
**Alcance:** revisión documental y estática del repositorio y de la configuración Supabase observada. No es dictamen jurídico, auditoría de seguridad independiente ni confirmación contractual de proveedores.  
**Resultado:** NO APTO TODAVÍA para declarar cumplimiento legal ni para abrir un lanzamiento comercial.

## 1. Resumen ejecutivo

La aplicación tiene una base técnica razonable: cuenta opcional, RLS en progreso sincronizado, eliminación de cuenta autenticada y prueba E2E completada con una cuenta de QA. Sin embargo, los avisos legales siguen incompletos y no deben publicarse como definitivos.

Los bloqueos principales son:
1. Completar el inventario contractual y de transferencias de Supabase, GitHub Pages, jsDelivr y el proveedor del motor de reconocimiento de voz.
2. Definir bases jurídicas y conservación por finalidad, con periodos o criterios concretos.
3. Explicar con precisión el almacenamiento local, caché PWA, IP/logs del hosting y uso de micrófono.
4. Resolver la política de edad mínima: la puerta actual es una declaración local fácilmente eludible. La regla de 16 años del artículo 8 RGPD se refiere a consentimiento infantil cuando la base es el consentimiento, no impone por sí sola una edad mínima general para todo servicio.
5. Revisar la viabilidad de mantener GitHub Pages si el producto pasa a ser un servicio SaaS comercial. GitHub limita Pages para sitios principalmente dirigidos a ofrecer SaaS comercial.
6. Revisión profesional de privacidad y consumo en Polonia antes de publicar avisos contractuales.

## 2. Datos y operaciones observados en el código

### Cuenta y progreso
- Supabase Auth gestiona el correo y la contraseña.
- El registro guarda apodo y campos opcionales de país y objetivo de aprendizaje en metadatos de usuario.
- La tabla `public.user_progress` almacena un objeto JSON con claves del progreso del navegador, asociado al identificador de usuario.
- El progreso sin cuenta se mantiene en `localStorage`.
- El código de cuenta carga el SDK de Supabase desde jsDelivr y conserva un fallback a unpkg.
- La clave publicada en `supabase-config.js` es una publishable key, no una service-role/secret key. La clave privilegiada permanece en el entorno de la Edge Function.

### Otros tratamientos observados
- La puerta de edad persiste una aceptación en `localStorage` con `ca-age-16-v1`; no recoge fecha de nacimiento ni verifica edad.
- El service worker instala y mantiene caché de archivos estáticos de la PWA.
- El reconocimiento de voz usa `SpeechRecognition` o `webkitSpeechRecognition` con idioma `pl-PL`. El navegador/dispositivo decide el motor y el procesamiento puede ser remoto. El repositorio no identifica un proveedor único ni una retención única.
- El código de audio y recursos enlaza a Wikimedia Commons y PolFon. Al abrir o reproducir recursos externos, el navegador se comunica con esos dominios.
- En los archivos de interfaz revisados no se encontró integración de AdSense, analítica propia ni pagos. Esto no demuestra ausencia de logs o cookies gestionados por hosting, CDN, navegador o proveedor.

## 3. Proveedores: evaluación y tareas

| Proveedor | Uso observado | Información relevante | Acción antes de publicar |
|---|---|---|---|
| Supabase | Auth, base de datos, Edge Function | Proyecto en Frankfurt. DPA de Supabase permite que metadatos, logs, telemetría y soporte se procesen fuera de la región primaria; consultar subprocesadores y transferencias vigentes. | Descargar/aceptar y archivar DPA aplicable; registrar entidad contractual, subprocesadores, ubicaciones, SCC/adecuación aplicables y retención real de Auth, logs y backups. |
| GitHub Pages | Hosting estático y entrega de archivos | GitHub informa que registra y almacena IP de visitantes por motivos de seguridad. Sus condiciones limitan el uso de Pages para sitios principalmente dirigidos a ofrecer SaaS comercial. | Confirmar la clasificación de Cześć Amigo con GitHub antes de comercializar; si no encaja, migrar frontend a un hosting adecuado. Determinar quién es responsable/encargado para cada flujo y documentar logs. |
| jsDelivr | CDN del SDK Supabase | Su política declara recopilación de IP, tipo/versión de navegador, referrer limitado al dominio, URL de CDN, fecha/hora e identificadores técnicos; proveedores de CDN reciben datos de la petición. | Mantenerlo en el inventario y verificar DPA/transferencias/subprocesadores y retención aplicables al uso del CDN. |
| unpkg / Cloudflare | Fallback de carga del SDK | El código de cuenta conserva una ruta alternativa. UNPKG declara que sirve desde la red global de Cloudflare; la documentación pública revisada no resuelve por sí sola la identidad contractual, rol, retención y transferencias del caso concreto. | Identificar el operador y condiciones/DPA pertinentes, o retirar el fallback para reducir proveedores. |
| Motor SpeechRecognition | Prácticas opcionales de micrófono | El motor efectivo varía por navegador, versión y dispositivo; el repositorio no puede garantizar procesamiento local ni identificar un único destinatario. | Definir navegadores soportados y proveedor por cada uno; informar antes de activar micrófono, confirmar base jurídica, transferencias, retención y alternativa sin voz. |

## 4. Deficiencias de la política de privacidad

El borrador actual no cumple todavía el nivel de información exigible para una publicación:
- Bases jurídicas pendientes para cuenta, sincronización, seguridad y micrófono.
- Conservación sin plazos ni criterios concretos para cuenta, progreso, logs y backups.
- Destinatarios, subencargados, ubicaciones y transferencias sin inventario contractual completo.
- No distingue con suficiente precisión la IP y logs del hosting/CDN de los datos que la aplicación guarda en Supabase.
- Debe describir la caché PWA/service worker, almacenamiento local, metadatos de cuenta y el posible procesamiento remoto de audio.
- Debe describir el canal y procedimiento para ejercer derechos, plazos de respuesta, autoridad de control y verificación proporcionada de identidad.
- La dirección postal y el correo están incluidos como contacto del responsable previsto. Confirmar que siguen siendo los datos de contacto que el titular quiere publicar y que puede recibir comunicaciones allí.
- La fecha efectiva, versión y política de cambios siguen pendientes.

No inventar bases jurídicas ni plazos. Como punto de partida sujeto a validación profesional, la ejecución del servicio solicitado puede justificar art. 6(1)(b) RGPD para cuenta y sincronización; seguridad puede requerir una evaluación de interés legítimo art. 6(1)(f); obligaciones legales art. 6(1)(c) solo cuando se identifique una obligación concreta. No utilizar consentimiento como base comodín. UODO advierte que no debe solicitarse consentimiento cuando existe otra base adecuada para la misma finalidad.

## 5. Edad mínima y menores

La puerta actual de 16 años es una declaración de un clic guardada en almacenamiento local. Puede eludirse borrando o manipulando ese almacenamiento; por tanto, no es una verificación robusta.

El artículo 8 RGPD regula el consentimiento del menor para servicios de la sociedad de la información ofrecidos directamente a menores cuando el tratamiento se basa en consentimiento. No convierte automáticamente 16 años en una edad general obligatoria para cualquier aplicación. La regla nacional aplicable en Polonia y la decisión comercial de excluir a menores deben revisarse por separado. Si se mantiene la restricción 16+, no describir la puerta actual como verificación efectiva; evaluar controles proporcionales y evitar recopilar documentos o fecha de nacimiento sin necesidad demostrada.

## 6. Almacenamiento y cookies en Polonia

El artículo 399 de la Ley polaca Prawo komunikacji elektronicznej regula almacenar información o acceder a información del dispositivo terminal. El análisis no debe limitarse a cookies: hay que clasificar `localStorage`, almacenamiento del service worker/caché y cualquier tecnología futura. Para cada elemento, documentar finalidad, necesidad y si requiere información y consentimiento previo o entra en una excepción estricta. No activar analítica, publicidad ni trackers sin una evaluación y mecanismo de consentimiento adecuados.

## 7. Condiciones de uso y consumo

El borrador de condiciones debe:
- Identificar al titular real como persona física, no presentar NEXPLO como sociedad constituida.
- Explicar claramente el servicio gratuito, cuenta opcional, funciones, limitaciones, compatibilidad, actualizaciones, soporte y eliminación de cuenta.
- No afirmar que la edad se verifica de forma robusta.
- Corregir el texto de eliminación para reflejar que la prueba E2E de QA ya se completó; mantener límites sobre backups, logs y almacenamiento local en otros dispositivos.
- Mantener la advertencia de que niveles, XP y certificados son internos y no oficiales.
- Definir ley, reclamaciones y derechos imperativos sin renuncias inválidas.
- Si se activa cualquier pago o suscripción, añadir antes de cobrar toda la información de consumo aplicable (identidad y contacto empresarial, precio total, duración, renovación, cancelación, desistimiento, entrega y conformidad de servicios/contenidos digitales).

UOKiK distingue los servicios gratuitos sin registro de las relaciones contractuales a distancia; la presencia de cuenta y tratamiento de datos requiere analizar el modelo real y no extrapolar la exención a toda la aplicación.

## 8. Seguridad y borrado: estado corregido

- Edge Function `delete-account`: ACTIVE, versión 2, JWT obligatorio.
- La función usa primero `SUPABASE_SECRET_KEYS` y `SUPABASE_PUBLISHABLE_KEYS`, con compatibilidad con los nombres legacy.
- La cuenta QA confirmó registro, verificación de correo, inicio de sesión y sincronización.
- Tras la eliminación desde la interfaz, se verificó que el correo de QA ya no aparece en `auth.users` y que `public.user_progress` quedó con cero filas.
- Esta prueba acredita el flujo de esa cuenta de QA y el borrado en cascada del progreso. No acredita eliminación inmediata de backups, logs, cachés locales de otros dispositivos ni retenciones de proveedores.
- Las pruebas de token ausente/caducado, origen inválido, error de red y reintento siguen pendientes como pruebas negativas E2E.

## 9. Decisión y plan de cierre

**No publicar todavía la política ni las condiciones como documentos definitivos.** No activar anuncios, analítica, pagos o suscripciones.

Orden recomendado:
1. Confirmar con GitHub si Pages es adecuado para esta aplicación con cuentas/sincronización y cualquier futura comercialización; si hay duda, preparar migración de hosting.
2. Cerrar el inventario contractual: DPA, subprocesadores, transferencias, roles y retención para Supabase, GitHub, jsDelivr/unpkg y motores de voz soportados.
3. Decidir si se mantiene la edad mínima 16+ y rediseñar la puerta de edad para que el texto no prometa una verificación inexistente.
4. Completar la matriz de finalidades, bases jurídicas, datos, destinatarios y conservación.
5. Revisar PKE art. 399 para cada almacenamiento y caché; añadir consentimiento solo donde corresponda.
6. Preparar versiones finales en polaco y español y someterlas a revisión profesional local.
7. Ejecutar pruebas manuales de accesibilidad, Android/iOS, restauración, errores de red y pruebas negativas de eliminación.

## 10. Fuentes oficiales consultadas

- RGPD, artículos 6, 8, 12–14, 17 y 28: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- UODO, obligaciones del responsable: https://uodo.gov.pl/pl/645/4097
- UODO, consentimiento no siempre es la base correcta: https://www.uodo.gov.pl/pl/701/4467
- Ley polaca Prawo komunikacji elektronicznej, art. 399–400: https://cik.uke.gov.pl/gfx/cik/userfiles/_public/ustawa_prawo_komunikacji_elektronicznej_z_12_lipca_2024_r.pdf
- Supabase DPA: https://supabase.com/legal/customer-resources/data-processing-addendum
- Supabase Data Residency FAQ: https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
- Supabase subprocesadores: https://supabase.com/legal/customer-resources/subprocessor-list
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Condiciones de GitHub Pages: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
- Política de privacidad jsDelivr: https://www.jsdelivr.com/terms/privacy-policy
- UNPKG: https://unpkg.com/about
- UOKiK, obligaciones informativas: https://prawakonsumenta.uokik.gov.pl/pytania-i-odpowiedzi/obowiazki-informacyjne/
