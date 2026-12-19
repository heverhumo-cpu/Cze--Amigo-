# Estado de migración a Android nativo

## Hecho en la primera entrega
- Proyecto Android separado en `android/`.
- Kotlin + Jetpack Compose; sin WebView.
- Identificador: `com.heverhumo.cesciamigo`.
- SDK de compilación y destino configurados en API 36; mínimo API 26.
- Navegación base de cinco secciones.
- Primera unidad A0 de saludos como contenido tipado nativo.
- Persistencia local inicial con DataStore para XP y lecciones completadas.
- Pruebas unitarias básicas de integridad del contenido A0.

## Pendiente antes de considerar la app funcional completa
1. Migrar y validar todo el contenido A0–B2, no solo el ejemplo A0 inicial.
2. Portar las misiones y su lógica de XP sin recompensas duplicadas.
3. Migrar los audios e imágenes con sus licencias, atribuciones y rutas locales.
4. Implementar el pasaporte interactivo, historias, vocabulario, gramática y repaso espaciado.
5. Conectar Supabase Auth y sincronización sin exponer claves privilegiadas.
6. Implementar exportación y eliminación de cuenta/datos, política de privacidad y formulario Data safety.
7. Añadir pruebas de interfaz, accesibilidad, rendimiento, modo sin conexión y dispositivos reales.
8. Configurar firma de lanzamiento en un entorno seguro, generar AAB y validar en Play Console.

## Importante
El repositorio todavía no contiene un Gradle Wrapper ni se ha ejecutado una compilación Android en un entorno con Android SDK. Por tanto, esta entrega es el código fuente inicial, no un APK/AAB verificado ni una versión lista para publicar.
