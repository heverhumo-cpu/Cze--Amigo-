# Procedimiento interno: solicitudes de eliminación de cuenta

**Estado: procedimiento manual provisional.** No es una automatización ni una garantía de borrado inmediato.

## Flujo visible para el usuario

En el panel de cuenta, una persona autenticada puede abrir un correo dirigido al contacto de privacidad con su dirección de cuenta y una solicitud expresa de eliminación. La interfaz informa que el envío no elimina la cuenta automáticamente.

## Tratamiento por el responsable

1. Recibir la solicitud en el buzón de privacidad.
2. Verificar que la solicitud procede del correo asociado a la cuenta. No pedir documentos de identidad por defecto; solicitar información adicional solo si existe una duda razonable y de forma proporcionada.
3. Identificar la cuenta en Supabase Auth y revisar el registro correspondiente en `public.user_progress`.
4. Eliminar el usuario desde Supabase Auth mediante el panel administrativo o un proceso de servidor autorizado. La clave `service_role` nunca debe aparecer en frontend, repositorio ni correos.
5. Confirmar que `user_progress` se eliminó por la relación `ON DELETE CASCADE`; si no, investigar y eliminar el registro residual.
6. Responder al solicitante con la confirmación y explicar cualquier dato que deba conservarse por obligación legal, junto con el plazo aplicable.
7. Documentar la solicitud con el mínimo de datos necesario y restringir el acceso al registro de gestión.

## Límites actuales

- La aplicación no elimina cuentas por sí sola. El botón abre un correo prellenado; el usuario debe enviarlo.
- El panel de cuenta ahora incluye la acción «Borrar progreso de este dispositivo», que elimina las claves de progreso local de Cześć Amigo tras una confirmación. No elimina la copia sincronizada de Supabase ni la cuenta. Para borrar esos datos se debe tramitar también la solicitud de eliminación de cuenta.
- El borrado de la cuenta en Supabase no demuestra por sí solo la eliminación inmediata de copias de seguridad o registros de proveedores. Verificar los periodos contractuales y explicar las excepciones.
- No procesar solicitudes por medio de una función frontend que use una clave privilegiada.

## Requisitos para automatizar en el futuro

Implementar una Edge Function autenticada con verificación de sesión, comprobación anti-CSRF donde proceda, registro de solicitud, confirmación adicional y eliminación server-side con secretos en el almacén seguro. Probar reintentos, fallos parciales, logs mínimos y borrado en cascada antes de sustituir el procedimiento manual.
