import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");
function extract(source, startMarker, endMarker, variableName, file) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error(file + ": falta " + startMarker);
  const end = source.indexOf(endMarker, start);
  if (end < 0) throw new Error(file + ": falta " + endMarker);
  const snippet = source.slice(start, end);
  return vm.runInNewContext("(()=>{" + snippet + ";return " + variableName + ";})()", { document: null });
}
const central = read("script.js");
const a2Source = read("a2-course.js");
const b1b2Source = read("b1-b2-courses.js");
const courses = {
  A0: extract(central, "const A0V =", "const a0Container =", "A0_UNITS", "script.js"),
  A1: extract(central, 'const A1_STORAGE_KEY =', "const A1_ROADMAP =", "A1_UNITS", "script.js"),
  A2: extract(a2Source, 'const KEY="cze-amigo-a2-learning-v1"', "const empty=", "UNITS", "a2-course.js"),
  B1: extract(b1b2Source, "const V=", "function installCourse", "B1_UNITS", "b1-b2-courses.js"),
  B2: extract(b1b2Source, "const V=", "function installCourse", "B2_UNITS", "b1-b2-courses.js")
};
for (const [level, units] of Object.entries(courses)) {
  if (!Array.isArray(units) || units.length !== 6) throw new Error(level + ": estructura inesperada");
  for (const unit of units) {
    if (!Array.isArray(unit.lessons) || unit.lessons.length !== 3) throw new Error(level + "/" + unit.id + ": lecciones incompletas");
    for (const lesson of unit.lessons) {
      if (!lesson.title || !lesson.objective || !lesson.explanation || !Array.isArray(lesson.questions) || lesson.questions.length !== 3) {
        throw new Error(level + "/" + lesson.id + ": contenido incompleto");
      }
    }
  }
}
const target = path.join(root, "android/app/src/main/assets");
fs.mkdirSync(target, { recursive: true });
fs.writeFileSync(path.join(target, "curriculum.json"), JSON.stringify(courses), "utf8");
console.log("Currículo nativo exportado: " + Object.entries(courses).map(([k,v]) => k + "=" + v.length + " unidades").join(", "));
