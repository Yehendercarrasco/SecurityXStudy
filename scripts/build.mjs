/**
 * build.mjs — Build maestro del kit SecurityX CAS-005.
 *
 *   node scripts/build.mjs
 *
 * 1. Lee los bancos (scripts/banks/*.mjs) y los publica para el navegador (shared/banks/bank-dN.js)
 * 2. Lee los glosarios (scripts/glossary/*.mjs) -> shared/glossary-data.js + glosario.html
 * 3. Reparte las preguntas SIN repetir entre diagnóstico, evaluaciones por dominio y 2 simulacros
 *    (estratificado por objetivo, reproducible) y genera las páginas de evaluaciones/
 * 4. Genera evaluaciones/practica.html (práctica a medida) y evaluaciones/repaso.html (mis errores)
 * 5. Genera las flashcards (scripts/flashcards/*.mjs + vocabulario desde los glosarios)
 * 6. Convierte todos los .md a .html
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (...p) => path.join(base, ...p);
const write = (rel, content) => { fs.mkdirSync(path.dirname(P(rel)), { recursive: true }); fs.writeFileSync(P(rel), content, "utf8"); };
const imp = async (file) => (await import(pathToFileURL(file).href + "?t=" + Date.now()));
const inlineJSON = (o, ind) => JSON.stringify(o, null, ind).replace(/</g, "\\u003c"); // evita que "</script>" en el contenido cierre el bloque inline
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* --------------------------------------------------------- utilidades */
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sshuffle(arr, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function interleave(items, r) {
  const groups = {};
  items.forEach((q) => (groups[q.obj] = groups[q.obj] || []).push(q));
  const keys = Object.keys(groups).sort();
  keys.forEach((k) => { groups[k] = sshuffle(groups[k].sort((a, b) => a.id.localeCompare(b.id)), r); });
  const out = [];
  let added = true;
  while (added) {
    added = false;
    for (const k of keys) if (groups[k].length) { out.push(groups[k].shift()); added = true; }
  }
  return out;
}
const domainOf = (obj) => String(obj).split(".")[0];

/* ------------------------------------------------------------- bancos */
const bankFiles = fs.existsSync(P("scripts/banks")) ? fs.readdirSync(P("scripts/banks")).filter((f) => f.endsWith(".mjs")).sort() : [];
let all = [];
const seen = new Set();
for (const f of bankFiles) {
  try {
    const items = (await imp(P("scripts/banks", f))).default || [];
    for (const q of items) {
      if (!q || !q.id || !q.obj || seen.has(q.id)) { if (q && seen.has(q.id)) console.warn("  id duplicado ignorado:", q.id); continue; }
      seen.add(q.id);
      all.push({ ...q, src: f.replace(/\.mjs$/, "") });
    }
  } catch (e) {
    console.error("  ✗ banco con error, omitido:", f, "-", e.message);
  }
}
all.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
const byDomain = { 1: [], 2: [], 3: [], 4: [] };
all.forEach((q) => byDomain[domainOf(q.obj)] && byDomain[domainOf(q.obj)].push(q));
for (const d of ["1", "2", "3", "4"]) {
  const clean = byDomain[d].map(({ src, ...q }) => q);
  write("shared/banks/bank-d" + d + ".js",
    "/* Banco de preguntas — Dominio " + d + " (generado por scripts/build.mjs; edita scripts/banks/*.mjs) */\n" +
    "window.SX_BANK = (window.SX_BANK || []).concat(" + JSON.stringify(clean) + ");\n");
}
console.log("● Bancos:", all.length, "preguntas únicas", JSON.stringify(Object.fromEntries(Object.entries(byDomain).map(([k, v]) => [k, v.length]))));

/* ---------------------------------------------------------- glosarios */
const glosFiles = fs.existsSync(P("scripts/glossary")) ? fs.readdirSync(P("scripts/glossary")).filter((f) => f.endsWith(".mjs")).sort() : [];
const PRE_LABEL = { "p-net": "Nivelación · Network+", "p-sec": "Nivelación · Security+", "p-cloud": "Nivelación · Cloud+", "p-cysa": "Nivelación · CySA+", "p-pt": "Nivelación · PenTest+" };
const WEEK_LABEL = (k) => {
  if (PRE_LABEL[k]) return PRE_LABEL[k];
  const n = (k.match(/^w(\d\d)/) || [])[1];
  return n ? "Semana " + n + (k.endsWith("b") ? " (B)" : "") : k;
};
let glossary = [];
for (const f of glosFiles) {
  try {
    const key = f.replace(/\.mjs$/, "");
    const items = (await imp(P("scripts/glossary", f))).default || [];
    items.forEach((t) => t && t.en && glossary.push({ en: t.en, es: t.es, def: t.def || "", ex: t.ex || "", w: key }));
  } catch (e) { console.error("  ✗ glosario con error, omitido:", f, "-", e.message); }
}
write("shared/glossary-data.js", "/* Glosario EN→ES (generado por scripts/build.mjs) */\nwindow.SX_GLOSSARY = " + JSON.stringify(glossary) + ";\n");
console.log("● Glosario:", glossary.length, "términos");

/* ------------------------------------------------------ páginas quiz */
function quizPage(title, banks, init, extraHead = "") {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | SecurityX CAS-005</title>
<link rel="stylesheet" href="../shared/styles.css">
<script>try{if(localStorage.getItem("sx-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>${extraHead}
</head>
<body>
<div class="wrap">
  <div class="crumbs" style="margin-bottom:12px"><a href="../index.html">Hub</a> <span>›</span> <a href="../index.html#evaluaciones">Evaluaciones</a> <span>›</span> <span>${esc(title)}</span></div>
  <div id="quizApp"></div>
</div>
<script src="../shared/sx-core.js"></script>
<script src="../shared/glossary-data.js"></script>
<script src="../shared/course-data.js"></script>
${banks.map((b) => `<script src="../shared/banks/bank-d${b}.js"></script>`).join("\n")}
<script src="../shared/quiz-engine.js"></script>
<script>
${init}
</script>
</body>
</html>
`;
}

const PLAN = { 1: { diag: 8, sim: 18 }, 2: { diag: 11, sim: 24 }, 3: { diag: 12, sim: 28 }, 4: { diag: 9, sim: 20 } };
const sets = { diag: [], sim1: [], sim2: [], eval: { 1: [], 2: [], 3: [], 4: [] } };
for (const d of ["1", "2", "3", "4"]) {
  const list = interleave(byDomain[d], rng(5005 + Number(d)));
  let { diag, sim } = PLAN[d];
  const need = diag + 2 * sim;
  if (list.length < need + 8) {
    const f = Math.max(0, (list.length - 8) / need);
    diag = Math.max(list.length ? 2 : 0, Math.floor(diag * f));
    sim = Math.floor(sim * f);
  }
  sets.diag.push(...list.slice(0, diag));
  sets.sim1.push(...list.slice(diag, diag + sim));
  sets.sim2.push(...list.slice(diag + sim, diag + 2 * sim));
  sets.eval[d] = list.slice(diag + 2 * sim);
}
const ids = (arr) => arr.map((q) => q.id);
const initJs = (o) => "QuizEngine.init(" + inlineJSON(o, 1) + ");";
const DNAME = { 1: "Governance, Risk & Compliance", 2: "Security Architecture", 3: "Security Engineering", 4: "Security Operations" };

write("evaluaciones/diagnostico-inicial.html", quizPage("Diagnóstico inicial", [1, 2, 3, 4], initJs({
  id: "diagnostico", title: "Diagnóstico inicial CAS-005",
  subtitle: sets.diag.length + " preguntas de los 4 dominios (proporción del examen) · modo práctica, sin límite de tiempo",
  mode: "practice", select: { ids: ids(sets.diag) },
  verdictText: "Es un diagnóstico, no un examen: la nota de hoy no importa. Usa el % por dominio y por objetivo para decidir dónde poner más horas.",
  intro: "<p>Hazlo el <strong>día 1</strong>, antes de estudiar: no importa la nota, importa saber dónde estás. Al terminar verás tu % por dominio y por objetivo; anótalo en <a href='../progreso.html'>Mi progreso</a>.</p>",
})));
for (const d of ["1", "2", "3", "4"]) {
  const n = sets.eval[d].length;
  write("evaluaciones/eval-dominio-" + d + ".html", quizPage("Evaluación Dominio " + d, [Number(d)], initJs({
    id: "eval-d" + d, title: "Evaluación Dominio " + d + ": " + DNAME[d],
    subtitle: n + " preguntas únicas del dominio " + d + " · elige práctica (feedback inmediato) o examen (cronometrado)",
    mode: "practice", allowModeSwitch: true, timedMinutes: Math.max(10, Math.ceil(n * 1.8)), select: { ids: ids(sets.eval[d]) }, passMark: 75,
    intro: "<p>Umbral del kit para avanzar: <strong>≥ 75 %</strong>. Si fallas una pregunta, lee la explicación de <em>cada</em> opción: ahí está la mitad del aprendizaje.</p>",
  })));
}
for (const k of ["sim1", "sim2"]) {
  const n = sets[k].length, num = k === "sim1" ? 1 : 2;
  write("evaluaciones/simulacro-final-" + num + ".html", quizPage("Simulacro final " + num, [1, 2, 3, 4], initJs({
    id: "simulacro-" + num, title: "Simulacro final " + num + " — CAS-005",
    subtitle: n + " preguntas · " + Math.round((165 * n) / 90) + " minutos · proporción oficial por dominio · sin feedback hasta terminar",
    mode: "exam", timedMinutes: Math.round((165 * n) / 90), select: { ids: ids(sets[k]) }, passMark: 80, pbqFirst: true,
    intro: "<p>Condiciones de examen: sin apuntes, de un tirón, con el cronómetro. Las preguntas tipo PBQ (ordenar/emparejar) salen primero, como en el examen real: si una te atasca, márcala (⚑) y vuelve al final. Este simulacro y el " + (num === 1 ? "2" : "1") + " no comparten preguntas.</p>",
  })));
}
console.log("● Sets: diagnóstico", sets.diag.length, "| evals", Object.values(sets.eval).map((x) => x.length).join("/"), "| simulacros", sets.sim1.length, "/", sets.sim2.length);

/* ------------------------------------------------- drill de inglés */
const drillFile = P("scripts/drills/exam-english.mjs");
if (fs.existsSync(drillFile)) {
  const items = (await imp(drillFile)).default || [];
  write("evaluaciones/drill-exam-english.html", quizPage("Drill Exam English", [], initJs({
    id: "drill-en", title: "Drill: leer enunciados en inglés (Exam English)",
    subtitle: items.length + " ítems · el ask · el constraint · vocabulario de stems · falsos amigos · negaciones · pistas del enunciado",
    mode: "practice", questions: items, shuffleQuestions: false,
    intro: "<p>Este drill no evalúa seguridad: entrena <strong>cómo leer</strong> un enunciado de CompTIA en inglés. Hazlo la semana 01 y repítelo antes de cada simulacro. Complemento: <a href='../cheatsheets/cs-exam-english.html'>cheatsheet de stems</a> y <a href='../flashcards/flashcards-vocabulario.html'>flashcards de vocabulario</a>.</p>",
  })));
  console.log("● Drill Exam English:", items.length, "ítems");
}

/* ------------------------------- diagnóstico de nivelación (semana 00) */
// 5 preguntas por certificación previa, tomadas de scripts/checks/<pool>.mjs y repartidas entre secciones distintas
let DIAG_NIV_IDS = [];
const PRE_POOLS = [["net", "Network+", "teoria-network-plus"], ["sec", "Security+", "teoria-security-plus"], ["cloud", "Cloud+", "teoria-cloud-plus"], ["cysa", "CySA+", "teoria-cysa-plus"], ["pentest", "PenTest+", "teoria-pentest-plus"]];
{
  const diagNiv = [], perCert = [];
  for (const [key, name, page] of PRE_POOLS) {
    const f = P("scripts/checks", key + ".mjs");
    if (!fs.existsSync(f)) continue;
    const pool = ((await imp(f)).default || []).filter((q) => q && (q.type === "single" || q.type === "multi"));
    const byAnc = {};
    sshuffle(pool, rng(7100 + key.length)).forEach((q) => { const a = String(q.ref || "").split("#")[1] || ""; (byAnc[a] = byAnc[a] || []).push(q); });
    const ancs = Object.keys(byAnc).filter((a) => !/securityx$/.test(a)).sort();
    const pick = [];
    for (let round = 0; pick.length < 5 && round < 10; round++) {
      for (const a of sshuffle(ancs, rng(7200 + round + key.length))) { if (pick.length < 5 && byAnc[a][round]) pick.push(byAnc[a][round]); }
    }
    pick.forEach((q) => diagNiv.push({ ...q, domain: name, pool: key }));
    perCert.push("<li><strong>" + name + "</strong> → <a href='../semana-00-nivelacion/" + page + ".html'>módulo " + name + " exprés</a></li>");
  }
  DIAG_NIV_IDS = diagNiv.map((q) => q.id);
  if (diagNiv.length) {
    write("evaluaciones/nivelacion-diagnostico.html", quizPage("Diagnóstico de nivelación", [], initJs({
      id: "diag-nivelacion", title: "Diagnóstico de nivelación: lo que SecurityX da por sabido",
      subtitle: diagNiv.length + " preguntas · 5 por certificación previa (Network+, Security+, Cloud+, CySA+, PenTest+) · modo práctica",
      mode: "practice", questions: diagNiv, shuffleQuestions: false, passMark: 70,
      verdictText: "Es un diagnóstico, no un examen: la nota global no importa. Mira el % de cada certificación: debajo tienes qué módulos estudiar completos y cuáles basta con repasar.",
      domainHeading: "Por certificación previa", domainOrder: PRE_POOLS.map((p) => p[1]),
      domainLinks: Object.fromEntries(PRE_POOLS.map(([, name, page]) => [name, "../semana-00-nivelacion/" + page + ".html"])),
      intro: "<p>CompTIA recomienda llegar a SecurityX con el nivel de cinco certificaciones previas. Este diagnóstico mide <strong>solo la base</strong> que el curso da por sabida, en bloques de 5 preguntas por certificación.</p>" +
        "<p>Al terminar, mira tu % por bloque:</p><ul><li><strong>Menos de 70 %:</strong> estudia ese módulo exprés completo (60-90 min).</li><li><strong>70 % o más:</strong> lee en diagonal los recuadros EXAM y pulsa <em>Completar</em>: con 3/3 queda en verde.</li></ul>" +
        "<p>Módulos:</p><ul>" + perCert.join("") + "</ul>",
    })));
    console.log("● Diagnóstico de nivelación:", diagNiv.length, "preguntas");
  }
}

/* --------------------------------------------- práctica a medida */
const practiceInit = `
(function () {
  var qs = new URLSearchParams(location.search);
  var objs = (qs.get("obj") || "").split(",").filter(Boolean);
  var dom = qs.get("d");
  var app = document.getElementById("quizApp");
  function launch(o) {
    QuizEngine.init(Object.assign({ id: "practica", mode: "practice", backHref: "practica.html" }, o));
  }
  if (objs.length || dom) {
    var sel = objs.length ? { objs: objs, excludeSims: true } : { domains: [dom], excludeSims: true };
    launch({ title: "Práctica: " + (objs.length ? "objetivo " + objs.join(", ") : "Dominio " + dom + " · " + SX.DOMAINS[dom]),
      subtitle: objs.map(function (o) { return o + " " + SX.objTitle(o); }).join(" · "), select: sel, allowModeSwitch: true,
      timedMinutes: Math.ceil(QuizEngine.fromBank(sel).length * 1.8) });
    return;
  }
  var bank = window.SX_BANK || [], hist = SX.store.get("qhist", {}), mist = SX.store.get("mistakes", {});
  var count = {}, done = {}, ok = {};
  bank.forEach(function (q) { count[q.obj] = (count[q.obj] || 0) + 1; var h = hist[q.id]; if (h) { done[q.obj] = (done[q.obj] || 0) + 1; ok[q.obj] = (ok[q.obj] || 0) + h.l; } });
  var h = '<div class="card"><h1 style="margin-top:0">Práctica a medida</h1><p class="meta">' + bank.length + ' preguntas únicas en el banco · ' + Object.keys(mist).length + ' en tu cola de errores. Elige objetivos y genera una práctica.</p>';
  ["1","2","3","4"].forEach(function (d) {
    h += '<h3>' + d + '. ' + SX.DOMAINS[d] + ' <span class="meta">(' + SX.WEIGHTS[d] + '% del examen)</span> <button type="button" class="btn btn-sm" data-all="' + d + '">todos</button></h3><div class="tile-grid">';
    Object.keys(SX.OBJ).filter(function (o) { return o[0] === d; }).forEach(function (o) {
      var m = done[o] ? Math.round(100 * ok[o] / done[o]) : null;
      h += '<label class="tile" style="cursor:pointer"><div class="t-top"><input type="checkbox" value="' + o + '" class="objchk"> ' + o + ' · ' + (count[o] || 0) + ' preguntas</div><div class="t-title">' + SX.esc(SX.objTitle(o)) + '</div><div class="t-desc">' + (m === null ? 'Sin intentos' : 'Dominio: <span class="' + (m >= 80 ? 'pct-ok' : m >= 65 ? 'pct-warn' : 'pct-low') + '">' + m + '%</span> (' + done[o] + ' vistas)') + '</div></label>';
    });
    h += '</div>';
  });
  h += '<div class="grid-3" style="margin-top:16px"><label>Cantidad<select id="pqN"><option>10</option><option selected>20</option><option>30</option><option>50</option><option value="0">Todas</option></select></label>' +
    '<label>Filtro<select id="pqF"><option value="">Todas las preguntas</option><option value="unseen">Solo no vistas</option><option value="mistakes">Solo mis errores</option></select></label>' +
    '<label>Modo<select id="pqM"><option value="practice">Práctica (feedback inmediato)</option><option value="exam">Examen (cronometrado)</option></select></label></div>' +
    '<label class="toggle" style="margin-top:10px"><input type="checkbox" id="pqSim"> Incluir preguntas de los simulacros (no recomendado antes de las semanas 13-14)</label>' +
    '<div class="btn-row"><button type="button" class="btn btn-primary" id="pqGo">Generar práctica</button><a class="btn" href="repaso.html">Repasar mis errores</a></div></div>';
  app.innerHTML = h;
  app.querySelectorAll("[data-all]").forEach(function (b) { b.addEventListener("click", function () { var d = b.getAttribute("data-all"); app.querySelectorAll(".objchk").forEach(function (c) { if (c.value[0] === d) c.checked = true; }); }); });
  document.getElementById("pqGo").addEventListener("click", function () {
    var sel = [].slice.call(app.querySelectorAll(".objchk:checked")).map(function (c) { return c.value; });
    var n = Number(document.getElementById("pqN").value), f = document.getElementById("pqF").value, mode = document.getElementById("pqM").value;
    var s = { objs: sel, limit: n || undefined, excludeSims: !document.getElementById("pqSim").checked }; if (f) s[f] = true;
    var pool = QuizEngine.fromBank(s);
    if (!pool.length) { alert("No hay preguntas con esa selección."); return; }
    launch({ title: "Práctica a medida", subtitle: (sel.length ? "Objetivos " + sel.join(", ") : "Todo el temario") + " · " + pool.length + " preguntas", questions: pool, mode: mode, timedMinutes: Math.ceil(pool.length * 1.8) });
  });
})();`;
write("evaluaciones/practica.html", quizPage("Práctica a medida", [1, 2, 3, 4], practiceInit));
write("evaluaciones/repaso.html", quizPage("Repaso de errores", [1, 2, 3, 4], initJs({
  id: "repaso", title: "Repaso de mis errores",
  subtitle: "Las preguntas que fallaste en cualquier evaluación. Cada una sale de la cola tras 2 aciertos seguidos.",
  mode: "practice", select: { mistakes: true },
  emptyHtml: "<p>🎉 No tienes errores pendientes. Haz una <a href='practica.html'>práctica</a> o un simulacro y vuelve aquí después.</p>",
}), '\n<script src="../shared/checks.js"></script>'));

/* ------------------------------------------------------- flashcards */
function flashPage(meta, cards, tags) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flashcards — ${esc(meta.title)} | SecurityX CAS-005</title>
<link rel="stylesheet" href="../shared/styles.css">
<script>try{if(localStorage.getItem("sx-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
</head>
<body>
<div class="wrap" id="flashApp"></div>
<script src="../shared/sx-core.js"></script>
<script src="../shared/flashcard-engine.js"></script>
<script>
FlashEngine.init(${inlineJSON({ id: meta.id, title: meta.title, subtitle: meta.subtitle, tags: tags || null, reversible: true, cards })});
</script>
</body>
</html>
`;
}
const fcDir = P("scripts/flashcards");
const decks = [];
if (fs.existsSync(fcDir)) {
  for (const f of fs.readdirSync(fcDir).filter((x) => x.endsWith(".mjs")).sort()) {
    const mod = await imp(path.join(fcDir, f));
    write("flashcards/flashcards-" + mod.meta.id + ".html", flashPage(mod.meta, mod.default));
    decks.push(mod.meta.id + " (" + mod.default.length + ")");
  }
}
if (glossary.length) {
  const tags = {};
  glossary.forEach((t) => { tags[t.w] = WEEK_LABEL(t.w); });
  const cards = glossary.map((t) => ({ front: t.en, back: t.es, def: t.def, ex: t.ex, tag: t.w }));
  write("flashcards/flashcards-vocabulario.html", flashPage({ id: "vocabulario", title: "Vocabulario de examen (EN ↔ ES)", subtitle: "Todos los glosarios semanales · usa ⇄ para practicar de español a inglés" }, cards, tags));
  decks.push("vocabulario (" + cards.length + ")");
}
console.log("● Flashcards:", decks.join(", "));

/* --------------------------------------------------------- glosario */
write("glosario.html", `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Glosario EN ↔ ES | SecurityX CAS-005</title>
<link rel="stylesheet" href="shared/styles.css">
<script>try{if(localStorage.getItem("sx-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
</head>
<body>
<div class="wrap wrap-wide">
  <div class="crumbs" style="margin-bottom:12px"><a href="index.html">Hub</a> <span>›</span> <span>Glosario</span></div>
  <div class="card">
    <h1 style="margin-top:0">Glosario de examen EN ↔ ES</h1>
    <p class="meta">Cada término con su traducción, qué significa y una frase en inglés tal como la leerías en una pregunta. Fuente: los glosarios de cada semana.</p>
    <div class="grid-2"><input type="text" id="gq" placeholder="Buscar en inglés o español (p. ej. revoke, sobre, stapling)..."><select id="gw"><option value="">Todas las semanas</option></select></div>
    <p class="meta" id="gcount"></p>
    <div class="table-wrap"><table class="table glossary-table"><thead><tr><th>English</th><th>Español</th><th>Qué significa</th><th>Cómo lo verás en una pregunta</th><th>Semana</th></tr></thead><tbody id="gbody"></tbody></table></div>
  </div>
</div>
<script src="shared/sx-core.js"></script>
<script src="shared/glossary-data.js"></script>
<script>
(function () {
  var G = (window.SX_GLOSSARY || []).slice().sort(function (a, b) { return a.en.localeCompare(b.en); });
  var weeks = {}; G.forEach(function (t) { weeks[t.w] = 1; });
  var sel = document.getElementById("gw");
  var LBL = ${JSON.stringify(Object.fromEntries([...new Set(glossary.map((t) => t.w))].map((k) => [k, WEEK_LABEL(k)])))};
  Object.keys(weeks).sort(function (a, b) { return (a[0] === "p" ? "0" : "1") + a < (b[0] === "p" ? "0" : "1") + b ? -1 : 1; }).forEach(function (w) { var o = document.createElement("option"); o.value = w; o.textContent = LBL[w] || w; sel.appendChild(o); });
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, ""); }
  function render() {
    var q = norm(document.getElementById("gq").value.trim()), w = sel.value, n = 0, h = "";
    G.forEach(function (t) {
      if (w && t.w !== w) return;
      if (q && norm(t.en + " " + t.es + " " + t.def).indexOf(q) < 0) return;
      n++;
      h += "<tr><td><strong>" + SX.fmtText(t.en) + "</strong></td><td>" + SX.fmtText(t.es) + "</td><td>" + SX.fmtText(t.def) + '</td><td class="ex">' + SX.fmt(t.ex) + "</td><td>" + SX.esc(LBL[t.w] || t.w) + "</td></tr>";
    });
    document.getElementById("gbody").innerHTML = h;
    document.getElementById("gcount").textContent = n + " de " + G.length + " términos";
  }
  document.getElementById("gq").addEventListener("input", render);
  sel.addEventListener("change", render);
  try { var q0 = new URLSearchParams(location.search).get("q"); if (q0) document.getElementById("gq").value = q0; } catch (e) {}
  render();
})();
</script>
</body>
</html>
`);

/* ---------------------------------------------------------- markdown */
const { convertFile } = await imp(P("scripts/md-to-html.mjs"));
const glosMap = {};
for (const f of glosFiles) { try { glosMap[f.replace(/\.mjs$/, "")] = (await imp(P("scripts/glossary", f))).default || []; } catch (e) { /* ya reportado */ } }
const mds = [];
(function walk(dir, prefix) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["scripts", "shared", "node_modules", ".git"].includes(ent.name)) continue;
    const rel = prefix ? prefix + "/" + ent.name : ent.name;
    if (ent.isDirectory()) walk(path.join(dir, ent.name), rel);
    else if (ent.name.toLowerCase().endsWith(".md")) mds.push(rel);
  }
})(base, "");
for (const m of mds) await convertFile(m, glosMap);
console.log("● Markdown:", mds.length, "páginas convertidas");

/* ---------------------------------------------------- manifiesto */
const labs = fs.readdirSync(P("labs")).filter((d) => fs.existsSync(P("labs", d, "index.html"))).sort();
// título, objetivos y pasos de cada lab (formato nuevo: se ejecuta lab.js en un sandbox; antiguo: <title>)
const vm = await import("node:vm");
const labInfo = {}, labText = {};
for (const d of labs) {
  const js = P("labs", d, "lab.js");
  try {
    if (fs.existsSync(js)) {
      let cfg = null;
      vm.runInNewContext(fs.readFileSync(js, "utf8"), { LabEngine: { init: (c) => { cfg = c; } } }, { timeout: 2000 });
      if (cfg) labInfo[d] = { title: String(cfg.title || d).replace(/^Lab \d+\s*[—-]\s*/, ""), objectives: cfg.objectives || [], steps: (cfg.steps || []).length, minutes: cfg.minutes || null, v2: true };
      if (cfg) labText[d] = String(cfg.scenario_es || cfg.scenario || "");
    } else {
      const t = (fs.readFileSync(P("labs", d, "index.html"), "utf8").match(/<title>([^<]+)<\/title>/) || [])[1] || d;
      labInfo[d] = { title: t.replace(/\s*\|.*$/, "").replace(/^Lab \d+\s*[—-]\s*/, ""), v2: false };
    }
  } catch (e) { labInfo[d] = { title: d, error: e.message }; }
}
write("shared/kit-manifest.js", "/* generado por scripts/build.mjs */\nwindow.SX_MANIFEST = " + JSON.stringify({
  built: new Date().toISOString(), questions: all.length, byDomain: Object.fromEntries(Object.entries(byDomain).map(([k, v]) => [k, v.length])),
  byObj: all.reduce((m, q) => { m[q.obj] = (m[q.obj] || 0) + 1; return m; }, {}), glossary: glossary.length, labs, labInfo,
}) + ";\n");
console.log("● Listo. Labs detectados:", labs.length);

/* ======================================================== curso guiado */
// Genera shared/course-data.js (lecciones, labs, prácticas, minutos y preguntas de repaso) y shared/checks.js
{
  const course = (await imp(P("scripts/course.mjs"))).default;
  const simSet = new Set([...ids(sets.sim1), ...ids(sets.sim2)]);
  const refIndex = {}, pageObjs = {};
  for (const q of all) {
    if (!q.ref) continue;
    const [pg, anc] = q.ref.split("#");
    (pageObjs[pg] = pageObjs[pg] || new Set()).add(q.obj);
    if (simSet.has(q.id)) continue;
    const byAnc = (refIndex[pg] = refIndex[pg] || {});
    (byAnc[anc || ""] = byAnc[anc || ""] || []).push(q.id);
  }
  const countWords = (h) => h.replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
  const clean = (t) => t.replace(/<a class="anchor"[\s\S]*?<\/a>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/^\s*\d+(\.\d+)*\.?\s+/, "").trim();
  function sectionsOf(page) {
    const html = fs.readFileSync(P(page), "utf8");
    const art = html.slice(html.indexOf("<article"), html.lastIndexOf("</article>"));
    return art.split(/(?=<h2 id=")/).map((part) => {
      const m = part.match(/^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/);
      const anchors = [...part.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
      return m ? { id: m[1], title: clean(m[2]), words: countWords(part), anchors } : { id: null, title: "Introducción", words: countWords(part), anchors };
    });
  }
  const TAIL = /resumen en ingl|glosario|cobertura|practica|pr[aá]ctica|siguientes pasos|autoevaluaci[oó]n final/i;
  // scripts/lessons-lock.json congela qué secciones (h2) forman cada lección. Así los ids de lección (w07-l3…),
  // de los que dependen el progreso y el repaso espaciado de cada alumno, no se mueven si el texto crece o se acorta.
  // Una página nueva se agrupa por palabras y se añade al lock. Para reagrupar a propósito: node scripts/build.mjs --relock
  const LOCK_FILE = P("scripts/lessons-lock.json");
  const RELOCK = process.argv.includes("--relock");
  const lock = !RELOCK && fs.existsSync(LOCK_FILE) ? JSON.parse(fs.readFileSync(LOCK_FILE, "utf8")) : {};
  let lockChanged = RELOCK;
  function lessonsOf(page) {
    if (lock[page]) {
      const secs = sectionsOf(page), groups = lock[page].map(() => ({ secs: [], words: 0 }));
      const where = {};
      lock[page].forEach((ids, gi) => ids.forEach((id) => { where[id] = gi; }));
      let gi = 0;
      for (const s of secs) {
        if (s.id && where[s.id] != null) gi = where[s.id]; // una h2 nueva se queda en la lección de la anterior
        groups[gi].secs.push(s);
        groups[gi].words += s.words;
      }
      const missing = Object.keys(where).filter((id) => !secs.some((s) => s.id === id));
      if (missing.length) console.warn("  ⚠ lessons-lock:", page, "ya no tiene las secciones", missing.join(", "));
      return groups.filter((g) => g.secs.length);
    }
    const groups = lessonsByWords(page);
    lock[page] = groups.map((g) => g.secs.filter((s) => s.id).map((s) => s.id));
    lockChanged = true;
    return groups;
  }
  function lessonsByWords(page) {
    const secs = sectionsOf(page), T = 2600, groups = [];
    let cur = null;
    for (const s of secs) {
      if (s.id === null) { cur = { secs: [s], words: s.words }; continue; }
      const last = cur || groups[groups.length - 1];
      const hasReal = groups.length || (cur && cur.secs.some((x) => x.id));
      if (TAIL.test(s.title) && last && hasReal) { last.secs.push(s); last.words += s.words; continue; }
      if (cur && cur.secs.some((x) => x.id) && cur.words >= T * 0.8 && cur.words + s.words > T * 1.3) { groups.push(cur); cur = null; }
      if (!cur) cur = { secs: [], words: 0 };
      cur.secs.push(s);
      cur.words += s.words;
    }
    if (cur) groups.push(cur);
    const studyOf = (g) => g.secs.filter((x) => !TAIL.test(x.title)).reduce((t, x) => t + x.words, 0);
    while (groups.length > 1 && studyOf(groups[groups.length - 1]) < 1400) {
      const l = groups.pop();
      groups[groups.length - 1].secs.push(...l.secs);
      groups[groups.length - 1].words += l.words;
    }
    return groups;
  }
  const round5 = (m) => Math.max(10, Math.round(m / 5) * 5);
  const nonSimCount = (objs) => all.filter((q) => objs.includes(q.obj) && !simSet.has(q.id)).length;
  const evalSize = { "eval-d1": sets.eval[1].length, "eval-d2": sets.eval[2].length, "eval-d3": sets.eval[3].length, "eval-d4": sets.eval[4].length };
  const activities = [], weeks = [];
  for (const w of course) {
    const wk = { n: w.week, dir: w.dir, title: w.title, readme: w.dir + "/README.html", activities: [], minutes: 0 };
    let lessonNo = 0;
    const add = (a) => { a.week = w.week; a.order = activities.length; activities.push(a); wk.activities.push(a.id); wk.minutes += a.minutes; };
    for (const it of w.items) {
      if (it.type === "theory") {
        if (!fs.existsSync(P(it.page))) { console.warn("  ✗ curso: no existe", it.page); continue; }
        const groups = lessonsOf(it.page);
        groups.forEach((g, gi) => {
          lessonNo++;
          const real = g.secs.filter((s) => s.id && !TAIL.test(s.title));
          const PRE = /fundamentos previos|para qu[eé] sirve|antes de empezar/i;
          const named = real.find((s) => !PRE.test(s.title)) || real[0];
          const first = real[0] || g.secs.find((s) => s.id) || g.secs[0];
          const studyWords = g.secs.filter((s) => !TAIL.test(s.title)).reduce((t, s) => t + s.words, 0);
          const anchors = g.secs.flatMap((s) => s.anchors);
          const qids = [...new Set(anchors.flatMap((a) => (refIndex[it.page] || {})[a] || []))];
          add({
            id: "w" + w.week + "-l" + lessonNo, type: "lesson", part: it.part || null,
            title: it.label
              ? it.label + (groups.length > 1 ? " (" + (gi + 1) + "/" + groups.length + ") · " + (named ? named.title : "Teoría") : "")
              : "Lección " + lessonNo + " · " + (named ? named.title : first ? first.title : "Teoría"),
            subtitle: real.map((s) => s.title).join(" · ").slice(0, 220),
            page: it.page, url: gi === 0 ? it.page : it.page + "#" + first.id,
            start: gi === 0 ? null : first.id, sections: g.secs.filter((s) => s.id).map((s) => s.id),
            minutes: round5(studyWords / 80), words: studyWords, // 80 palabras/min: prosa explicativa, con pausas para diagramas y QUIZ
            check: it.check && it.check.pool ? { pool: it.check.pool, anchors } : { ids: qids, objs: [...(pageObjs[it.page] || [])] },
          });
        });
      } else if (it.type === "lab") {
        const info = labInfo[it.lab];
        if (!info) { console.warn("  ✗ curso: lab no encontrado", it.lab); continue; }
        const num = (it.lab.match(/lab-(\d+)/) || [])[1];
        add({ id: "w" + w.week + "-" + it.lab, type: "lab", title: "Lab " + num + " · " + info.title, url: "labs/" + it.lab + "/index.html", page: "labs/" + it.lab + "/index.html", minutes: info.minutes || 45, objs: info.objectives || [], auto: true, check: { objs: info.objectives || [] } });
      } else if (it.type === "practice") {
        const n = nonSimCount(it.objs);
        add({ id: "w" + w.week + "-prac", type: "practice", title: "Práctica en inglés · objetivos " + it.objs.join(", "), subtitle: n + " preguntas con explicación de cada opción", url: "evaluaciones/practica.html?obj=" + it.objs.join(","), page: "evaluaciones/practica.html", minutes: Math.min(75, round5(n * 1.8)), objs: it.objs, auto: true, check: { none: true } });
      } else if (it.type === "flash") {
        const keys = it.glossary || [];
        add({ id: "w" + w.week + "-vocab", type: "flash", title: it.title || "Vocabulario de la semana (EN ↔ ES)", subtitle: "Flashcards con repetición espaciada; practica también ES → EN", url: "flashcards/flashcards-vocabulario.html" + (keys.length ? "?w=" + keys.join(",") : ""), page: "flashcards/flashcards-vocabulario.html", minutes: it.minutes || 15, check: { vocab: keys } });
      } else {
        const n = evalSize[it.id];
        add({ id: "w" + w.week + "-" + it.id, type: it.type, title: it.title, subtitle: it.note || "", url: it.url, page: it.url.split(/[?#]/)[0], minutes: it.minutes || (n ? round5(n * 1.8 + 10) : 30), auto: ["eval", "sim", "drill"].includes(it.type), diag: !!it.diag || undefined, check: it.check || { none: true } });
      }
    }
    weeks.push(wk);
  }
  const totalMin = activities.reduce((s, a) => s + a.minutes, 0);
  write("shared/course-data.js", "/* Estructura del curso (generado por scripts/build.mjs desde scripts/course.mjs) */\nwindow.SX_COURSE = " +
    JSON.stringify({ built: new Date().toISOString(), totalMin, weeks, activities }) + ";\nwindow.SX_SIM_IDS = " + JSON.stringify([...simSet]) + ";\n");
  // pools de repaso que no están en los bancos: drill de inglés y fundamentos (scripts/checks/*.mjs)
  const checks = {};
  if (fs.existsSync(drillFile)) checks.drill = ((await imp(drillFile)).default || []).map((q) => ({ ...q, pool: "drill" }));
  const chkDir = P("scripts/checks");
  const POOL_LABEL = { w01: "Cripto y PKI (semana 01)" };
  if (fs.existsSync(chkDir)) for (const f of fs.readdirSync(chkDir).filter((x) => x.endsWith(".mjs"))) { const k = f.replace(/\.mjs$/, ""); checks[k] = ((await imp(path.join(chkDir, f))).default || []).map((q) => ({ ...q, pool: k, domain: q.domain || POOL_LABEL[k] || k })); }
  // pool: origen de cada pregunta (permite llevar sus fallos a la cola de repaso); SX_CHECKS_DIAG: las que ya salen en el diagnóstico de nivelación
  write("shared/checks.js", "/* Preguntas de repaso fuera de los bancos (generado por scripts/build.mjs) */\nwindow.SX_CHECKS = " + JSON.stringify(checks) + ";\nwindow.SX_CHECKS_DIAG = " + JSON.stringify(DIAG_NIV_IDS) + ";\n");
  if (lockChanged) { fs.writeFileSync(LOCK_FILE, JSON.stringify(lock, null, 1) + "\n"); console.log("● lessons-lock.json actualizado (" + Object.keys(lock).length + " páginas)"); }
  const nl = activities.filter((a) => a.type === "lesson").length;
  console.log("● Curso:", weeks.length, "semanas ·", activities.length, "actividades (" + nl + " lecciones) · ~" + Math.round(totalMin / 60) + " h estimadas · repaso extra:", Object.entries(checks).map(([k, v]) => k + "(" + v.length + ")").join(", ") || "—");
}

/* ==================================================== búsqueda global */
// shared/search-index.js: [título, url, contexto, fragmento, tipo] de cada sección (h1-h3) de las páginas,
// de los labs, de las evaluaciones y de cada término del glosario. Lo usa shared/search.js (Ctrl+K).
{
  const strip = (h) => h.replace(/<a class="anchor"[\s\S]*?<\/a>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const cut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
  const SKIP_H = /^(contenido de esta p[aá]gina|glosario|checklist|materiales)$/i;
  const entries = [];
  for (const m of mds) {
    if (/^(CONTENT-GUIDE|README)\.md$/i.test(m)) continue;
    const rel = m.replace(/\.md$/i, ".html");
    if (!fs.existsSync(P(rel))) continue;
    const html = fs.readFileSync(P(rel), "utf8");
    const a0 = html.indexOf("<article"), a1 = html.lastIndexOf("</article>");
    const art = a0 >= 0 ? html.slice(a0, a1 > a0 ? a1 : undefined) : html;
    const h1m = art.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const pageTitle = h1m ? strip(h1m[1]) : rel;
    const wk = (rel.match(/^semana-(\d\d)/) || [])[1];
    const kind = wk ? "Semana " + wk : /^cheatsheets\//.test(rel) ? "Cheatsheet" : /^labs\//.test(rel) ? "Lab · guía" : "Referencia";
    const ctx = kind + " · " + cut(pageTitle.replace(/^Semana \d\d\s*[—-]\s*/, ""), 70);
    if (h1m) entries.push([cut(pageTitle, 120), rel, kind, "", "h1"]);
    const re = /<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
    let mm;
    while ((mm = re.exec(art))) {
      const title = strip(mm[3]).replace(/^\d+(\.\d+)*\.?\s+/, "");
      if (!title || SKIP_H.test(title)) continue;
      const rest = art.slice(re.lastIndex);
      const end = rest.search(/<h[1-3][\s>]/);
      const body = end >= 0 ? rest.slice(0, end) : rest;
      // términos en negrita de la sección: el buscador los usa como palabras clave (TGT, golden ticket, keytab…)
      const kw = [...new Set([...body.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].map((x) => strip(x[1])).filter((t) => t.length > 1 && t.length < 48))].slice(0, 40).join(" · ");
      entries.push([cut(title, 120), rel + "#" + mm[2], ctx, cut(strip(body.slice(0, 1600)), 150), "h" + mm[1], kw]);
    }
  }
  for (const d of labs) {
    const li = labInfo[d] || {}, num = (d.match(/lab-(\d+)/) || [])[1];
    entries.push(["Lab " + num + " · " + (li.title || d), "labs/" + d + "/index.html", "Lab PBQ" + (li.objectives && li.objectives.length ? " · objetivos " + li.objectives.join(", ") : ""), cut(strip(labText[d] || ""), 150), "lab"]);
  }
  const PAGES = [
    ["Diagnóstico de nivelación", "evaluaciones/nivelacion-diagnostico.html", "Semana 00 · 5 preguntas por certificación previa"],
    ["Diagnóstico inicial CAS-005", "evaluaciones/diagnostico-inicial.html", "Semana 01 · 40 preguntas de los 4 dominios"],
    ...["1", "2", "3", "4"].map((d) => ["Evaluación Dominio " + d + ": " + DNAME[d], "evaluaciones/eval-dominio-" + d + ".html", "Umbral del kit: 75 %"]),
    ["Simulacro final 1", "evaluaciones/simulacro-final-1.html", "90 preguntas · 165 min · modo examen"],
    ["Simulacro final 2", "evaluaciones/simulacro-final-2.html", "90 preguntas distintas · 165 min"],
    ["Práctica a medida", "evaluaciones/practica.html", "Elige objetivos, cantidad y modo"],
    ["Repasar mis errores", "evaluaciones/repaso.html", "Tu cola de fallos: salen tras 2 aciertos seguidos"],
    ["Drill: leer enunciados en inglés", "evaluaciones/drill-exam-english.html", "Exam English: el ask, el constraint y las trampas del enunciado"],
    ["Mi progreso", "progreso.html", "Horas cubiertas, dominio por objetivo, historial y exportar/importar"],
    ["Glosario EN ↔ ES", "glosario.html", "Todos los términos con traducción y frase de examen"],
    ["Flashcards de vocabulario", "flashcards/flashcards-vocabulario.html", "Repetición espaciada EN ↔ ES"],
  ];
  for (const [t, u, c] of PAGES) if (fs.existsSync(P(u.split("?")[0]))) entries.push([t, u, "Evaluaciones y herramientas", c, "page"]);
  for (const t of glossary) entries.push([t.en + " — " + t.es, "glosario.html?q=" + encodeURIComponent(t.en), "Glosario · " + WEEK_LABEL(t.w), cut(t.def || "", 140), "term"]);
  write("shared/search-index.js", "/* Índice de búsqueda (generado por scripts/build.mjs) */\nwindow.SX_SEARCH = " + inlineJSON(entries) + ";\n");
  console.log("● Búsqueda:", entries.length, "entradas ·", Math.round(fs.statSync(P("shared/search-index.js")).size / 1024), "KB");
}

/* ==================================================== acrónimos (tooltip al pasar el ratón) */
// shared/acronyms-data.js: { ACR: ["expansión en inglés", "español"] } para shared/abbr.js.
// Prioridad: scripts/acronyms-extra.mjs > acronyms.md > flashcards/acronimos.mjs > glosario ("Nombre largo (ACR)").
{
  const ext = fs.existsSync(P("scripts/acronyms-extra.mjs")) ? await imp(P("scripts/acronyms-extra.mjs")) : {};
  const EXTRA = ext.default || {}, EXCL = new Set(ext.EXCLUDE || []);
  const isKey = (k, curated) => (/^[A-Za-z0-9&/-]{2,12}$/.test(k) || k === "PCI DSS") && (curated || (k.match(/[A-Z]/g) || []).length >= 2) && !EXCL.has(k);
  const tidy = (s) => String(s == null ? "" : s).replace(/\*\*?|`/g, "").replace(/\s+/g, " ").trim().replace(/[.;:,]$/, "");
  const acr = {};
  const put = (k, en) => { k = String(k || "").trim(); en = tidy(en); if (isKey(k) && en && en !== k && !acr[k]) acr[k] = [en, ""]; };
  if (fs.existsSync(P("acronyms.md"))) {
    for (const line of fs.readFileSync(P("acronyms.md"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*$/);
      if (m && m[1] !== "Acronym" && !/^-+$/.test(m[1])) put(m[1], m[2].split(";")[0]);
    }
  }
  try { for (const c of (await imp(P("scripts/flashcards/acronimos.mjs"))).default || []) put(c.front, String(c.back).split(":")[0]); } catch (e) { /* sin mazo de acrónimos */ }
  // glosario: solo si la expansión empieza por la misma letra que el acrónimo ("Forward proxy (CASB)" no es una expansión)
  for (const t of glossary) {
    const m = String(t.en).match(/^(.+?)\s*\(([A-Za-z0-9&/-]{2,10})\)$/);
    if (m && m[1][0].toUpperCase() === m[2][0].toUpperCase()) put(m[2], m[1]);
  }
  let bad = 0;
  for (const [k, v] of Object.entries(EXTRA)) {
    if (!isKey(k, true)) { console.warn("  ⚠ acronyms-extra: clave no válida o excluida:", k); bad++; continue; }
    const en = tidy(v && v[0]) || (acr[k] ? acr[k][0] : "");
    if (en) acr[k] = [en, tidy(v && v[1])];
  }
  // español: del propio extra o del glosario (entrada "HMAC", "Nombre (HMAC)" o misma expansión)
  const esBy = {};
  const keep = (key, es) => { es = tidy(String(es || "").replace(/\s*\([^)]*\)\s*$/, "")); if (es && !esBy[key]) esBy[key] = es; };
  for (const t of glossary) {
    const en = String(t.en).trim(), m = en.match(/^(.+?)\s*\(([A-Za-z0-9&/-]{2,10})\)$/);
    if (acr[en]) keep(en, t.es);
    if (m && acr[m[2]] && m[1][0].toUpperCase() === m[2][0].toUpperCase()) keep(m[2], t.es);
    keep("~" + (m ? m[1] : en).toLowerCase(), t.es);
  }
  const out = {};
  for (const k of Object.keys(acr).sort((a, b) => a.localeCompare(b))) {
    let [en, es] = acr[k];
    es = es || esBy[k] || esBy["~" + en.toLowerCase()] || "";
    if (es.toLowerCase() === en.toLowerCase() || es === k) es = "";
    if (es) es = es.charAt(0).toUpperCase() + es.slice(1);
    out[k] = es ? [en, es] : [en];
  }
  write("shared/acronyms-data.js", "/* Acrónimos para el tooltip de las páginas (generado por scripts/build.mjs desde acronyms.md,\n * flashcards de acrónimos, glosario y scripts/acronyms-extra.mjs). Lo usa shared/abbr.js. */\nwindow.SX_ACRONYMS = " + inlineJSON(out) + ";\n");
  console.log("● Acrónimos:", Object.keys(out).length, "con tooltip ·", Object.values(out).filter((v) => v[1]).length, "con traducción" + (bad ? " · " + bad + " claves rechazadas" : ""));
}
