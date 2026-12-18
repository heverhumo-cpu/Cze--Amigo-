import assert from "node:assert/strict";
import worker from "../backend/cloudflare/worker.mjs";
import { readFile } from "node:fs/promises";

const store = new Map();
const kv = {
  async get(key) { return store.get(key) ?? null; },
  async put(key, value) { store.set(key, value); }
};
let upstreamMode = "success";
let lastUpstreamBody = null;
let lastAIRequest = null;
const originalFetch = globalThis.fetch;

globalThis.fetch = async (url, options) => {
  assert.equal(url, "https://api.openai.com/v1/live/sessions");
  assert.match(options.headers.Authorization, /^Bearer test-secret$/);
  lastUpstreamBody = JSON.parse(options.body);
  if (upstreamMode === "failure") return new Response(JSON.stringify({ error: { message: "provider failure" } }), { status: 401 });
  return new Response(JSON.stringify({
    session: { id: "live_test_session" },
    transport: { type: "webrtc", sdp: "v=0\\r\\nanswer-sdp" }
  }), { status: 201, headers: { "Content-Type": "application/json" } });
};

function makeRequest({ ip = "192.0.2.10", origin = "https://heverhumo-cpu.github.io", body = {}, method = "POST", path = "/api/live" } = {}) {
  return new Request("https://worker.example" + path, {
    method,
    headers: {
      Origin: origin,
      "CF-Connecting-IP": ip,
      "Content-Type": "application/json"
    },
    body: method === "POST" ? JSON.stringify(body) : undefined
  });
}

const env = { OPENAI_API_KEY: "test-secret", AI_LIMITS: kv, ALLOWED_ORIGIN: "https://heverhumo-cpu.github.io", AI: { async run(model, options) { lastAIRequest = { model, options }; return { response: JSON.stringify({ reply: "Dzień dobry! Co podać?", translation: "¡Buenos días! ¿Qué desea?", correction: "" }) }; } } };

try {
  const success = await worker.fetch(makeRequest({
    body: { character: "anna", level: "A0", sdp: "v=0\\r\\noffer-sdp" }
  }), env);
  assert.equal(success.status, 201);
  assert.equal(success.headers.get("Access-Control-Allow-Origin"), env.ALLOWED_ORIGIN);
  const payload = await success.json();
  assert.equal(payload.sdp, "v=0\\r\\nanswer-sdp");
  assert.equal(payload.sessionId, "live_test_session");
  assert.equal(lastUpstreamBody.session.model, "gpt-live-1.1");
  assert.equal(lastUpstreamBody.session.store, false);
  assert.equal(lastUpstreamBody.session.audio.output.voice, "marin");
  assert.match(lastUpstreamBody.session.instructions, /Anna/);
  assert.equal(lastUpstreamBody.transport.type, "webrtc");

  const intermediate = await worker.fetch(makeRequest({
    ip: "192.0.2.20",
    body: { character: "marek", level: "B1", sdp: "offer" }
  }), env);
  assert.equal(intermediate.status, 201);
  assert.match(lastUpstreamBody.session.instructions, /nivel B1/i);
  assert.match(lastUpstreamBody.session.instructions, /Intermedio/);

  const advanced = await worker.fetch(makeRequest({
    ip: "192.0.2.21",
    body: { character: "zofia", level: "B2", sdp: "offer" }
  }), env);
  assert.equal(advanced.status, 201);
  assert.match(lastUpstreamBody.session.instructions, /nivel B2/i);
  assert.match(lastUpstreamBody.session.instructions, /Intermedio alto/);

  const chat = await worker.fetch(makeRequest({
    ip: "192.0.2.30", path: "/api/chat",
    body: { character: "anna", level: "A0", messages: [{ role: "user", content: "Dzień dobry." }] }
  }), env);
  assert.equal(chat.status, 200);
  const chatPayload = await chat.json();
  assert.equal(chatPayload.model, "@cf/zai-org/glm-4.7-flash");
  const chatResult = JSON.parse(chatPayload.reply);
  assert.equal(chatResult.reply, "Dzień dobry! Co podać?");
  assert.equal(lastAIRequest.model, "@cf/zai-org/glm-4.7-flash");
  assert.match(lastAIRequest.options.messages[0].content, /Principiante absoluto/);
  assert.equal(lastAIRequest.options.messages.at(-1).content, "Dzień dobry.");

  const chatContext = await worker.fetch(makeRequest({
    ip: "192.0.2.31", path: "/api/chat",
    body: { character: "marek", level: "B1", messages: [
      { role: "user", content: "Cześć, pracuję na popołudniową zmianę." },
      { role: "assistant", content: "Rozumiem. O której zaczynasz?" },
      { role: "user", content: "Zaczynam o dwunastej." }
    ] }
  }), env);
  assert.equal(chatContext.status, 200);
  assert.match(lastAIRequest.options.messages[0].content, /Intermedio/);
  assert.equal(lastAIRequest.options.messages.length, 4);

  const invalidChat = await worker.fetch(makeRequest({
    ip: "192.0.2.32", path: "/api/chat",
    body: { character: "unknown", level: "A0", messages: [{ role: "user", content: "Hola" }] }
  }), env);
  assert.equal(invalidChat.status, 400);

  for (let n = 0; n < 8; n++) {
    const limited = await worker.fetch(makeRequest({
      ip: "192.0.2.33", path: "/api/chat",
      body: { character: "anna", level: "A0", messages: [{ role: "user", content: "Cześć." }] }
    }), env);
    assert.equal(limited.status, 200);
  }
  const rateLimited = await worker.fetch(makeRequest({
    ip: "192.0.2.33", path: "/api/chat",
    body: { character: "anna", level: "A0", messages: [{ role: "user", content: "Jeszcze raz." }] }
  }), env);
  assert.equal(rateLimited.status, 429);

  const chatWithoutBinding = await worker.fetch(makeRequest({
    ip: "192.0.2.34", path: "/api/chat",
    body: { character: "anna", level: "A0", messages: [{ role: "user", content: "Cześć." }] }
  }), { AI_LIMITS: kv, ALLOWED_ORIGIN: env.ALLOWED_ORIGIN });
  assert.equal(chatWithoutBinding.status, 503);

  const frontend = await readFile(new URL("../ai-conversations.js", import.meta.url), "utf8");
  assert.ok(frontend.includes('levels=["A0","A1","A2","B1","B2"]'));
  assert.ok(frontend.includes('endpoint+"/api/chat"'));
  assert.equal(frontend.includes('"/api/live"'), false);
  assert.match(frontend, /let selectedLevel="A0"/);
  assert.match(frontend, /selectedLevel=event.target.value/);

  const second = await worker.fetch(makeRequest({
    body: { character: "anna", level: "A0", sdp: "offer" }
  }), env);
  assert.equal(second.status, 201);
  const third = await worker.fetch(makeRequest({
    body: { character: "anna", level: "A0", sdp: "offer" }
  }), env);
  assert.equal(third.status, 429);

  const blockedOrigin = await worker.fetch(makeRequest({
    origin: "https://example.com",
    body: { character: "anna", level: "A0", sdp: "offer" }
  }), env);
  assert.equal(blockedOrigin.status, 403);

  const options = await worker.fetch(makeRequest({ method: "OPTIONS" }), env);
  assert.equal(options.status, 204);

  const missingKey = await worker.fetch(makeRequest({
    ip: "192.0.2.11",
    body: { character: "anna", level: "A0", sdp: "offer" }
  }), { AI_LIMITS: kv, ALLOWED_ORIGIN: env.ALLOWED_ORIGIN });
  assert.equal(missingKey.status, 503);

  const invalidCharacter = await worker.fetch(makeRequest({
    ip: "192.0.2.12",
    body: { character: "unknown", level: "A0", sdp: "offer" }
  }), env);
  assert.equal(invalidCharacter.status, 400);
  const invalidLevel = await worker.fetch(makeRequest({
    ip: "192.0.2.22",
    body: { character: "anna", level: "C1", sdp: "offer" }
  }), env);
  assert.equal(invalidLevel.status, 400);

  upstreamMode = "failure";
  const providerFailure = await worker.fetch(makeRequest({
    ip: "192.0.2.13",
    body: { character: "marek", level: "A1", sdp: "offer" }
  }), env);
  assert.equal(providerFailure.status, 502);

  console.log("OK: chat Cloudflare Workers AI, contexto, niveles, límites, CORS y backend de voz heredado.");
} finally {
  globalThis.fetch = originalFetch;
}
