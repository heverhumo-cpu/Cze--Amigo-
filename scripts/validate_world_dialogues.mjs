import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
const source = readFileSync(resolve(root, "poland-world.js"), "utf8");
const startMarker = "const conversations=";
const start = source.indexOf(startMarker);
const end = source.indexOf("\n  const getTalkTurns=", start);
assert.ok(start >= 0 && end > start, "No se pudo leer el catálogo de conversaciones.");
const literal = source.slice(start + startMarker.length, end).trim().replace(/;$/, "");
const conversations = new Function("return (" + literal + ");")();
const manifest = JSON.parse(readFileSync(resolve(root, "assets/audio/manifest.json"), "utf8"));
let checked = 0;
const missing = [];
for (const [role, conversation] of Object.entries(conversations)) {
  for (const turn of conversation.turns) {
    for (const phrase of [turn.pl, ...turn.opts.map(option => option[0])]) {
      const key = role + "|" + phrase;
      const path = manifest[key];
      if (!path) { missing.push(key); continue; }
      const relative = path.replace(/^\.\//, "");
      if (!relative.startsWith("assets/audio/") || !existsSync(resolve(root, relative))) missing.push(key + " (archivo ausente)");
      else checked++;
    }
  }
}
assert.deepEqual(missing, [], "Faltan audios Piper de conversaciones: " + missing.slice(0, 10).join(" | "));
console.log("OK: " + checked + " frases y opciones de conversación tienen audio Piper y archivo WAV.");
