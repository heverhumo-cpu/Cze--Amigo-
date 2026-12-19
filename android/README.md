# Cześć Amigo — Android nativo

Aplicación Android nativa en Kotlin + Jetpack Compose. No utiliza WebView ni envuelve la web existente.

## Identidad técnica
- Application ID: `com.heverhumo.cesciamigo`
- Namespace: `com.heverhumo.cesciamigo`
- Min SDK: 26
- Compile/Target SDK: 36
- Java: 17

## Funciones implementadas en el código
- Navegación nativa: Inicio, Misiones, Cursos, Pasaporte y Perfil.
- Mascota Álex e ilustraciones de las misiones empaquetadas en los builds de CI.
- Catálogo nativo de cursos A0, A1, A2, B1 y B2, extraído de las fuentes curriculares originales y validado antes de exportarlo.
- Seis unidades por nivel, tres lecciones por unidad; vocabulario, explicaciones, ejemplos y preguntas de práctica.
- Pronunciación mediante el motor de voz polaco instalado en Android (la disponibilidad y calidad dependen del dispositivo y de que tenga voz pl-PL).
- Misiones guiadas y pronunciación de expresiones.
- Persistencia local de XP y lecciones/misiones completadas con DataStore; una recompensa por contenido completado.

## Generación local
Antes de abrir o compilar el proyecto, desde la raíz del repositorio ejecuta:

```bash
node android/scripts/export-curriculum.mjs
node android/scripts/download-visual-assets.mjs
```

Esto genera el JSON del currículo en `android/app/src/main/assets/` y descarga las ilustraciones en `android/app/src/main/res/drawable-nodpi/`. GitHub Actions ejecuta ambos pasos automáticamente antes de compilar.

Abre `android/` en Android Studio con Android SDK 36 y JDK 17. Para CI se utiliza Gradle 8.13.

## Aún no declarar listo para producción
La migración del currículo y las pantallas iniciales está en marcha, pero antes de producción se deben verificar:
- Compilación y tests verdes, APK descargable e instalación en dispositivos físicos.
- Pruebas completas de navegación, respuestas, XP, reinicio, accesibilidad y modo avión.
- Sincronización de cuenta y progreso con Supabase (todavía no conectada en la app Android).
- Pasaporte interactivo completo, biblioteca de historias, repaso espaciado y funciones avanzadas de voz.
- Revisión legal de privacidad, tratamiento de datos, proveedores y políticas de Google Play.
- Keystore de carga privado, AAB firmado y pruebas de publicación en Play Console.

No hay anuncios ni analítica en la aplicación Android actual. No se solicita permiso de micrófono. La voz se reproduce con TextToSpeech del sistema; puede requerir instalar una voz polaca en el dispositivo.
