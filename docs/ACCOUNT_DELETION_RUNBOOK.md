# Procedimiento interno: solicitudes de eliminación de cuenta

**Estado: eliminación automática desplegada; verificar en entorno de prueba antes de abrir al público.**

## Flujo visible para el usuario

En el panel autenticado, la persona puede pulsar «Eliminar mi cuenta y mis datos». La interfaz exige una confirmación explícita y llama a la Edge Function `delete-account`.

## Tratamiento por el responsable

1. Recibir la solicitud en el buzón de privacidad.
2. Verificar que la solicitud procede del correo asociado a la cuenta. No pedir documentos de identidad por defecto; solicitar información adicional solo si existe una duda razonable y de forma proporcionada.
3. Identificar la cuenta en Supabase Auth y revisar el registro correspondiente en `public.user_progress`.
4. La función valida el token con `auth.getUser(token)` y ejecuta `auth.admin.deleteUser(user.id)` con `SUPABASE_SERVICE_ROLE_KEY` en el entorno servidor. La clave nunca debe aparecer en frontend, repositorio ni correos.
5. La FK `user_progress_user_id_fkey` fue verificada con `ON DELETE CASCADE`.
6. El cliente limpia el progreso local del dispositivo y cierra la sesión solo después de recibir `{ success: true }`.
7. Mantener un canal de soporte para fallos parciales y explicar cualquier dato que deba conservarse por obligación legal, junto con el plazo aplicable.

## Límites actuales

- La aplicación no elimina cuentas por sí sola. El botón abre un correo prellenado; el usuario debe enviarlo.
- El panel de cuenta ahora incluye la acción «Borrar progreso de este dispositivo», que elimina las claves de progreso local de Cześć Amigo tras una confirmación. No elimina la copia sincronizada de Supabase ni la cuenta. Para borrar esos datos se debe tramitar también la solicitud de eliminación de cuenta.
- El borrado de la cuenta en Supabase no demuestra por sí solo la eliminación inmediata de copias de seguridad o registros de proveedores. Verificar los periodos contractuales y explicar las excepciones.
- No procesar solicitudes por medio de una función frontend que use una clave privilegiada.

## Pruebas pendientes antes del lanzamiento

- Crear una cuenta de prueba y guardar progreso sincronizado.
- Solicitar la eliminación desde esa sesión y confirmar respuesta exitosa.
- Verificar que la cuenta desaparece de Supabase Auth y que la fila de `user_progress` se elimina por cascada.
- Verificar que el progreso local se limpia y que la sesión queda cerrada.
- Probar sesión caducada, solicitud sin JWT, fallo de red y reintento; no mostrar éxito si el servidor no lo confirma.
- Mantener logs mínimos y no registrar tokens ni contenido de progreso.
