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

const curriculumSource = await readFile(new URL("../script.js", import.meta.url), "utf8");
const helperStart = curriculumSource.indexOf("function findGrowthQuestionWord(");
const helperEnd = curriculumSource.indexOf("\nfunction answerA0Question", helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, "El detector de palabras debe estar presente en el motor académico.");
const findGrowthQuestionWord = new Function(
  curriculumSource.slice(helperStart, helperEnd) + "\nreturn findGrowthQuestionWord;"
)();
const sampleUnits = [{
  lessons: [{
    vocabulary: [
      { id: "a1-word-mam-na-imie", word: "Mam na imię", meaning: "Me llamo" },
      { id: "a1-word-mieszkam-w", word: "Mieszkam w", meaning: "Vivo en" }
    ]
  }]
}];
assert.equal(
  findGrowthQuestionWord({
    question: "¿Cómo dices «Me llamo Sofía»?",
    options: ["Jestem Sofía.", "Mam na imię Sofía.", "Mieszkam Sofía."],
    correct: 1,
    explanation: "Mam na imię es una forma habitual de decir tu nombre."
  }, sampleUnits)?.id,
  "a1-word-mam-na-imie",
  "Debe vincular una respuesta polaca con su ficha de vocabulario."
);
assert.equal(
  findGrowthQuestionWord({
    question: "¿Qué significa «Mieszkam w Polsce»?",
    options: ["Trabajo en Polonia.", "Soy de Polonia.", "Vivo en Polonia."],
    correct: 2,
    explanation: "Mieszkam significa vivo y w Polsce significa en Polonia."
  }, sampleUnits)?.id,
  "a1-word-mieszkam-w",
  "Debe detectar la expresión polaca mencionada en la pregunta."
);
assert.equal(
  findGrowthQuestionWord({
    question: "¿Cuál es la respuesta correcta?",
    options: ["Sí.", "No.", "Quizá."],
    correct: 0,
    explanation: "Elige la respuesta."
  }, sampleUnits),
  null,
  "No debe asignar una palabra cuando no existe una coincidencia segura."
);
console.log("OK: el motor A0/A1 vincula fallos con palabras sin asignaciones ambiguas.");
