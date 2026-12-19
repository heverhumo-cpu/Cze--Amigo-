# Distribución y monetización — plan de lanzamiento

## Canal inicial: PWA
Mantener GitHub Pages/PWA como canal de distribución principal durante la validación. Antes de promoverla:
- probar instalación, actualización, modo sin conexión y recuperación del service worker en Android y iOS;
- preparar iconos PNG de 192 y 512 px, incluyendo variantes apropiadas para launcher;
- verificar nombre, descripción, capturas, idioma, accesibilidad y enlaces legales;
- usar un dominio propio cuando sea viable para identidad, soporte y futura distribución empaquetada.

## Google Play
No iniciar el registro o publicación hasta que el titular esté definido. Google Play requiere cuenta de desarrollador, verificación de identidad/contacto y una ficha con correo de soporte. La inscripción tiene una tarifa única de USD 25 según la documentación consultada al 19-12-2026. Para una PWA puede evaluarse una Trusted Web Activity u otra envoltura Android, pero no es una conversión automática: requiere pruebas de dominio, Digital Asset Links, navegación, autenticación, enlaces externos y políticas de Play.

## Publicidad
No añadir scripts publicitarios todavía. Antes:
- titular y datos de pago/fiscales confirmados;
- política de privacidad y cookies completa;
- CMP certificada por Google e integrada con TCF para anuncios personalizados en EEE, Reino Unido y Suiza;
- consentimiento granular, rechazo accesible y retirada posterior;
- prueba funcional sin consentimiento publicitario;
- excluir anuncios de ejercicios, pruebas, chat, micrófono, reproducción de audio y controles principales;
- comprobar límites de edad y políticas de anuncios para público infantil.

## Secuencia de monetización
1. Lanzamiento PWA sin publicidad.
2. Medir errores y estabilidad con observabilidad mínima y transparente.
3. Validar uso y retención sin rastreo innecesario.
4. Revisar viabilidad AdSense y CMP.
5. Activar anuncios solo tras pruebas legales/técnicas y aceptación del proveedor.
