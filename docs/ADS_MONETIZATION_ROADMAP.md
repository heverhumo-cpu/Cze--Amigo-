# Plan de monetización publicitaria — Cześć Amigo

**Decisión del titular:** estudiar e implementar publicidad para generar ingresos adicionales.  
**Estado:** PREPARACIÓN; no hay red publicitaria activa ni anuncios publicados.  
**Fecha:** 19 de diciembre de 2026.

## Decisión de producto recomendada

Empezar con publicidad display discreta y contextual. No usar datos de progreso, nivel, errores, idioma aprendido, micrófono, apodo, correo ni actividad de cuenta para crear perfiles publicitarios.

Ubicaciones iniciales propuestas:
- Un espacio discreto en Inicio, después del contenido principal.
- Un espacio en la parte inferior del Pasaporte o de una pantalla informativa.
- Ningún anuncio dentro de ejercicios, preguntas, audio, misiones, diálogos, evaluaciones o controles de navegación.
- No usar interstitials, pop-ups, anuncios que imiten botones, ni formatos que bloqueen el aprendizaje.
- Mantener los anuncios fuera de pantallas de registro, inicio de sesión, confirmación de correo y eliminación de cuenta.

## Red y consentimiento

Google AdSense es una opción inicial razonable, pero la aprobación de la cuenta y del sitio no está garantizada. Antes de instalar su código:
1. Crear/confirmar la cuenta de editor y verificar la titularidad del sitio.
2. Comprobar elegibilidad y aprobación del sitio en AdSense.
3. Configurar una CMP certificada por Google e integrada con IAB Europe TCF, con soporte de TCF v2.3.
4. Presentar opciones claras y equivalentes para aceptar, rechazar y configurar; permitir cambiar o retirar la elección después.
5. No cargar el tag de anuncios antes de obtener las señales y permisos requeridos. Para usuarios que rechacen, no solicitar anuncios hasta que se haya definido y validado un modo de publicidad compatible con sus elecciones y la legislación aplicable.
6. Registrar la versión de la CMP, vendors y propósitos realmente activados. No activar automáticamente toda la lista de proveedores si no es necesaria.

Google exige una CMP certificada e integrada con TCF para servir anuncios personalizados en EEE/Reino Unido/Suiza. Google también exige transparencia sobre terceros, registro de consentimientos y una vía para retirarlos. El comportamiento de anuncios no personalizados/limitados depende de las señales concretas; no asumir que "no personalizado" significa "sin cookies" ni que la ausencia de consentimiento permite cargar cualquier tag.

## Restricciones para Cześć Amigo

- No segmentar anuncios usando datos de cuenta, progreso, perfil, micrófono o información sensible.
- No activar publicidad comportamental para menores ni inferir edad. La puerta actual de 16 años es una auto-declaración local y no es verificación de edad.
- Si se mantiene la edad mínima 16+, decidir antes del lanzamiento si se ofrecerá el servicio solo a mayores de 16 y cómo se gestionará de forma proporcionada. No usar la auto-declaración actual como prueba robusta.
- No activar publicidad hasta identificar y documentar todos los proveedores, ubicaciones, transferencias, conservación y bases jurídicas.
- No prometer ingresos: dependen de aprobación, tráfico, país, impresiones válidas, formato y demanda publicitaria.

## Bloqueo de alojamiento

GitHub Pages declara que no está destinado ni permitido como hosting gratuito para sitios principalmente dirigidos a ofrecer software como servicio comercial. Cześć Amigo ya ofrece cuentas y sincronización, y ahora el titular quiere monetizarlo. Antes de activar AdSense, confirmar el encaje con GitHub o migrar a un hosting compatible. La migración del frontend es distinta de mantener o retirar el backend Supabase. No desplegar un nuevo hosting sin credenciales/acceso y decisión del titular.

## Cambios documentales necesarios antes de anuncios

Actualizar la política de privacidad para incluir:
- Identidad de la red publicitaria, CMP y todos los vendors efectivos.
- Finalidades y bases jurídicas separadas (publicidad contextual, medición, personalización si se ofrece).
- Cookies/almacenamiento local, identificadores y datos técnicos.
- Destinatarios, subencargados, transferencias y salvaguardas.
- Conservación de registros de consentimiento y datos publicitarios.
- Cómo rechazar, cambiar y retirar el consentimiento.

Actualizar las condiciones para explicar que el servicio puede financiarse con anuncios, dónde aparecen, que el contenido educativo no se condiciona a interactuar con ellos y cómo cambiará la experiencia si se incorporan funciones de pago en el futuro.

## Información que falta para ejecutar

- Cuenta AdSense creada/aprobada y Publisher ID (formato ca-pub-...).
- Confirmación de si se puede cambiar de hosting; no compartir claves privadas en el chat.
- Selección de CMP certificada y configuración del panel.
- Confirmación de mercados de lanzamiento y decisión definitiva sobre edad mínima.
- Validación contractual y jurídica para Polonia/EEE.

## Criterio de activación

No insertar scripts publicitarios, no publicar anuncios de prueba en producción y no activar monetización hasta completar: hosting compatible, aprobación del editor/sitio, CMP configurada, política actualizada, consentimientos comprobados y pruebas en Android/desktop de aceptar, rechazar, cambiar y retirar la elección.
