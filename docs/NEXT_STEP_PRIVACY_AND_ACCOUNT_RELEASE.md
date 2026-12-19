# Siguiente paso: cierre de privacidad y cuentas

Estado de trabajo actualizado el 19 de diciembre de 2026. Este documento evita que se confunda una comprobación estática con una prueba de producción.

## Ya comprobado
- Supabase activo y saludable en Frankfurt.
- Checks de seguridad, rendimiento y salud completados sin findings en la última consulta.
- Edge Function `delete-account` activa con JWT obligatorio.
- La función valida el usuario y solo entonces llama al borrado administrativo.
- El progreso sincronizado tiene una relación de borrado en cascada con Auth (verificación previa del esquema).
- No hay chat libre de IA ni backend Cloudflare asociado en la aplicación.
- Los borradores legales siguen bloqueados para publicación.

## Bloqueos técnicos concretos
1. En Supabase, abrir Edge Functions > Secrets y confirmar que existe `SUPABASE_SERVICE_ROLE_KEY`. No copiar su valor a GitHub, al frontend ni a un chat. Si falta, crearla desde el panel de Supabase con la clave actual del proyecto.
2. Crear una cuenta de QA desechable con un correo controlado por el titular. Guardar un pequeño progreso de prueba, borrar la cuenta desde el panel y comprobar que desaparecen Auth y la fila `public.user_progress`.
3. Repetir con token ausente/caducado y comprobar que no se borra ninguna cuenta.
4. Comprobar el resultado de error de red y que el cliente no muestre un mensaje de éxito.
5. Revisar la retención de backups y logs con Supabase; el borrado Auth/cascada no demuestra por sí solo el borrado inmediato de backups.

## Bloqueos legales/operativos
- Obtener el inventario contractual vigente de Supabase, GitHub Pages y jsDelivr/unpkg: entidad contratante, DPA, subencargados, ubicaciones, transferencias y retención.
- Definir por finalidad la base jurídica, periodo o criterio concreto de conservación y proceso de ejercicio de derechos.
- Determinar si el tratamiento de micrófono usa un motor de reconocimiento remoto y qué proveedor/país aplica a los navegadores soportados.
- Confirmar si el servicio seguirá siendo solo para mayores de 16 y validar el control y la información en los mercados de lanzamiento.
- Encargar revisión de los avisos en polaco y español por profesional competente en protección de datos/consumo para Polonia y los mercados elegidos.

## Regla de publicación
No convertir los archivos `*_DRAFT_ES.md` en páginas públicas ni enlazarlos como avisos vigentes mientras existan campos [PENDIENTE] o no se hayan confirmado los datos del proveedor. El artículo 13 RGPD exige informar, entre otros, identidad/contacto del responsable, finalidades y bases, destinatarios, transferencias y periodos/criterios de conservación. No inventar esos datos.

## Prueba automatizada
`scripts/test_privacy_guardrails.mjs` y el workflow `.github/workflows/privacy-guardrails.yml` verifican que el age gate y la eliminación autenticada no se rompan, que no reaparezca el backend IA retirado y que los borradores no se publiquen accidentalmente. Son guardas estáticas; no sustituyen la prueba E2E con una cuenta QA ni la revisión jurídica.
