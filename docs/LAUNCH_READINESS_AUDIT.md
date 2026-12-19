# Cześć Amigo — auditoría y plan de preparación internacional

Fecha de revisión: 19 de diciembre de 2026  
Estado: documento interno de trabajo. No es una certificación legal ni de seguridad.

## Situación comprobada en el repositorio y servicios

- Aplicación web estática publicada mediante GitHub Pages; manifest PWA y service worker presentes.
- El despliegue de GitHub Pages correspondiente al commit `74a837be98f837a4b3ce17c59297f343484348f3` terminó con estado **completed / success** (workflow run 50465602173).
- Interfaz y contenidos principales en español; cursos A0–B2, misiones, audio, pasaporte y práctica.
- Cuentas opcionales con Supabase Auth. El código de cuenta usa correo, contraseña gestionada por Supabase, apodo y campos opcionales de país y objetivo de aprendizaje.
- La sincronización guarda en `public.user_progress` un objeto JSON con claves de progreso local. El proyecto conectado está en `eu-central-1` (Frankfurt), estado ACTIVE_HEALTHY. RLS está activada en `user_progress`; las políticas SELECT/INSERT/UPDATE restringen el acceso al usuario autenticado. La última consulta de advisors devolvió `issues: []` con comprobaciones de seguridad, rendimiento y salud completadas. Esta revisión no equivale a una auditoría de seguridad independiente.
- El progreso sin cuenta se conserva en `localStorage`; no se sincroniza entre dispositivos sin cuenta.
- Se retiró el chat libre con IA, su pantalla, endpoint y backend Cloudflare asociado. Se mantienen los diálogos guiados con frases preparadas y audio local. La cuenta Cloudflare consultada no lista Workers ni namespaces KV; no se atribuye un borrado a esta revisión.
- SpeechRecognition del navegador se usa en prácticas de micrófono. Su proveedor y tratamiento pueden depender del navegador/dispositivo; no afirmar que el audio siempre permanece en el teléfono.
- El SDK de Supabase se carga desde jsDelivr; el código de cuenta conserva una alternativa unpkg. Hay dependencia de terceros para el arranque del login.
- Se añadió un control de entrada por declaración de edad mínima de 16 años. No recoge fecha de nacimiento ni documentos y no es una verificación de identidad/edad resistente a manipulación.
- La Edge Function `delete-account` figura ACTIVE, versión 1 y `verify_jwt: true`. El código valida el JWT y elimina el usuario autenticado mediante la API administrativa. La relación `user_progress_user_id_fkey` usa `ON DELETE CASCADE` según la verificación previa. No se pudo confirmar la presencia/validez de `SUPABASE_SERVICE_ROLE_KEY` ni ejecutar una prueba E2E con cuenta QA; por tanto, el borrado de cuenta no debe anunciarse como probado.
- Verificación de esta revisión (19-12-2026): proyecto Supabase `ACTIVE_HEALTHY`, región `eu-central-1`; advisors actuales de seguridad, rendimiento y salud completados sin findings (`issues: []`). La consulta actual de filas de `user_progress` devolvió 0. Esto no sustituye pruebas funcionales ni auditoría independiente.
- PR #93 está fusionado y restaura la dirección postal de contacto autorizada por el titular. En los borradores se etiqueta como dirección postal de contacto, no como domicilio profesional.
- El procedimiento de borrado local del dispositivo es distinto del borrado de cuenta/sincronización.
- No se detectó integración de AdSense, CMP, analítica ni pagos en los archivos revisados. No activar estas funciones sin revisión y avisos adecuados.
- El README documenta que el reconocimiento de voz compara transcripciones aproximadas y no certifica pronunciación; los certificados internos no son titulaciones oficiales.

## Bloqueos antes de abrir el servicio como producto comercial

1. **Responsable y contacto:** el titular previsto es una persona física. Confirmar que la dirección postal de contacto publicada en el borrador es apta para comunicaciones legales y que se acepta hacerla pública. NEXPLO no consta constituida y no debe figurar como responsable.
2. **Proveedores:** Supabase para autenticación/sincronización, GitHub Pages para alojamiento y jsDelivr/unpkg para el SDK. Revisar acuerdos, subencargados, transferencias y retención de los proveedores que permanecen.
3. **Privacidad y términos:** completar bases jurídicas por finalidad, conservación, información de derechos, cookies/almacenamiento local, transferencias y mecanismos de contacto. Los borradores legales siguen siendo internos y no deben publicarse como definitivos sin revisión jurídica en los mercados objetivo.
4. **Borrado de cuenta:** confirmar secreto del servidor y completar prueba E2E con cuenta QA, incluida la desaparición de la fila sincronizada. No probar con la cuenta personal del titular ni con cuentas de usuarios.
5. **Micrófono:** mantener aviso contextual de que el reconocimiento de voz depende del navegador y puede procesar audio mediante un proveedor remoto; ofrecer alternativa táctil.
6. **Menores:** la auto-declaración de 16 años no es verificación robusta. Evaluar edad, consentimiento y condiciones contractuales para cada mercado.
7. **Calidad y accesibilidad:** pruebas manuales en Android/iOS, teclado, lector de pantalla, contraste, fallos de red, restauración de progreso y recuperación ante errores.
8. **Dirección y titularidad:** el titular autorizó publicar la dirección postal de contacto incluida en los borradores. Confirmar que puede recibir comunicaciones legales en esa dirección y que el domicilio indicado es exacto. No describirla como domicilio profesional sin que lo sea.
9. **Distribución y monetización:** mantener PWA como canal principal. No publicar ficha comercial, activar anuncios ni cobrar suscripciones hasta cerrar los puntos legales, fiscales, de consentimiento y pruebas.

## Criterio de salida

No marcar el lanzamiento comercial como listo hasta que:
- titular, contacto y dirección postal estén confirmados;
- documentos legales hayan sido revisados por profesional competente para los mercados objetivo;
- inventario de proveedores, bases jurídicas, conservación y transferencias esté validado;
- secreto de servidor y controles de cuenta/datos estén comprobados y probados;
- PWA y, si procede, paquete Android superen pruebas en dispositivos reales;
- la experiencia con consentimiento rechazado siga funcionando si se incorporan tecnologías no esenciales;
- no haya secretos privados en el frontend ni permisos de base de datos excesivos.
