# Internacionalización — plan técnico y de contenido

## Objetivo
Mantener el español como idioma de enseñanza y hacer que la aplicación sea cómoda para hispanohablantes de Latinoamérica y Europa. El polaco sigue siendo el idioma objetivo.

## Decisiones de producto
- Idioma inicial: español.
- Preparar variantes de interfaz es-419 y es-ES sin duplicar la lógica de los cursos.
- No traducir ni alterar las frases polacas, audios, ejemplos gramaticales ni respuestas de evaluación sin revisión lingüística.
- Preferencias regionales: formato de fecha, hora, números y separadores mediante Intl del navegador.
- No convertir monedas ni mostrar precios reales donde los ejemplos son ficticios.
- Explicar expresiones administrativas como ejemplos educativos y advertir que los requisitos oficiales pueden cambiar.
- Zona horaria: usar la del dispositivo para presentación; usar UTC en registros técnicos cuando proceda.
- Accesibilidad: contraste, foco visible, teclado, etiquetas y tamaño táctil.

## Implementación por etapas
1. Inventariar textos literales en HTML/JS/CSS y clasificar contenido de curso frente a interfaz.
2. Extraer textos de interfaz a catálogos JSON con claves estables.
3. Añadir selector de idioma en perfil/configuración y persistir preferencia sin datos innecesarios.
4. Crear es-ES y es-419 con revisión humana; conservar español neutral donde no haga falta variante.
5. Probar textos largos, navegación móvil, lectores de pantalla y formatos regionales.
6. Añadir pruebas que detecten claves ausentes y texto sin traducir.

## No hacer
- No traducir automáticamente la gramática polaca.
- No inferir país por IP para seleccionar idioma o precio.
- No asumir que el usuario reside en Polonia por aprender polaco.
- No usar símbolos monetarios o normativas locales como si fueran universales.
