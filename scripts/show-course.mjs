// show-course.mjs — muestra en consola la estructura del curso generada (shared/course-data.js)
//   node scripts/show-course.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(base, "shared", "course-data.js"), "utf8");
const C = JSON.parse(src.match(/window\.SX_COURSE = (\{[\s\S]*?\});\n/)[1]);
for (const w of C.weeks) {
  console.log("\nSemana " + w.n + " — " + w.title + " (" + Math.round((w.minutes / 60) * 10) / 10 + " h)");
  for (const id of w.activities) {
    const a = C.activities.find((x) => x.id === id);
    const chk = a.check && a.check.ids ? "  [repaso: " + a.check.ids.length + " preg]" : a.check && a.check.pool ? "  [pool " + a.check.pool + "]" : a.check && a.check.vocab ? "  [vocab]" : a.check && a.check.objs ? "  [objs " + a.check.objs.join(",") + "]" : "";
    console.log("   " + a.type.padEnd(8) + String(a.minutes).padStart(4) + " min  " + a.title.slice(0, 74) + chk);
  }
}
console.log("\nTOTAL: " + C.activities.length + " actividades · " + Math.round(C.totalMin / 60) + " h");
