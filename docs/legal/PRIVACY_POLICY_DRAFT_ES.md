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
- Supabase: autenticación y sincronización de progreso.
- Cloudflare: hosting del Worker y Workers AI/KV para el chat de texto; confirmar logs, región, subencargados y retención.
- OpenAI: la ruta de voz en vivo del Worker puede utilizar la API si se configura; confirmar activación, contrato, datos enviados y retención.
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

Describir países y garantías solo después de confirmar ubicaciones de alojamiento, subencargados, decisiones de adecuación y cláusulas contractuales tipo u otros mecanismos aplicables.

## 8. Menores

Edad mínima prevista para el servicio: **16 años**. Esta decisión debe validarse frente a los flujos reales de registro, consentimiento y tratamiento de datos antes del lanzamiento. No incluir publicidad comportamental a menores. No afirmar que el servicio está dirigido a menores sin evaluación específica.

## 9. Cookies y almacenamiento local

Explicar localStorage, service worker/cache y cualquier cookie o almacenamiento de terceros que efectivamente se detecte. Diferenciar almacenamiento estrictamente necesario de analítica/publicidad. Incorporar consentimiento previo y retirada cuando corresponda.

## 10. Cambios y contacto

Fecha de entrada en vigor: **[PENDIENTE]**  
Versión: borrador interno.  
Contacto de privacidad: **afuegomedio7@gmail.com**
