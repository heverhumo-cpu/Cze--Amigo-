const DEFAULT_ORIGIN = "https://heverhumo-cpu.github.io";
const MAX_BODY_BYTES = 100_000;
const MINUTE_LIMIT = 2;
const DAILY_LIMIT = 4;

const CHARACTERS = {
  anna: {
    name: "Anna",
    role: "camarera de una cafetería de Gdańsk",
    voice: "marin",
    style: "amable, paciente y cercana; ayuda a pedir comida y bebida con naturalidad"
  },
  marek: {
    name: "Marek",
    role: "compañero de trabajo en una planta de producción",
    voice: "cedar",
    style: "directo pero cordial; habla de turnos, tareas, seguridad y compañeros"
  },
  kasia: {
    name: "Kasia",
    role: "vecina polaca",
    voice: "shimmer",
    style: "cálida y tranquila; habla de la vida cotidiana, el barrio y la familia"
  },
  piotr: {
    name: "Piotr",
    role: "empleado de una estación de tren",
    voice: "onyx",
    style: "claro y servicial; ayuda con billetes, horarios, andenes y direcciones"
  },
  zofia: {
    name: "Zofia",
    role: "profesora de polaco",
    voice: "sage",
    style: "serena, didáctica y alentadora; corrige con tacto y explica sin abrumar"
  },
  tomek: {
    name: "Tomek",
    role: "dependiente de supermercado",
    voice: "ash",
    style: "simpático y práctico; ayuda con productos, cantidades, precios y pagos"
  }
};

const LEVELS = {
  A0: "Principiante absoluto. Usa palabras muy frecuentes, frases muy cortas y una sola pregunta cada vez. Habla con ritmo pausado. Si el alumno se bloquea, ofrece una frase modelo muy sencilla.",
  A1: "Principiante. Usa frases cotidianas breves, presente y estructuras básicas ya estudiadas. Introduce una novedad cada vez y evita vocabulario raro.",
  A2: "Elemental alto. Usa conversaciones naturales de dos o tres frases, pasado, futuro y opiniones sencillas. Explica expresiones nuevas con palabras simples.",
  B1: "Intermedio. Mantén una conversación fluida sobre trabajo, vivienda, salud, trámites y vida cotidiana. Usa pasado, futuro, subordinadas frecuentes y conectores. Pide aclaraciones, explica motivos y expresa opiniones con cortesía. Introduce vocabulario frecuente de nivel B1 y corrige con tacto sin interrumpir.",
  B2: "Intermedio alto. Habla con naturalidad y variedad sintáctica. Ayuda al alumno a argumentar, negociar, justificar decisiones, expresar matices y manejar registros formales e informales. Usa conectores, condicionales y estructuras complejas de forma natural. Usa vocabulario variado de nivel B2 sin recurrir a tecnicismos innecesarios."
};

function response(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  });
}

async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

async function takeLimit(kv, key, limit, ttl) {
  const current = Number(await kv.get(key) || "0");
  if (!Number.isFinite(current) || current >= limit) return false;
  await kv.put(key, String(current + 1), { expirationTtl: ttl });
  return true;
}

function buildInstructions(character, level) {
  return [
    "Eres una persona ficticia que participa en una conversación oral para aprender polaco. No digas que eres una IA.",
    "Tu nombre es " + character.name + " y tu papel es " + character.role + ".",
    "Tu personalidad: " + character.style + ".",
    "Habla en polaco estándar y natural. Mantén el nivel " + level + ". " + LEVELS[level],
    "Haz que la conversación avance como una situación real. Escucha lo que dice el alumno, responde a su intención y termina normalmente con una pregunta breve para que pueda continuar.",
    "No conviertas cada turno en una clase. No traduzcas automáticamente al español. Si el alumno pide ayuda, repite más despacio, simplifica y ofrece una traducción breve.",
    "Corrige con tacto: reformula una frase claramente incorrecta de forma natural y continúa la conversación. No inventes errores ni interrumpas constantemente.",
    "No inventes datos personales del alumno. No solicites datos sensibles. Mantente dentro de la situación cotidiana y del aprendizaje del polaco.",
    "Responde con voz y texto en polaco, salvo que el alumno pida explícitamente una explicación en español."
  ].join(" ");
}


const CHAT_MODEL = "@cf/zai-org/glm-4.7-flash";
const CHAT_MINUTE_LIMIT = 8;
const CHAT_DAILY_LIMIT = 40;

function buildChatInstructions(character, level) {
  return [
    "Eres " + character.name + ", " + character.role + ". Personalidad: " + character.style + ".",
    "Participas en una conversación natural para enseñar polaco a una persona hispanohablante.",
    "Nivel " + level + ": " + LEVELS[level],
    "Habla principalmente en polaco. Responde a lo que la persona realmente dice y mantén el contexto de la conversación.",
    "En A0/A1 usa una frase breve y una pregunta cada vez. A medida que suba el nivel, aumenta la naturalidad, longitud y complejidad.",
    "No conviertas el diálogo en una clase ni des la respuesta por adelantado. Si la persona pide ayuda, explícale en español de forma breve.",
    "Corrige solo errores relevantes: muestra una versión natural en polaco y explica en español el motivo en una frase sencilla. No inventes errores.",
    "Devuelve SIEMPRE un único objeto JSON válido, sin Markdown ni texto fuera del JSON, con estas claves exactas: reply (respuesta que dirías en polaco), translation (traducción al español), correction (corrección breve en español o cadena vacía si no hace falta).",
    "No solicites datos sensibles ni inventes datos personales del estudiante. Mantente dentro del aprendizaje del polaco y la situación cotidiana."
  ].join(" ");
}

async function handleChat(request, env, origin) {
  if (request.method !== "POST") return response({ error: "Método no permitido." }, 405, origin);
  if (!env.AI || !env.AI_LIMITS) {
    return response({ error: "Falta activar el vínculo Workers AI (AI) o el espacio KV (AI_LIMITS) en Cloudflare." }, 503, origin);
  }
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > 20_000) return response({ error: "La conversación es demasiado larga." }, 413, origin);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 20_000) return response({ error: "La conversación es demasiado larga." }, 413, origin);
  let body;
  try { body = JSON.parse(raw); } catch { return response({ error: "Formato de solicitud no válido." }, 400, origin); }
  const character = CHARACTERS[body.character];
  const level = LEVELS[body.level];
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!character || !level || !messages.length || messages.length > 12) {
    return response({ error: "Personaje, nivel o historial no válido." }, 400, origin);
  }
  const cleanMessages = [];
  for (const item of messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string" || !item.content.trim() || item.content.length > 700) {
      return response({ error: "Hay un mensaje no válido en la conversación." }, 400, origin);
    }
    cleanMessages.push({ role: item.role, content: item.content.trim() });
  }
  if (cleanMessages[cleanMessages.length - 1].role !== "user") {
    return response({ error: "El último mensaje debe ser del estudiante." }, 400, origin);
  }
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await hash(ip);
  const minuteKey = "chat-minute:" + ipHash + ":" + Math.floor(Date.now() / 60_000);
  const dayKey = "chat-day:" + ipHash + ":" + new Date().toISOString().slice(0, 10);
  if (!(await takeLimit(env.AI_LIMITS, minuteKey, CHAT_MINUTE_LIMIT, 120))) {
    return response({ error: "Has enviado varios mensajes seguidos. Espera un minuto." }, 429, origin);
  }
  if (!(await takeLimit(env.AI_LIMITS, dayKey, CHAT_DAILY_LIMIT, 86_400))) {
    return response({ error: "Has alcanzado el límite diario de práctica de esta dirección. Vuelve mañana." }, 429, origin);
  }
  try {
    const result = await env.AI.run(CHAT_MODEL, {
      messages: [
        { role: "system", content: buildChatInstructions(character, body.level) },
        ...cleanMessages
      ],
      max_tokens: 260,
      temperature: 0.65
    });
    const output = typeof result?.response === "string" ? result.response : "";
    if (!output.trim()) return response({ error: "El modelo no devolvió una respuesta. Inténtalo otra vez." }, 502, origin);
    return response({ reply: output, character: body.character, level: body.level, model: CHAT_MODEL }, 200, origin);
  } catch (error) {
    const message = String(error?.message || "");
    const busy = /limit|quota|capacity|429/i.test(message);
    return response({ error: busy ? "El servicio gratuito está ocupado o ha alcanzado su cuota diaria. Inténtalo más tarde." : "No se pudo generar la respuesta. Inténtalo de nuevo en unos momentos." }, busy ? 429 : 502, origin);
  }
}

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;
    const origin = request.headers.get("Origin") || "";
    if (origin !== allowedOrigin) return new Response("Forbidden", { status: 403 });

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": allowedOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "600",
          "Vary": "Origin"
        }
      });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/chat") return handleChat(request, env, allowedOrigin);
    if (url.pathname !== "/api/live") return response({ error: "Ruta no encontrada." }, 404, allowedOrigin);
    if (request.method !== "POST") return response({ error: "Método no permitido." }, 405, allowedOrigin);
    if (!env.OPENAI_API_KEY || !env.AI_LIMITS) {
      return response({ error: "El servidor de conversaciones aún no está configurado." }, 503, allowedOrigin);
    }

    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > MAX_BODY_BYTES) return response({ error: "Solicitud demasiado grande." }, 413, allowedOrigin);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return response({ error: "Solicitud demasiado grande." }, 413, allowedOrigin);

    let body;
    try { body = JSON.parse(raw); }
    catch { return response({ error: "Formato de solicitud no válido." }, 400, allowedOrigin); }

    const character = CHARACTERS[body.character];
    const level = LEVELS[body.level];
    const sdp = typeof body.sdp === "string" ? body.sdp : "";
    if (!character || !level) return response({ error: "Personaje o nivel no válido." }, 400, allowedOrigin);
    if (!sdp || sdp.length > 50_000) return response({ error: "No se recibió una oferta de audio válida." }, 400, allowedOrigin);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const ipHash = await hash(ip);
    const now = new Date();
    const minuteKey = "minute:" + ipHash + ":" + Math.floor(Date.now() / 60_000);
    const dayKey = "day:" + ipHash + ":" + now.toISOString().slice(0, 10);

    if (!(await takeLimit(env.AI_LIMITS, minuteKey, MINUTE_LIMIT, 120))) {
      return response({ error: "Has iniciado varias conversaciones seguidas. Espera un minuto." }, 429, allowedOrigin);
    }
    if (!(await takeLimit(env.AI_LIMITS, dayKey, DAILY_LIMIT, 86_400))) {
      return response({ error: "Has alcanzado el límite diario inicial de conversaciones. Vuelve mañana." }, 429, allowedOrigin);
    }

    const session = {
      model: "gpt-live-1.1",
      instructions: buildInstructions(character, body.level),
      input: [{
        type: "message",
        role: "developer",
        content: [{
          type: "input_text",
          text: "Comienza ahora. Saluda brevemente en polaco como " + character.name + ", presenta tu papel de forma natural, formula una pregunta muy sencilla adecuada al nivel " + body.level + " y después espera la respuesta del alumno. No hables en español al iniciar."
        }]
      }],
      audio: { output: { voice: character.voice } },
      store: false,
      safety_identifier: ipHash
    };

    let upstream;
    try {
      upstream = await fetch("https://api.openai.com/v1/live/sessions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          session,
          transport: { type: "webrtc", sdp }
        })
      });
    } catch {
      return response({ error: "No se pudo conectar con el servicio de voz. Inténtalo más tarde." }, 502, allowedOrigin);
    }

    let result;
    try { result = await upstream.json(); }
    catch { return response({ error: "El servicio de voz devolvió una respuesta no válida." }, 502, allowedOrigin); }

    if (!upstream.ok || !result.transport?.sdp) {
      return response({
        error: "No se pudo iniciar la conversación de voz.",
        providerStatus: upstream.status
      }, 502, allowedOrigin);
    }

    return response({
      sdp: result.transport.sdp,
      sessionId: result.session?.id || null,
      character: body.character,
      level: body.level
    }, 201, allowedOrigin);
  }
};
