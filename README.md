# Cześć Amigo

Aplicación web progresiva para aprender polaco desde el español y practicar situaciones cotidianas en Polonia.

## Módulos existentes

- Cursos A0 y A1, evaluaciones y progreso académico.
- Misiones guiadas con audio y práctica oral cuando el navegador lo permite.
- Vocabulario, memoria espaciada, gramática y centro de práctica.
- Pasaporte, ciudades y cultura polaca.
- Progreso local, XP e insignias con protección contra recompensas duplicadas.

## Polonia interactiva

El módulo `poland-world.js` y su hoja `poland-world.css` añaden diez experiencias conectadas:

1. Exploración de diez lugares cotidianos.
2. Conversaciones ramificadas con dependientes, baristas, personal de estación, compañeros, vecinos, personal sanitario y funcionarios.
3. Constructor de frases.
4. Simulador de compras con precios didácticos ficticios.
5. Laboratorio de escucha con velocidades de voz ajustables.
6. Álbum visual de vocabulario.
7. Laboratorio contextual de los siete casos polacos.
8. Logros y reconocimientos académicos internos.
9. Historias breves con comprensión lectora.
10. Reto diario integrado con el identificador de recompensa diaria existente para evitar XP duplicados.

El módulo guarda su propio avance en `localStorage` bajo `cze-amigo-poland-world-v1`. No modifica los registros académicos A0/A1. La recompensa del reto diario reutiliza `eagle-daily-AAAA-MM-DD`, compartida con el reto diario del águila.

## Imágenes y licencias

La fotografía del encabezado de Polonia interactiva procede de Wikimedia Commons: **View of Gdańsk, towards Old Town**, de Gerda Arendt, licencia CC0 1.0. El crédito aparece sobre la fotografía y enlaza al archivo original. Los iconos del álbum son símbolos visuales, no fotografías de los objetos.

## Limitaciones conocidas

- La voz polaca depende de las voces instaladas en el navegador o dispositivo.
- El simulador de precios es didáctico; no representa precios actuales de tiendas.
- Los reconocimientos internos no son certificados oficiales de competencia lingüística.
- El progreso de este módulo se almacena localmente en el dispositivo y no se sincroniza entre dispositivos.
- La revisión de código no sustituye pruebas en navegadores y teléfonos reales.
