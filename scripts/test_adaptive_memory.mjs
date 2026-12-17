import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const code = await readFile(new URL("../learning-expansion.js", import.meta.url), "utf8");
const store = new Map();
const learnedWords = [];
const context = {
  window: {
    addEventListener() {},
    CzeAmigoProgress: {
      getSnapshot() { return { learnedWords: [...learnedWords] }; },
      registerWord(id, word) {
        if (!learnedWords.some(item => item.id === id)) learnedWords.push({ id, word, date: new Date().toISOString().slice(0, 10) });
        return true;
      }
    },
    CzeAmigoA0: { getVocabularyCatalog: () => [{ id: "test-word-1", word: "praca", meaning: "trabajo", pronunciation: "PRÁ-tsa" }] },
    CzeAmigoA1: { getVocabularyCatalog: () => [] },
    CzeAmigoA2: { getVocabularyCatalog: () => [] },
    CzeAmigoB1: { getVocabularyCatalog: () => [] },
    CzeAmigoB2: { getVocabularyCatalog: () => [] }
  },
  document: {
    readyState: "complete",
    body: {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  },
  location: { hash: "" },
  localStorage: {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); }
  },
  MutationObserver: class { observe() {} },
  console
};
vm.runInNewContext(code, context);
const growth = context.window.CzeAmigoGrowth;
assert.ok(growth, "El sistema de memoria debe inicializarse.");

assert.equal(growth.recordMistake("test-word-1", "praca", "pronunciation"), true);
let snapshot = growth.getMemorySnapshot();
assert.equal(snapshot.cards, 1);
assert.equal(snapshot.due, 1);
assert.equal(snapshot.mistakes, 1);
assert.equal(snapshot.focusWords, 1);
assert.equal(learnedWords.length, 1, "La palabra fallada se incorpora a la colección.");

growth.recordCorrect("test-word-1");
snapshot = growth.getMemorySnapshot();
assert.equal(snapshot.focusWords, 1, "Un acierto aislado no elimina la prioridad.");
growth.recordCorrect("test-word-1");
snapshot = growth.getMemorySnapshot();
assert.equal(snapshot.focusWords, 0, "Dos aciertos consecutivos reducen una prioridad.");

growth.recordMistake("test-word-1", "praca", "exercise");
snapshot = growth.getMemorySnapshot();
assert.equal(snapshot.mistakes, 2);
assert.equal(snapshot.focusWords, 1);
console.log("OK: los errores se guardan, entran en repaso y dos aciertos consecutivos reducen la prioridad.");
