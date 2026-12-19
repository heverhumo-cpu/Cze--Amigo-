# Política de privacidad — borrador interno

**NO PUBLICAR TODAVÍA.** Este documento contiene campos y verificaciones pendientes. No sustituye una revisión jurídica. No presentar este borrador como una política vigente.

## 1. Responsable del tratamiento

- Titular legal: **Hever Humo Meta**, persona física residente en Polonia.
- Nombre comercial/producto: Cześć Amigo.
- Dirección postal de contacto: **Reduta Miś 2/18, 80-743 Gdańsk, Polonia**.
- Correo de privacidad: **afuegomedio7@gmail.com**
- Delegado de protección de datos: **[PENDIENTE: determinar si aplica; no inventar uno]**

NEXPLO es el nombre previsto para una futura empresa matriz, pero no se ha confirmado su constitución ni que sea el responsable. No atribuirle el tratamiento hasta verificarlo.

## 2. Qué datos puede tratar la aplicación

Según el código revisado:
- Cuenta: correo electrónico gestionado por Supabase Auth, apodo y, al registrarse, país y objetivo de aprendizaje opcionales.
- Progreso: claves de progreso académico y de uso almacenadas en el navegador; si se inicia sesión, se sincroniza un conjunto de claves de progreso en una fila vinculada al identificador de usuario.
- Chat de texto con IA: mensajes recientes, personaje y nivel elegidos, enviados al endpoint de Cloudflare Worker para generar respuesta.
- Uso de micrófono: ciertas prácticas llaman a SpeechRecognition del navegador. El proveedor y la ubicación del procesamiento dependen del navegador/dispositivo.
- Voz en vivo: el Worker contiene una ruta WebRTC que puede transmitir una oferta SDP a OpenAI si se habilita y configura. **Confirmar si está disponible en producción antes de describirla como función activa.**
- Datos técnicos: los proveedores de hosting, autenticación, CDN y seguridad pueden procesar datos técnicos necesarios para prestar sus servicios. Confirmar qué registros se generan y sus periodos de conservación.

No afirmar que no se recopilan direcciones IP, identificadores técnicos o registros de seguridad sin revisar las configuraciones y condiciones de cada proveedor.

## 3. Finalidades y bases jurídicas

Completar una tabla definitiva después de revisar los flujos:
- Prestar la aplicación y guardar progreso: **[determinar base jurídica aplicable]**.
- Crear y mantener cuenta: **[determinar base jurídica]**.
- Chat IA y voz: consentimiento/solicitud explícita contextual u otra base que se valide jurídicamente; describir por separado texto y audio.
- Seguridad, prevención de abuso y límites de uso: **[evaluar interés legítimo y prueba de ponderación, si procede]**.
- Analítica o publicidad: actualmente no se encontró integración en el código revisado. No añadir hasta definir proveedor, base jurídica y consentimiento cuando sea necesario.

## 4. Proveedores y destinatarios

Inventario técnico detectado, pendiente de contratos y regiones:
- Supabase: autenticación y sincronización de progreso. El proyecto conectado está en `eu-central-1` (Frankfurt); la región primaria cubre base de datos, Auth y backups. La documentación de Supabase advierte que metadatos de cuenta, soporte, telemetría y logs pueden procesarse fuera de la región elegida.
- Cloudflare: hosting del Worker y Workers AI/KV para el chat de texto. La configuración desplegada inspeccionada muestra logs y traces desactivados. El Worker genera un hash truncado de la IP para límites de frecuencia y almacena contadores en KV. El 19-12-2026 se creó un namespace KV con jurisdicción `eu` y se verificó que el binding `AI_LIMITS` del Worker apunta a él. Esta jurisdicción limita el almacenamiento duradero a la UE; no equivale a garantizar que todo acceso, procesamiento, caché o metadato de Cloudflare permanezca exclusivamente en la UE. El namespace anterior se conserva temporalmente para reversión. Confirmar DPA, subencargados, alcance de la jurisdicción y retención.
- OpenAI: la ruta de voz en vivo del Worker puede utilizar `/v1/live/sessions` si se configura y activa. La documentación de OpenAI indica que los logs de abuso de API se conservan por defecto hasta 30 días y que el endpoint de voz en vivo tiene reglas de retención específicas. Confirmar si la ruta está activa, el contrato/DPA, configuración real de Data Controls, datos enviados y retención antes de publicar. No afirmar que `store:false` elimina los logs de abuso.
- jsDelivr/unpkg: distribución del SDK de Supabase.
- GitHub Pages: alojamiento estático del sitio.

Añadir enlaces a acuerdos, listas de subencargados y garantías de transferencias internacionales después de verificarlos.

## 5. Conservación

- Progreso local: permanece en el dispositivo hasta que el usuario o el navegador lo elimine.
- Progreso sincronizado: **[definir periodo, borrado por cierre de cuenta y copias de seguridad según configuración real]**.
- Cuenta y credenciales: gestionadas por Supabase; **[definir retención y proceso de eliminación]**.
- Mensajes IA: el frontend mantiene el chat en memoria durante la sesión de pantalla; confirmar registros y retención del proveedor.
- Logs de seguridad/IP: **[confirmar periodo con Cloudflare y demás proveedores]**.

## 6. Derechos

Explicar cómo solicitar acceso, rectificación, supresión, limitación, oposición y portabilidad cuando proceda, retirar consentimientos y presentar reclamación ante la autoridad de control competente. Añadir canal de contacto y procedimiento de verificación proporcionada de identidad.

## 7. Transferencias internacionales

Supabase: región primaria confirmada Frankfurt, pero su documentación indica que metadatos de cuenta, soporte, telemetría y logs pueden procesarse fuera de la región elegida. Cloudflare KV estándar usa almacenamiento central y caché global; la jurisdicción UE solo limita almacenamiento duradero, no necesariamente el acceso desde cualquier ubicación ni la caché. OpenAI API puede conservar logs de abuso hasta 30 días por defecto, con condiciones y excepciones por endpoint. Describir países y garantías solo después de confirmar configuraciones de cuenta, DPAs, subencargados, transferencias y mecanismos aplicables.

## 8. Menores

Edad mínima prevista para el servicio: **16 años**. Esta decisión debe validarse frente a los flujos reales de registro, consentimiento y tratamiento de datos antes del lanzamiento. No incluir publicidad comportamental a menores. No afirmar que el servicio está dirigido a menores sin evaluación específica.

## 9. Cookies y almacenamiento local

Explicar localStorage, service worker/cache y cualquier cookie o almacenamiento de terceros que efectivamente se detecte. Diferenciar almacenamiento estrictamente necesario de analítica/publicidad. Incorporar consentimiento previo y retirada cuando corresponda.

## 10. Cambios y contacto

Fecha de entrada en vigor: **[PENDIENTE]**  
Versión: borrador interno.  
Contacto de privacidad: **afuegomedio7@gmail.com**
