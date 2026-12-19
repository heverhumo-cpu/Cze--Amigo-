# Procedimiento interno: eliminación de cuenta y datos asociados

**Estado: Edge Function desplegada; pruebas de extremo a extremo pendientes con una cuenta desechable de QA.**

## Flujo visible para el usuario

En el panel autenticado, la persona puede pulsar «Eliminar mi cuenta y mis datos». La interfaz exige una confirmación explícita. Si confirma, llama a la Edge Function delete-account. Solo muestra éxito cuando recibe una respuesta `{ success: true }`.

La acción separada «Borrar progreso de este dispositivo» elimina únicamente las claves de progreso local después de una confirmación. No elimina la cuenta ni la copia sincronizada.

## Funcionamiento técnico

1. La Edge Function delete-account está desplegada en el proyecto Supabase y tiene la verificación JWT activada.
2. La función exige una petición POST desde el origen oficial, extrae el token Bearer y valida la sesión mediante auth.getUser(token).
3. Solo después de validar la identidad obtiene el ID del usuario autenticado y ejecuta auth.admin.deleteUser(user.id) con SUPABASE_SERVICE_ROLE_KEY en el entorno servidor. La clave privilegiada nunca debe aparecer en frontend, repositorio ni correos.
4. Se verificó en PostgreSQL que la FK user_progress_user_id_fkey referencia auth.users(id) ON DELETE CASCADE.
5. Si el servidor confirma la eliminación, el cliente borra las claves de progreso local, cierra la sesión local y recarga la aplicación.
6. Si la función devuelve error o la red falla, la interfaz no debe afirmar que la cuenta fue eliminada. Revisar Auth y user_progress antes de reintentar para evitar confusión por un resultado incierto.

## Pruebas pendientes antes del lanzamiento

- Crear una cuenta de prueba desechable y guardar progreso sincronizado.
- Iniciar sesión desde la aplicación y ejecutar la eliminación.
- Verificar que la cuenta desaparece de Supabase Auth y que la fila de user_progress desaparece por cascada.
- Verificar que el progreso local se limpia y que la sesión queda cerrada.
- Probar solicitud sin JWT, sesión caducada, origen no permitido, fallo de red y reintento.
- No realizar estas pruebas con la cuenta personal del titular ni con cuentas de usuarios finales.
- Mantener logs mínimos; nunca registrar tokens ni contenido del progreso.

## Conservación y límites

- La eliminación de la cuenta y de la fila de progreso no demuestra la eliminación inmediata de copias de seguridad, registros técnicos o datos conservados por proveedores. Confirmar los plazos contractuales y explicar las excepciones legales aplicables.
- Si una persona utiliza varios dispositivos, debe iniciar el borrado local en cada uno. La eliminación de cuenta no puede borrar a distancia el almacenamiento local de otros dispositivos.
- Mantener un canal de soporte para fallos parciales y solicitudes de acceso, rectificación, exportación y demás derechos.
