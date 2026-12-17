# Backend de conversaciones por voz

Este Worker crea sesiones WebRTC con GPT-Live 1.1. La clave de OpenAI permanece en Cloudflare y nunca se envía al navegador.

## Requisitos

- Una cuenta de Cloudflare Workers.
- Un proyecto de OpenAI API con acceso a GPT-Live 1.1 y facturación configurada.
- Wrangler (se puede ejecutar con `npx wrangler`).
- Una clave API guardada como secreto en Cloudflare; nunca en GitHub ni en el JavaScript del navegador.

## Configuración

1. Copia `wrangler.toml.example` como `wrangler.toml`.
2. Crea el espacio KV:

   ```bash
   npx wrangler kv namespace create AI_LIMITS
   ```

3. Sustituye el ID de ejemplo en `wrangler.toml` por el ID devuelto.
4. Guarda la clave API como secreto:

   ```bash
   npx wrangler secret put OPENAI_API_KEY
   ```

5. Despliega desde esta carpeta:

   ```bash
   npx wrangler deploy
   ```

6. Copia la URL `*.workers.dev` que indique Cloudflare y configúrala en `ai-config.js` del sitio, sin añadir `/api/live` al final.

## Límites iniciales y costes

- Máximo inicial: 2 inicios por minuto y 4 por día por dirección IP.
- La interfaz cierra cada sesión tras 5 minutos y también al abandonar la pantalla. Este límite de duración está en el cliente; no es un tope de facturación impuesto por OpenAI.
- El límite de KV es una protección básica por IP, no un tope de facturación garantizado. Para proteger el gasto, configura alertas y un límite de presupuesto en el proyecto de OpenAI.
- GPT-Live 1.1 se factura por duración: la tarifa publicada es de 0,05 USD por minuto activo y 0,02 USD por minuto en espera. La facturación de API es independiente de la suscripción de ChatGPT. Consulta siempre la tarifa vigente: https://platform.openai.com/pricing/

## Privacidad y seguridad

- La sesión se crea con `store: false`; Cześć Amigo no guarda las grabaciones ni el historial en su propio servidor.
- El navegador transmite el audio del micrófono al servicio de voz de OpenAI para mantener la conversación.
- El Worker acepta solicitudes solo desde el origen de GitHub Pages configurado.
- No se registran el audio, las transcripciones, el SDP ni la clave API.
- El límite KV por IP es orientativo y puede ser afectado por concurrencia o rotación de IP. No sustituye a los controles de gasto de OpenAI.

## Personajes

Anna, Marek, Kasia, Piotr, Zofia y Tomek tienen instrucciones y voces distintas. La selección de voz es fija al iniciar cada sesión. La pronunciación en polaco debe probarse con una cuenta API antes de considerar definitiva la voz asignada a cada personaje.
