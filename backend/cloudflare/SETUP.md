# Activar conversaciones con IA gratuita

El módulo de conversación usa Cloudflare Workers AI con el modelo `@cf/zai-org/glm-4.7-flash`. Cloudflare publica una asignación gratuita de 10.000 Neurons al día para Workers AI en el plan Free. Es una cuota compartida por la cuenta de Cloudflare, no una cantidad garantizada por estudiante. La disponibilidad y el consumo dependen del tamaño de cada petición y de la cuota vigente.

## 1. Crear el Worker

1. Entra en https://dash.cloudflare.com/ y crea una cuenta gratuita si aún no tienes una.
2. Abre **Workers & Pages** y crea una aplicación Worker.
3. Ponle un nombre, por ejemplo `cze-amigo-ai`.
4. En el editor del Worker sustituye el código de ejemplo por el contenido completo de `backend/cloudflare/worker.mjs` de este repositorio y guarda.

## 2. Activar los dos vínculos

En la configuración del Worker, abre **Bindings**:

- Añade **Workers AI** con el nombre de variable exactamente `AI`.
- Crea un espacio **KV namespace** con jurisdicción **EU** (jurisdiction `eu`), por ejemplo `CZE_AMIGO_AI_LIMITS_EU`, y vincúlalo con el nombre de variable exactamente `AI_LIMITS`. La jurisdicción solo puede elegirse al crear el namespace. En producción, verifica que el binding `AI_LIMITS` apunta al namespace europeo; no elimines namespaces anteriores hasta comprobar que ya no se usan.

El Worker usa KV para aplicar límites por dirección IP: ocho mensajes por minuto y cuarenta por día. Son topes de protección de esta aplicación, no una promesa de disponibilidad de Cloudflare.

## 3. Configurar el origen permitido

En **Settings → Variables and Secrets**, crea una variable de texto:

- Nombre: `ALLOWED_ORIGIN`
- Valor: `https://heverhumo-cpu.github.io`

No añadas una clave de OpenAI ni otra clave de proveedor. Esta versión de chat utiliza el vínculo Workers AI y no necesita una clave API privada.

Guarda y despliega el Worker. Copia la URL pública que Cloudflare le asigne, por ejemplo `https://cze-amigo-ai.tu-cuenta.workers.dev`.

## 4. Conectar Cześć Amigo

En GitHub abre `ai-config.js` y sustituye la cadena vacía de `window.CZE_AMIGO_AI_ENDPOINT` por la URL real del Worker, sin añadir `/api/chat` al final. Guarda el cambio.

La aplicación llamará a `/api/chat` automáticamente. Después espera a que GitHub Pages publique la actualización y recarga la web.

## 5. Comprobar

- Abre **Cursos → Conversaciones**.
- Selecciona un personaje y un nivel.
- Marca la casilla de consentimiento.
- Envía un mensaje breve, por ejemplo: `Dzień dobry, poproszę kawę.`
- Comprueba que recibes una respuesta en polaco, traducción al español y corrección si corresponde.

Si aparece un error 503, revisa los vínculos `AI` y `AI_LIMITS`. Si aparece 403, comprueba que `ALLOWED_ORIGIN` coincida exactamente con el origen indicado. Si aparece 429, se ha alcanzado un límite de uso o cuota.

## Privacidad y límites

Los mensajes escritos se envían a Cloudflare Workers AI para generar respuestas. El chat no guarda el historial en una cuenta ni en el almacenamiento local: permanece en memoria mientras la pantalla está abierta. No se envía audio; el botón de lectura utiliza la voz polaca que tenga el navegador. No escribas contraseñas, documentos ni información sensible.

La cuota gratuita de Workers AI puede cambiar y se comparte con otros usos de la misma cuenta. Al agotarse, las conversaciones se detendrán hasta que se restablezca la cuota o se active un plan de pago. La aplicación no debe activar facturación automática para esta función.


## Ruta de voz en vivo heredada (revisión pendiente)

El archivo actual del Worker también contiene una ruta separada `POST /api/live`. Esta ruta no forma parte del flujo de chat de texto descrito arriba: exige el secreto `OPENAI_API_KEY`, recibe una oferta SDP para WebRTC y solicita una sesión de voz remota. No la habilites ni la anuncies como función disponible hasta verificar que existe un cliente activo en el frontend, configurar y probar el consentimiento de micrófono, actualizar la política de privacidad y revisar los términos del proveedor. Si se decide mantenerla, `OPENAI_API_KEY` debe guardarse exclusivamente como secreto del Worker, nunca en el repositorio ni en el navegador. Si no se utiliza, planificar su retirada para reducir superficie de ataque y confusión documental.
