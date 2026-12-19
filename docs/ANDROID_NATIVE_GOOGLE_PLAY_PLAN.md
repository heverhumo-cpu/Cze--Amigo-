# Cześć Amigo — migración a aplicación Android nativa y preparación Google Play

Fecha: 19 de diciembre de 2026
Estado: plan de arquitectura y auditoría estática; no es una build Android ni una certificación de Play.

## Decisión de producto

El objetivo es una aplicación Android nativa, no una WebView que envuelva el sitio actual, ni un Trusted Web Activity que siga mostrando la PWA.

Arquitectura recomendada:
- Android nativo con Kotlin y Jetpack Compose.
- Navegación y pantallas nativas; controles, accesibilidad, permisos, almacenamiento, audio y ciclo de vida gestionados por Android.
- Supabase se conserva inicialmente como backend para autenticación y sincronización; la clave pública puede estar en el cliente, nunca una clave secret/service-role.
- El contenido educativo se separa de la interfaz y se migra a modelos de datos versionados (JSON/recursos Kotlin), para reutilizar vocabulario, lecciones, misiones, historias y evaluaciones sin copiar la UI web.
- Audio e ilustraciones locales se reutilizan tras revisar licencias, atribuciones, tamaño y formatos.
- La web actual permanece como web independiente y como soporte: política de privacidad, solicitud externa de eliminación de cuenta, ayuda y presentación del producto.
- No introducir Cloudflare ni un wrapper WebView.

## Auditoría estática del repositorio

Repositorio: heverhumo-cpu/heverhumo-cpu.github.io, rama main.
- 825 archivos, aproximadamente 59 MB.
- 752 archivos bajo assets; 716 archivos de audio.
- Código principal: script.js (aprox. 362 KB), style.css (aprox. 138 KB), módulos separados para cursos, gramática, vocabulario, comunicación, misiones, historias, mascota y cultura.
- La web actual es una PWA: manifest.webmanifest, service-worker.js, localStorage y caché del navegador. No existe proyecto Android, Gradle, Kotlin, Capacitor o React Native en el árbol revisado.
- Funciones identificadas: cursos A0–B2, XP/insignias, memoria espaciada, vocabulario, gramática, misiones guiadas, historias, audio, prácticas de voz y pasaporte cultural.
- La app tiene modo sin cuenta y sincronización opcional con Supabase.
- SpeechRecognition/webkitSpeechRecognition depende del navegador y puede enviar audio a un proveedor remoto. La versión Android nativa deberá usar una API de voz elegida expresamente, explicar el tratamiento antes de solicitar permiso y ofrecer práctica sin micrófono.
- La puerta de 16 años es una declaración local en localStorage, no una verificación robusta.
- El catálogo contiene numerosos WAV locales. Se debe medir tamaño y duración, normalizar audio y estudiar compresión/streaming selectivo para evitar una descarga inicial excesiva.
- Los créditos de Wikimedia Commons y las licencias de voces/ilustraciones deben conservarse dentro de la app y en una pantalla de créditos.

## Qué no se debe hacer

- No empaquetar index.html dentro de WebView y llamarlo app nativa.
- No migrar automáticamente todos los 59 MB de recursos a la descarga inicial.
- No portar todo script.js de una sola vez: separar primero dominio/contenido de la lógica del navegador.
- No solicitar permisos de micrófono, notificaciones o archivos si no son necesarios para una función concreta.
- No activar AdSense dentro de Android. AdSense corresponde a inventario web; la publicidad en app Android se gestiona con AdMob o se deja desactivada.
- No añadir analítica, anuncios ni SDK de terceros antes de cerrar privacidad, Data safety y consentimiento aplicable.

## Fases de trabajo

### Fase 0 — decisiones irreversibles
- Confirmar nombre de paquete Android (applicationId). Google Play no permite reutilizar libremente un package name publicado; debe elegirse con cuidado.
- Confirmar cuenta de Play Console personal o de organización y completar verificación.
- Definir países/idiomas iniciales, edad objetivo, si la app tendrá anuncios y si las cuentas serán opcionales.

### Fase 1 — fundación nativa
- Crear proyecto Kotlin + Jetpack Compose, minSdk razonable y targetSdk 36 o superior al publicar.
- Configurar navegación, tema visual, icono adaptativo, splash screen, manejo de errores, estado vacío y modo sin conexión.
- Añadir pruebas unitarias, UI tests y CI que compile un Android App Bundle (.aab).
- Configurar Play App Signing y guardar la upload key fuera del repositorio.

### Fase 2 — base de la experiencia
- Portar onboarding y preferencias.
- Portar Inicio, Cursos, Misiones, Pasaporte y Perfil como pantallas Compose.
- Implementar persistencia local nativa (Room/DataStore) y sincronización Supabase con resolución de conflictos y migración del progreso.
- Crear capa de audio nativa con Media3/AudioTrack según necesidad, caché y descargas selectivas.
- Implementar pronunciación como módulo opcional; permiso contextual, explicación clara y alternativa táctil.

### Fase 3 — contenido y equivalencia funcional
- Migrar A0–B2 y evaluaciones con pruebas de cobertura y validación de respuestas.
- Migrar XP, logros y memoria espaciada con protección contra recompensas duplicadas.
- Migrar misiones, historias, vocabulario, gramática y Pasaporte.
- Verificar traducciones, audios, licencias y créditos.

### Fase 4 — privacidad y Google Play
- Política de privacidad pública, específica de la app y enlazada dentro de la app y en Play Store.
- Completar Data safety según todos los datos propios y de SDKs/proveedores.
- Implementar eliminación de cuenta dentro de la app y una página web externa que permita solicitarla sin reinstalar la app.
- Declarar micrófono, anuncios, contenido, público objetivo y clasificación de contenido con exactitud.
- Si se muestran anuncios en Android, usar AdMob, obtener consentimiento donde corresponda y declarar anuncios. La web puede conservar su integración AdSense separada.
- No vender contenido digital dentro de la app sin decidir antes la política de Google Play Billing aplicable.

### Fase 5 — pruebas y publicación
- Pruebas en teléfonos Android reales de diferentes tamaños y versiones; red lenta, modo avión, reinicio, permisos denegados, pérdida de sesión, restauración y borrado.
- Pruebas de accesibilidad, rendimiento, consumo de datos, memoria, audio y seguridad.
- Subir AAB a prueba interna, después prueba cerrada y recopilar feedback.
- Completar ficha: nombre, descripción, capturas reales, icono 512x512, feature graphic 1024x500, correo de soporte, URL de privacidad y clasificación.
- Si la cuenta de desarrollador es personal y fue creada después del 13-11-2023, planificar prueba cerrada con al menos 12 testers inscritos continuamente durante 14 días antes de solicitar acceso a producción.

## Requisitos Play consultados (diciembre de 2026)

- Las apps nuevas y actualizaciones deben apuntar a Android 16 / API 36 o superior desde el 31-08-2026.
- Las cuentas personales nuevas posteriores al 13-11-2023 necesitan prueba cerrada con 12 testers durante 14 días continuos para solicitar acceso a producción.
- Google Play exige Data safety y política de privacidad también para apps en pruebas cerradas/abiertas; las apps solo en prueba interna están exentas de la sección Data safety.
- Si la app permite crear cuentas, debe ofrecer solicitud de eliminación dentro de la app y una URL web externa accesible para pedir la eliminación.
- Las apps Android monetizadas con anuncios deben configurarse en AdMob; AdSense se reserva para sitios web.
- Google Play usa Android App Bundle (.aab) y Play App Signing para nuevas publicaciones.

Fuentes oficiales:
- Target API: https://developer.android.com/google/play/requirements/target-sdk
- Pruebas para cuentas personales: https://support.google.com/googleplay/android-developer/answer/14151465
- Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Privacidad y revisión: https://support.google.com/googleplay/android-developer/answer/9859455
- Eliminación de cuenta: https://support.google.com/googleplay/android-developer/answer/13327111
- App Signing: https://support.google.com/googleplay/android-developer/answer/9842756
- AdSense vs AdMob: https://support.google.com/admob/answer/9234653

## Bloqueos y datos por confirmar

- Package name Android definitivo.
- Si la cuenta Play Console será personal y su fecha de creación.
- Si se lanzará primero solo Android o también iOS más adelante.
- Si se mantendrá el micrófono en la primera versión.
- Si se desea publicidad dentro de Android desde el primer lanzamiento (recomendación: no; lanzar sin anuncios y evaluar AdMob después).
- Disponibilidad de un teléfono Android para probar y cuenta Play Console del titular.

## Estado

Este documento prepara la migración y el lanzamiento. Todavía no existe un proyecto Android nativo ni un AAB. La PWA actual sigue siendo independiente y funcional como web; no debe presentarse como la futura app nativa.
