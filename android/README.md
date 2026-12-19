# Cześć Amigo — Android nativo

Aplicación Android nativa en Kotlin + Jetpack Compose. No utiliza WebView ni envuelve la web existente.

## Identidad técnica
- Application ID: `com.heverhumo.cesciamigo`
- Namespace: `com.heverhumo.cesciamigo`
- Min SDK: 26
- Compile/Target SDK: 36
- Java: 17

## Estado
Esta es la primera base compilable de interfaz y navegación. Todavía no es una versión de producción ni un AAB firmado. El contenido completo de los cursos, las misiones, los audios, Álex, el almacenamiento offline, autenticación/sincronización Supabase, privacidad y pruebas deben migrarse e integrarse por fases.

## Abrir
Abre la carpeta `android/` en Android Studio con Android SDK 36 y JDK 17. Gradle sincronizará los plugins y dependencias. Para generar un AAB de publicación, configura después la firma release en un keystore privado (nunca subirlo al repositorio) y ejecuta la tarea `bundleRelease`.

## Decisiones de seguridad
- No se incluyen claves Supabase ni secretos en el cliente.
- No se solicita permiso de micrófono en esta primera base.
- No hay anuncios ni analítica.
- La conexión de red queda declarada para futuras funciones de cuenta y sincronización.
