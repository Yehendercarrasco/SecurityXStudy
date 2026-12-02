/**
 * validate-content.mjs — Valida bancos de preguntas, glosarios, labs y markdown del kit.
 *
 *   node scripts/validate-content.mjs            -> valida todo
 *   node scripts/validate-content.mjs w05        -> banco/glosario w05 + markdown de semana-05 + todos los labs
 *   node scripts/validate-content.mjs w08b       -> banco/glosario w08b + markdown de semana-08
 *
 * Sale con código 1 si hay errores (los avisos no bloquean).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OBJECTIVES = new Set([
  "1.1", "1.2", "1.3", "1.4", "1.5",
  "2.1", "2.2", "2.3", "2.4", "2.5", "2.6",
  "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8",
  "4.1", "4.2", "4.3", "4.4",
]);
const CALLOUT_TYPES = new Set(["ANALOGY", "HOW", "WHY", "EXAM", "TRAP", "MYTH", "TIP", "REAL", "KEY", "REMEMBER", "NOTE", "STEPS", "QUIZ"]);

let errors = 0;
let warnings = 0;
const err = (where, msg) => { errors++; console.log("  ✗ ERROR [" + where + "] " + msg); };
const warn = (where, msg) => { warnings++; console.log("  ! aviso [" + where + "] " + msg); };
const isStr = (s) => typeof s === "string" && s.trim().length > 0;

const arg = (process.argv[2] || "all").toLowerCase();

async function importFresh(file) {
  return import(pathToFileURL(file).href + "?t=" + Date.now());
}

/* ----------------------------------------------------------- banks */
function checkItem(q, where, ctx) {
  const w = where + " " + (q && q.id ? q.id : "(sin id)");
  if (!q || typeof q !== "object") return err(where, "elemento no es un objeto");
  if (ctx.pool) {
    // pools de repaso (scripts/checks): id "<pool>-NN", sin obj
    if (!isStr(q.id) || !/^[a-z0-9]+-\d{2,3}$/.test(q.id)) err(w, "id inválido (formato " + ctx.pool + "-01)");
    if (q.obj) warn(w, "los pools de repaso no llevan obj");
  } else {
    if (!isStr(q.id) || !/^[1-4]\.[1-8]-\d{2,3}$/.test(q.id)) err(w, "id inválido (formato 2.4-07)");
    if (!OBJECTIVES.has(q.obj)) err(w, "obj inválido: " + q.obj);
    if (q.id && q.obj && !q.id.startsWith(q.obj + "-")) warn(w, "el id no empieza por el objetivo " + q.obj);
  }
  if (ctx.ids.has(q.id)) err(w, "id duplicado (también en " + ctx.ids.get(q.id) + ")");
  ctx.ids.set(q.id, where);
  if (![1, 2, 3].includes(q.diff)) err(w, "diff debe ser 1, 2 o 3");
  if (!isStr(q.stem)) err(w, "stem vacío");
  if (!isStr(q.stem_es)) err(w, "stem_es vacío");
  if (!isStr(q.explanation)) err(w, "explanation vacía");
  if (/select two|choose two|select three|choose three/i.test(q.stem || "")) warn(w, "no escribas '(Select TWO.)' en el stem: lo añade el motor");
  const absurd = /all of the above|none of the above/i;
  switch (q.type) {
    case "single":
    case "multi": {
      if (!Array.isArray(q.choices)) { err(w, "choices no es array"); break; }
      if (q.type === "single" && (q.choices.length < 4 || q.choices.length > 5)) err(w, "single necesita 4-5 opciones");
      if (q.type === "multi" && (q.choices.length < 4 || q.choices.length > 7)) err(w, "multi necesita 5-6 opciones");
      q.choices.forEach((c, i) => {
        if (!isStr(c)) err(w, "opción " + i + " vacía");
        if (absurd.test(c)) err(w, "prohibido 'All/None of the above'");
      });
      if (new Set(q.choices.map((c) => String(c).trim().toLowerCase())).size !== q.choices.length) err(w, "opciones repetidas");
      if (!Array.isArray(q.rationale) || q.rationale.length !== q.choices.length) err(w, "rationale debe tener una entrada por opción");
      else q.rationale.forEach((r, i) => { if (!isStr(r)) err(w, "rationale " + i + " vacío"); if (/^\s*(in)?correct[ao]?\s*[:.-]/i.test(r)) warn(w, "rationale " + i + " empieza por Correcta/Incorrecta (el motor ya lo indica)"); });
      if (q.type === "single") {
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) err(w, "answer fuera de rango");
        else {
          ctx.positions[q.answer] = (ctx.positions[q.answer] || 0) + 1;
          const lens = q.choices.map((c) => String(c).length);
          if (lens[q.answer] === Math.max(...lens)) ctx.longestCorrect++;
          ctx.singles++;
        }
      } else {
        if (!Array.isArray(q.answer) || q.answer.length < 2 || q.answer.length > 3) err(w, "multi: answer debe ser array de 2-3 índices");
        else if (new Set(q.answer).size !== q.answer.length || q.answer.some((a) => !Number.isInteger(a) || a < 0 || a >= q.choices.length)) err(w, "multi: índices inválidos");
      }
      break;
    }
    case "order":
      if (!Array.isArray(q.items) || q.items.length < 3 || q.items.length > 9) err(w, "order necesita 3-9 items");
      else if (q.items.some((x) => !isStr(x))) err(w, "order: item vacío");
      break;
    case "match":
      if (!Array.isArray(q.pairs) || q.pairs.length < 3 || q.pairs.length > 9) err(w, "match necesita 3-9 pares");
      else if (q.pairs.some((p) => !Array.isArray(p) || p.length !== 2 || !isStr(p[0]) || !isStr(p[1]))) err(w, "match: cada par debe ser [izq, der]");
      if (q.extra && !Array.isArray(q.extra)) err(w, "match: extra debe ser array");
      break;
    default:
      err(w, "type inválido: " + q.type);
  }
  if (q.ref) {
    const file = q.ref.split("#")[0];
    const mdTwin = file.replace(/\.html$/, ".md");
    if (!fs.existsSync(path.join(base, file)) && !fs.existsSync(path.join(base, mdTwin))) warn(w, "ref apunta a archivo inexistente: " + file);
    else if (ctx.pool && q.ref.includes("#") && fs.existsSync(path.join(base, file))) {
      const anc = q.ref.split("#")[1];
      if (!fs.readFileSync(path.join(base, file), "utf8").includes('id="' + anc + '"')) err(w, "ref: el ancla #" + anc + " no existe en " + file);
    }
  } else if (ctx.pool) warn(w, "falta ref (el repaso no podrá elegir preguntas por lección)");
}

async function validatePool(key, ctx) {
  const file = path.join(base, "scripts", "checks", key + ".mjs");
  console.log("\n● Pool de repaso " + key);
  let items;
  try { items = (await importFresh(file)).default; } catch (e) { return err("pool " + key, "no se puede importar: " + e.message); }
  if (!Array.isArray(items)) return err("pool " + key, "export default debe ser un array");
  const local = { ids: ctx.ids, positions: {}, longestCorrect: 0, singles: 0, pool: key };
  const byAnc = {};
  items.forEach((q) => {
    checkItem(q, "pool " + key, local);
    if (q && !["single", "multi"].includes(q.type)) warn("pool " + key + " " + q.id, "el repaso de Completar solo usa single/multi");
    const a = String((q && q.ref) || "").split("#")[1] || "(sin ancla)";
    byAnc[a] = (byAnc[a] || 0) + 1;
  });
  console.log("  total " + items.length + " | por ancla " + JSON.stringify(byAnc));
  if (local.singles >= 8 && local.longestCorrect / local.singles > 0.45) warn("pool " + key, "la opción correcta es la más larga en " + Math.round((100 * local.longestCorrect) / local.singles) + "% de las single (sesgo)");
}

async function validateBank(key, ctx) {
  const file = path.join(base, "scripts", "banks", key + ".mjs");
  if (!fs.existsSync(file)) { if (arg !== "all") warn("bank " + key, "no existe " + path.relative(base, file)); return; }
  console.log("\n● Banco " + key);
  let items;
  try { items = (await importFresh(file)).default; } catch (e) { return err("bank " + key, "no se puede importar: " + e.message); }
  if (!Array.isArray(items)) return err("bank " + key, "export default debe ser un array");
  const local = { ids: ctx.ids, positions: {}, longestCorrect: 0, singles: 0 };
  const byObj = {}, byType = {}, byDiff = {};
  items.forEach((q) => {
    checkItem(q, "bank " + key, local);
    byObj[q.obj] = (byObj[q.obj] || 0) + 1;
    byType[q.type] = (byType[q.type] || 0) + 1;
    byDiff[q.diff] = (byDiff[q.diff] || 0) + 1;
  });
  console.log("  total " + items.length + " | por objetivo " + JSON.stringify(byObj) + " | tipos " + JSON.stringify(byType) + " | dificultad " + JSON.stringify(byDiff));
  if (local.singles >= 8 && local.longestCorrect / local.singles > 0.45) warn("bank " + key, "la opción correcta es la más larga en " + Math.round((100 * local.longestCorrect) / local.singles) + "% de las single (sesgo)");
  ctx.total += items.length;
}

/* ------------------------------------------------------- glossary */
async function validateGlossary(key) {
  const file = path.join(base, "scripts", "glossary", key + ".mjs");
  if (!fs.existsSync(file)) { if (arg !== "all") warn("glossary " + key, "no existe"); return; }
  console.log("\n● Glosario " + key);
  let items;
  try { items = (await importFresh(file)).default; } catch (e) { return err("glossary " + key, "no se puede importar: " + e.message); }
  if (!Array.isArray(items)) return err("glossary " + key, "export default debe ser un array");
  const seen = new Set();
  items.forEach((t, i) => {
    const w = "glossary " + key + " #" + i;
    if (!isStr(t.en) || !isStr(t.es) || !isStr(t.def) || !isStr(t.ex)) err(w, "faltan campos en/es/def/ex (" + (t.en || "?") + ")");
    const k = String(t.en || "").toLowerCase();
    if (seen.has(k)) warn(w, "término repetido: " + t.en);
    seen.add(k);
  });
  console.log("  " + items.length + " términos");
}

/* ----------------------------------------------------------- labs */
function validateLab(dir) {
  const labJs = path.join(base, "labs", dir, "lab.js");
  if (!fs.existsSync(labJs)) return;
  const w = "lab " + dir;
  let cfg = null;
  const sandbox = { LabEngine: { init: (c) => { cfg = c; } }, console };
  try { vm.runInNewContext(fs.readFileSync(labJs, "utf8"), sandbox, { filename: labJs, timeout: 2000 }); } catch (e) { return err(w, "lab.js no ejecuta: " + e.message); }
  if (!cfg) return err(w, "lab.js no llama a LabEngine.init({...})");
  console.log("\n● Lab " + dir + " — " + (cfg.title || "(sin título)"));
  if (!isStr(cfg.id) || !isStr(cfg.title)) err(w, "faltan id/title");
  if (!Array.isArray(cfg.objectives) || !cfg.objectives.every((o) => OBJECTIVES.has(o))) err(w, "objectives inválidos");
  if (!isStr(cfg.scenario)) err(w, "falta scenario (EN)");
  if (!isStr(cfg.scenario_es)) warn(w, "falta scenario_es");
  if (!Array.isArray(cfg.steps) || !cfg.steps.length) return err(w, "steps vacío");
  const types = new Set();
  let tasks = 0;
  cfg.steps.forEach((s, i) => {
    const sw = w + " paso " + (i + 1);
    if (!isStr(s.title)) err(sw, "paso sin title");
    if (s.artifact) {
      const arts = Array.isArray(s.artifact) ? s.artifact : [s.artifact];
      arts.forEach((a) => { if (!a || typeof a.content !== "string") err(sw, "artifact sin content"); });
    }
    if (!s.task) return;
    tasks++;
    const t = s.task;
    types.add(t.type);
    if (!isStr(t.stem)) err(sw, "task sin stem");
    if (t.type === "input") {
      if (!Array.isArray(t.accept) || !t.accept.length) err(sw, "input necesita accept[]");
      if (!isStr(t.explanation)) warn(sw, "input sin explanation");
      return;
    }
    const fake = { id: "9.9-99", obj: "1.1", diff: 2, stem_es: t.stem_es || "x", explanation: t.explanation || (t.rationale ? "x" : ""), ...t };
    const local = { ids: new Map(), positions: {}, longestCorrect: 0, singles: 0 };
    const before = errors;
    checkItem({ ...fake, id: "1.1-01", obj: "1.1" }, sw, local);
    if (errors > before) { /* ya reportado */ }
    if (!isStr(t.stem_es)) warn(sw, "task sin stem_es");
  });
  console.log("  " + cfg.steps.length + " pasos, " + tasks + " tareas, tipos: " + [...types].join(", "));
  if (cfg.steps.length < 8) warn(w, "menos de 8 pasos (objetivo 8-14)");
  if (types.size < 3) warn(w, "menos de 3 tipos de tarea distintos");
}

/* ------------------------------------------------------- markdown */
function validateMarkdown(rel) {
  const abs = path.join(base, rel);
  const md = fs.readFileSync(abs, "utf8");
  const w = "md " + rel;
  const lines = md.split(/\r?\n/);
  let fences = 0;
  lines.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) fences++;
    const c = l.match(/^\s*>\s*\[!([A-Za-z]+)\]/);
    if (c && !CALLOUT_TYPES.has(c[1].toUpperCase())) err(w + ":" + (i + 1), "tipo de recuadro desconocido: " + c[1]);
  });
  if (fences % 2) err(w, "bloque de código sin cerrar (``` impar)");
  const dir = path.dirname(abs);
  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)\)/g;
  // ignora ejemplos dentro de bloques de código y código en línea
  const scan = md.replace(/```[\s\S]*?```/g, "").replace(/``[^`]*``/g, "").replace(/`[^`\n]*`/g, "");
  let m;
  let figs = 0;
  while ((m = linkRe.exec(scan))) {
    const href = m[1];
    if (/^(https?:|mailto:|#|javascript:)/i.test(href)) continue;
    const file = href.split("#")[0].split("?")[0];
    if (!file) continue;
    const target = path.resolve(dir, file);
    const twin = target.replace(/\.html$/, ".md");
    const mdTwin = target.replace(/\.md$/, ".html");
    if (!fs.existsSync(target) && !fs.existsSync(twin) && !fs.existsSync(mdTwin)) warn(w, "enlace/imagen a archivo inexistente: " + href);
    if (m[0].startsWith("!") && /\.svg$/i.test(file)) {
      figs++;
      if (fs.existsSync(target)) validateSvg(path.relative(base, target));
    }
  }
  const glos = scan.match(/^:::glossary\s+(\S+)/m);
  if (glos && !fs.existsSync(path.join(base, "scripts", "glossary", glos[1] + ".mjs"))) warn(w, "directiva glossary sin archivo: " + glos[1]);
  // solo prosa: sin bloques de código, marcadores de cita, tablas ni viñetas
  const words = md.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
  const counts = {};
  for (const t of CALLOUT_TYPES) counts[t] = (md.match(new RegExp("\\[!" + t + "\\]", "gi")) || []).length;
  console.log("  " + rel + ": ~" + words + " palabras, " + figs + " figuras SVG, recuadros " +
    Object.entries(counts).filter(([, v]) => v).map(([k, v]) => k + ":" + v).join(" "));
}

const svgSeen = new Set();
function validateSvg(rel) {
  if (svgSeen.has(rel)) return;
  svgSeen.add(rel);
  const s = fs.readFileSync(path.join(base, rel), "utf8");
  const w = "svg " + rel;
  if (!/<svg[\s>]/.test(s) || !/<\/svg>\s*$/.test(s.trim() + "\n")) err(w, "no parece un SVG completo");
  if (!/viewBox=/.test(s)) err(w, "falta viewBox");
  if (!/<title[\s>]/.test(s)) warn(w, "falta <title>");
  if (/<script/i.test(s)) err(w, "no se permiten scripts");
  if (/(href|src)="https?:/i.test(s)) err(w, "no se permiten recursos externos");
  const amp = s.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "").match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/gi);
  if (amp) err(w, "'&' sin escapar (usa &amp;) x" + amp.length);
  const open = (s.match(/<(text|g|rect|tspan)(\s[^>]*)?(?<!\/)>/g) || []).length;
  const close = (s.match(/<\/(text|g|rect|tspan)>/g) || []).length;
  if (Math.abs(open - close) > 0 && open < close) warn(w, "posibles etiquetas desbalanceadas");
}

/* ----------------------------------------------------------- main */
const ctx = { ids: new Map(), total: 0 };
const bankDir = path.join(base, "scripts", "banks");
const allBankKeys = fs.existsSync(bankDir) ? fs.readdirSync(bankDir).filter((f) => f.endsWith(".mjs")).map((f) => f.replace(/\.mjs$/, "")) : [];
const glosDir = path.join(base, "scripts", "glossary");
const allGlosKeys = fs.existsSync(glosDir) ? fs.readdirSync(glosDir).filter((f) => f.endsWith(".mjs")).map((f) => f.replace(/\.mjs$/, "")) : [];

// IDs: siempre cargamos todos los bancos para detectar duplicados entre semanas
for (const k of allBankKeys) {
  if (arg === "all" || k === arg) await validateBank(k, ctx);
  else {
    try { const items = (await importFresh(path.join(bankDir, k + ".mjs"))).default || []; items.forEach((q) => q && q.id && ctx.ids.set(q.id, "bank " + k)); } catch (e) { /* se reporta al validar ese banco */ }
  }
}
const chkDir = path.join(base, "scripts", "checks");
const allPoolKeys = fs.existsSync(chkDir) ? fs.readdirSync(chkDir).filter((f) => f.endsWith(".mjs")).map((f) => f.replace(/\.mjs$/, "")) : [];
const isPool = allPoolKeys.includes(arg);
if (arg !== "all" && !isPool && !allBankKeys.includes(arg)) await validateBank(arg, ctx);
for (const k of allGlosKeys) if (arg === "all" || k === arg) await validateGlossary(k);
if (arg !== "all" && !isPool && !allGlosKeys.includes(arg)) await validateGlossary(arg);
// pools de repaso de "Completar" (fundamentos y nivelación): node scripts/validate-content.mjs net
for (const k of allPoolKeys) if (arg === "all" || k === arg) await validatePool(k, ctx);

console.log("\n● Markdown");
const weekNum = (arg.match(/^w(\d\d)/) || [])[1];
const weekDirs = fs.readdirSync(base).filter((d) => /^semana-\d\d/.test(d) && (!weekNum || d.startsWith("semana-" + weekNum)));
for (const d of weekDirs) {
  for (const f of fs.readdirSync(path.join(base, d)).filter((x) => x.endsWith(".md"))) validateMarkdown(d + "/" + f);
}
if (arg === "all") for (const f of ["exam-objectives.md", "README.md", "CONTENT-GUIDE.md"]) if (fs.existsSync(path.join(base, f))) validateMarkdown(f);

const labsDir = path.join(base, "labs");
for (const d of fs.readdirSync(labsDir).sort()) validateLab(d);

console.log("\nResumen: " + errors + " errores, " + warnings + " avisos" + (ctx.total ? ", " + ctx.total + " preguntas validadas" : ""));
process.exit(errors ? 1 : 0);
