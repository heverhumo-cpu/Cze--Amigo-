# Cześć Amigo — auditoría y plan de preparación internacional

Fecha de revisión: 19 de diciembre de 2026  
Estado: documento interno de trabajo. No es una certificación legal ni de seguridad.

## Situación comprobada en el repositorio

- Aplicación web estática publicada mediante GitHub Pages; manifest PWA y service worker presentes.
- Interfaz y contenidos principales en español; cursos A0–B2, misiones, audio, pasaporte y práctica.
- Cuentas opcionales con Supabase Auth. El código de cuenta usa correo, contraseña gestionada por Supabase, apodo y campos opcionales de país y objetivo de aprendizaje.
- La sincronización guarda en `public.user_progress` un objeto JSON con claves de progreso local que empiezan por `cze-amigo` o `cze[A-Z]`. Se inspeccionó el proyecto Supabase conectado: `eu-central-1` (Frankfurt), estado activo y saludable; la tabla `public.user_progress` tiene RLS activada y 0 filas en la inspección del 19-12-2026. Las tres políticas de SELECT/INSERT/UPDATE restringen el acceso a `auth.uid() = user_id`; se optimizaron para evaluar `(select auth.uid())` una vez por sentencia. Tras el cambio, los avisos de rendimiento RLS desaparecieron y el panel de Supabase devolvió `issues: []`.
- El progreso sin cuenta se conserva en `localStorage`; el README declara que no se sincroniza entre dispositivos sin cuenta.
- El chat de texto con IA muestra una casilla de consentimiento específica y envía el historial reciente a `/api/chat` en Cloudflare Workers AI. El código del Worker aplica límites por IP y utiliza KV; no se debe describir como anónimo ni como libre de registros del proveedor sin confirmar sus condiciones de tratamiento y retención.
- El Worker también contiene una ruta `/api/live` que requiere `OPENAI_API_KEY`, procesa una oferta SDP/WebRTC y crea una sesión de voz remota. La guía SETUP describe principalmente el chat de texto y no documenta suficientemente esta ruta. Debe determinarse si está activa y actualizarse el aviso de privacidad antes de promocionarla.
- SpeechRecognition del navegador se usa en prácticas de micrófono. Su proveedor y tratamiento pueden depender del navegador/dispositivo; no se debe afirmar que el audio siempre permanece en el teléfono.
- El SDK de Supabase se carga desde jsDelivr, con alternativa unpkg en el código de cuenta. Hay dependencia de terceros para el arranque del login.
- Se añadió un control de entrada por declaración de edad mínima de 16 años (sin fecha de nacimiento ni documento); es una barrera de auto-declaración y no una verificación de identidad/edad resistente a manipulación. No sustituye una evaluación legal ni controles adicionales que puedan ser necesarios.
- El panel de cuenta permite borrar el progreso local del dispositivo con confirmación. Además, se desplegó una Edge Function `delete-account` que valida el JWT, obtiene el usuario autenticado y elimina esa cuenta mediante la API administrativa; la FK `user_progress_user_id_fkey` se verificó con `ON DELETE CASCADE`. El cliente borra también el progreso local tras recibir confirmación de éxito. Falta una prueba completa con una cuenta de prueba real; no se debe probar con una cuenta de usuario final.
- No se encontraron páginas de política de privacidad, términos de uso ni política de cookies en el árbol principal del repositorio.
- No se encontró integración de AdSense, CMP ni analítica en los archivos revisados.
- El README explica varias limitaciones pedagógicas: el reconocimiento de voz compara transcripciones aproximadas y no certifica pronunciación; los certificados internos no son titulaciones oficiales.

## Bloqueos antes de abrir el servicio como producto comercial

1. Identidad y contacto del responsable: se han facilitado el nombre del titular persona física, país, correo de privacidad/soporte y dirección postal de contacto para los borradores. La validez y disponibilidad de esa dirección para recibir comunicaciones oficiales deben confirmarse antes de publicar los documentos. NEXPLO es el nombre previsto para una futura empresa matriz, pero no consta que esté constituida. Cześć Amigo es un producto independiente.
2. Inventario de proveedores: región primaria de Supabase verificada como Frankfurt (`eu-central-1`); la FAQ del proveedor advierte que metadatos de cuenta, soporte, telemetría y logs pueden procesarse fuera de la región primaria. El binding AI_LIMITS del Worker ya apunta a un namespace KV nuevo con jurisdicción eu. La jurisdicción limita el almacenamiento duradero a la UE, pero no garantiza por sí sola que todos los accesos, procesamientos, cachés y metadatos de Cloudflare permanezcan exclusivamente en la UE. Revisar DPA, subencargados, alcance de jurisdicción, transferencias y retención de Cloudflare, Supabase, OpenAI (si se activa voz en vivo), GitHub Pages y CDN.
3. Datos de cuenta: se desplegó una Edge Function de eliminación autenticada, con verificación JWT y clave administrativa solo en el entorno servidor. La función elimina el usuario Auth; la FK de `user_progress` está configurada `ON DELETE CASCADE`. El frontend pide confirmación explícita y limpia el progreso local tras éxito. La acción local separada solo borra el dispositivo. Falta prueba de extremo a extremo con una cuenta de prueba y documentar recuperación, retención y exportación.
4. Micrófono y voz en vivo: separar con claridad reconocimiento del navegador, TTS local y sesiones de voz remotas; consentimiento y aviso contextual antes de activar el micrófono o transmitir audio.
5. Menores: se implementó una pantalla de auto-declaración que bloquea la interfaz hasta que la persona indica tener 16 años o más. No recoge fecha de nacimiento ni documentos y no es una verificación robusta: se puede eludir borrando el almacenamiento del navegador o manipulando el cliente. Verificar el flujo de edad, consentimiento y condiciones contractuales; el umbral del artículo 8 RGPD se refiere al consentimiento para servicios de la sociedad de la información ofrecidos directamente al menor, no resuelve por sí solo todos los tratamientos ni la capacidad contractual.
6. Seguridad: se inspeccionó el proyecto real de Supabase y se verificó RLS en `user_progress`; las políticas se optimizaron y los advisors no reportan hallazgos tras el cambio. La tabla tenía 0 filas en la inspección. Logs y traces del Worker aparecen desactivados en la configuración desplegada. Aún falta revisar configuración de Auth, gestión de secretos, límites de Worker y protección contra abuso.
7. Accesibilidad y calidad: pruebas manuales en Android/iOS, teclado, lector de pantalla, contraste, fallos de red, restauración de progreso y recuperación ante errores.
8. Publicidad: no instalar AdSense hasta tener política completa, CMP certificada compatible con TCF para anuncios personalizados en EEE/Reino Unido/Suiza, flujo de rechazo y retirada de consentimiento, y validación de la experiencia sin anuncios. La publicidad no debe bloquear ejercicios ni audio.

## Fases de trabajo

### Fase 1 — Privacidad, términos y transparencia
- Confirmar titular, correo de privacidad y dirección postal de contacto; verificar que puede usarse para comunicaciones legales.
- Completar el inventario de datos/proveedores y los periodos de conservación.
- Revisar contratos y transferencias con proveedores.
- Publicar política de privacidad, términos, cookies/tecnologías similares y contacto; enlazarlos desde pie de página y registro.
- Añadir controles de acceso, rectificación, exportación y borrado de cuenta/progreso, según proceda.
- No publicar borradores con campos pendientes como si fueran documentos definitivos.

### Fase 2 — Internacionalización
- Mantener español como idioma inicial y separar textos de interfaz de lógica.
- Preparar selección de idioma y estructura para variantes es-419/es-ES; no traducir automáticamente el contenido polaco.
- Usar formato local de fechas/números y zona horaria del dispositivo.
- Revisar enlaces, monedas de ejemplos, precios ficticios y referencias administrativas para que se entiendan fuera de Polonia.
- Añadir una página de ayuda y contacto accesible.

### Fase 3 — Distribución
- Mantener PWA como canal principal durante la validación.
- Preparar iconos PNG adaptativos, capturas, descripción, ficha de soporte y política pública.
- Evaluar envoltorio Android/TWA solo después de comprobar dominio, HTTPS, manifest, service worker, navegación, enlaces externos, autenticación y flujo de actualización.
- Crear cuenta Play Console y completar verificación del desarrollador cuando el titular esté definido.
- No crear una ficha pública ni enviar la app a revisión con datos legales provisionales.

### Fase 4 — Monetización
- Medir primero uso y retención con métricas mínimas y respetuosas con la privacidad; no activar analítica sin base y aviso adecuados.
- Evaluar AdSense después de la política y CMP. Para anuncios personalizados en EEE/Reino Unido/Suiza, Google exige CMP certificada integrada con TCF.
- Probar la app completa sin consentimiento publicitario y sin anuncios.
- Mantener anuncios fuera de ejercicios, evaluaciones, chat, micrófono y navegación principal.
- Revisar requisitos fiscales y de facturación del titular antes de recibir ingresos.

## Criterio de salida

No marcar el lanzamiento comercial como listo hasta que:
- titular, contacto y dirección postal hayan sido verificados;
- documentos legales hayan sido revisados por profesional competente para los mercados objetivo;
- inventario de proveedores y transferencias esté validado;
- controles de cuenta/datos estén implementados y probados;
- PWA y, si procede, paquete Android superen pruebas en dispositivos reales;
- la experiencia con consentimiento rechazado siga funcionando;
- no haya secretos privados en el frontend ni permisos de base de datos excesivos.
