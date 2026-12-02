/* lab-engine.js — laboratorios tipo PBQ del kit SecurityX CAS-005
 *
 * LabEngine.init({
 *   id, title, subtitle_es, objectives: ["2.4"], minutes,
 *   scenario (EN, HTML), scenario_es (ES, HTML), skills: [ES...],
 *   steps: [{ title, body, body_es, artifact: {title, lang, content} | [..],
 *             task: { type: single|multi|order|match|input, stem, stem_es, ...campos, hint, explanation },
 *             debrief }],
 *   takeaways: [ES...], theory: [{label, href}]
 * })
 * Compatibilidad: formato antiguo { steps: [{ title, body, question: { stem, options: [{text, correct, feedback}] }, summary }] }.
 * Requiere sx-core.js.
 */
/* Si la página no cargó sx-core.js (páginas antiguas), lo inyectamos antes del init */
if (typeof window.SX === "undefined" && document.currentScript && document.currentScript.src) {
  document.write("<script src=\"" + document.currentScript.src.replace(/[^/]+$/, "sx-core.js") + "\"></script>");
}
var LabEngine = (function () {
  "use strict";
  var cfg, root, legacy, idx, states, started;

  function $(id) { return document.getElementById(id); }

  function convertLegacy(step) {
    if (step.task || !step.question) return step;
    var q = step.question;
    var answer = q.options.findIndex(function (o) { return o.correct; });
    return Object.assign({}, step, {
      task: {
        type: "single", stem: q.stem,
        choices: q.options.map(function (o) { return o.text; }),
        answer: answer < 0 ? 0 : answer,
        rationale: q.options.map(function (o) { return o.feedback || ""; }),
        explanation: step.summary ? "<strong>Idea clave:</strong> " + step.summary : "",
      },
    });
  }

  function init(c) {
    cfg = c;
    cfg.steps = (c.steps || []).map(convertLegacy);
    root = $("labApp") || $("labRoot");
    legacy = !$("labApp");
    if (!root) return;
    states = cfg.steps.map(function (s) {
      if (!s.task) return null;
      var t = Object.assign({}, s.task);
      if (!t.type) t.type = Array.isArray(t.answer) ? "multi" : "single";
      return SX.widgets.prepare(t, { shuffle: true });
    });
    idx = 0;
    if (legacy) {
      var t = $("labTitle");
      if (t) t.textContent = cfg.title;
      var o = $("labObjectives");
      if (o && cfg.objectives) o.innerHTML = cfg.objectives.map(function (x) { return '<span class="badge">Obj ' + x + "</span>"; }).join("");
    }
    if (cfg.scenario) renderIntro(); else { started = true; renderStep(); }
  }

  function tasksCount() { return states.filter(Boolean).length; }

  function header() {
    if (legacy) return "";
    return '<div class="header"><div class="crumbs" style="margin-bottom:8px"><a href="' + SX.root + 'index.html">Hub</a> <span>›</span> <a href="' + SX.root + 'index.html#labs">Labs</a></div>' +
      '<h1>' + SX.esc(cfg.title) + "</h1>" + (cfg.subtitle_es ? '<div class="meta">' + SX.esc(cfg.subtitle_es) + "</div>" : "") +
      '<div class="lab-meta">' + (cfg.objectives || []).map(function (o) { return '<span class="badge">Obj ' + o + " · " + SX.esc(SX.objTitle(o)) + "</span>"; }).join("") +
      (cfg.minutes ? '<span class="badge">⏱ ~' + cfg.minutes + " min</span>" : "") + '<span class="badge">' + cfg.steps.length + " pasos · " + tasksCount() + " tareas</span></div></div>";
  }

  function renderIntro() {
    var best = (SX.store.get("labs", {})[cfg.id] || {}).best;
    var h = header() + '<div class="card"><h2 style="margin-top:0">Scenario briefing</h2><div class="scenario-body">' + SX.fmt(cfg.scenario) + "</div>";
    if (cfg.scenario_es) h += '<details class="scenario-es"><summary>Resumen en español</summary><div>' + SX.fmt(cfg.scenario_es) + "</div></details>";
    if (cfg.skills && cfg.skills.length) h += "<h3>Qué vas a practicar</h3><ul>" + cfg.skills.map(function (s) { return "<li>" + SX.fmt(s) + "</li>"; }).join("") + "</ul>";
    h += '<p class="meta">Formato PBQ: lee los artefactos (logs, configs, salidas de comandos) como lo harías en el examen. Las preguntas están en inglés; la retroalimentación, en español. Puedes pedir una pista en cada paso.</p>';
    if (best !== undefined) h += '<p class="meta">Tu mejor resultado en este lab: <strong>' + best + "%</strong></p>";
    h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnStartLab">Comenzar el lab</button></div></div>';
    root.innerHTML = h;
    $("btnStartLab").addEventListener("click", function () { started = true; renderStep(); });
  }

  function artifactsHtml(a) {
    if (!a) return "";
    var arr = Array.isArray(a) ? a : [a];
    return arr.map(function (x) {
      var long = String(x.content || "").split("\n").length > 22;
      return '<div class="artifact"><div class="artifact-head"><span>' + SX.esc(x.title || "artifact") + "</span><span>" + SX.esc(x.lang || "") +
        (long ? ' <button type="button" class="btn btn-sm art-expand" title="Ver el artefacto completo">⤢ expandir</button>' : "") +
        "</span></div><pre>" + SX.esc(x.content || "") + "</pre></div>";
    }).join("");
  }

  function renderStep() {
    var step = cfg.steps[idx], st = states[idx];
    var pct = ((idx + 1) / cfg.steps.length) * 100;
    var bar = $("progressFill");
    if (bar) bar.style.width = pct + "%";
    var lbl = $("progressLabel");
    if (lbl) lbl.textContent = "Paso " + (idx + 1) + " / " + cfg.steps.length;

    var h = header();
    if (!legacy) h += '<div class="progress-bar"><span style="width:' + pct + '%"></span></div>';
    h += '<div class="card lab-step active"><div class="meta">Paso ' + (idx + 1) + " de " + cfg.steps.length + "</div><h2 style=\"margin-top:4px\">" + SX.esc(step.title) + "</h2>";
    if (step.body) h += '<div class="scenario-body">' + SX.fmt(step.body) + "</div>";
    if (step.body_es) h += '<details class="scenario-es"><summary>En español</summary><div>' + SX.fmt(step.body_es) + "</div></details>";
    h += artifactsHtml(step.artifact);
    if (st) {
      var t = st.item;
      h += '<div class="q-stem" id="labStem" style="margin-top:14px"><strong>' + SX.fmt(t.stem) + "</strong></div>";
      h += '<div id="labWidget">' + SX.widgets.render(st, {}) + "</div>";
      if (!st.submitted) {
        h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnCheck"' + (SX.widgets.isAnswered(st) ? "" : " disabled") + ">Comprobar</button>";
        if (t.hint) h += '<details class="hint-box" style="flex:1"><summary>💡 Pista</summary><div>' + SX.fmt(t.hint) + "</div></details>";
        h += "</div>";
      } else {
        var extra = t.stem_es ? '<details class="stem-es"><summary>Ver la pregunta en español</summary><div>' + SX.fmt(t.stem_es) + "</div></details>" : "";
        h += SX.widgets.feedback(st, { extra: extra });
        if (step.debrief) h += '<div class="debrief"><strong>Debrief</strong><div style="margin-top:6px">' + SX.fmt(step.debrief) + "</div></div>";
      }
    } else if (step.debrief) {
      h += '<div class="debrief">' + SX.fmt(step.debrief) + "</div>";
    }
    var last = idx === cfg.steps.length - 1;
    h += '<div class="btn-row"><button type="button" class="btn" id="btnPrev"' + (idx === 0 ? " disabled" : "") + ">← Anterior</button>" +
      '<button type="button" class="btn btn-primary" id="btnNext"' + (st && !st.submitted ? " disabled" : "") + ">" + (last ? "Ver resultado" : "Siguiente →") + "</button></div></div>";
    root.innerHTML = h;
    root.querySelectorAll(".art-expand").forEach(function (b) {
      b.addEventListener("click", function () {
        var box = b.closest(".artifact");
        var on = box.classList.toggle("expanded");
        b.textContent = on ? "⤡ contraer" : "⤢ expandir";
      });
    });

    if (st && !st.submitted) {
      if (SX.store.get("vocab", true)) SX.vocabularize($("labStem"));
      SX.widgets.bind($("labWidget"), st, function (kind) {
        if (kind === "input-silent") { $("btnCheck").disabled = !SX.widgets.isAnswered(st); return; }
        renderStep();
      });
      $("btnCheck").addEventListener("click", function () {
        if (!SX.widgets.isAnswered(st)) return;
        st.submitted = true;
        renderStep();
      });
    }
    $("btnPrev").addEventListener("click", function () { if (idx > 0) { idx--; renderStep(); } });
    $("btnNext").addEventListener("click", function () {
      if (last) finish(); else { idx++; renderStep(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
  }

  function finish() {
    var n = 0, pts = 0;
    var rows = cfg.steps.map(function (s, i) {
      var st = states[i];
      if (!st) return "";
      n++;
      var ev = SX.widgets.evaluate(st);
      pts += ev.score;
      var mark = ev.correct ? '<span class="pct-ok">✓</span>' : ev.score > 0 ? '<span class="pct-warn">◐</span>' : '<span class="pct-low">✗</span>';
      return "<li>" + mark + " <strong>Paso " + (i + 1) + ":</strong> " + SX.esc(s.title) + "</li>";
    }).join("");
    var pct = n ? Math.round((pts / n) * 100) : 100;
    SX.saveLab(cfg.id || location.pathname, pct, cfg.title);
    try { window.SXCourse && SXCourse.reportResult(pct); } catch (e) {}
    var verdict = pct >= 85 ? "Excelente: decides como un arquitecto/ingeniero senior. Repite el lab en unas semanas sin mirar pistas."
      : pct >= 70 ? "Bien, pero repasa los pasos fallados: en el examen las PBQ suelen dar crédito parcial y cada punto cuenta."
      : "Vuelve a la teoría de los objetivos del lab y repítelo. Lee despacio los artefactos: la respuesta casi siempre está en un detalle.";
    var bar = $("progressFill");
    if (bar) bar.style.width = "100%";
    var h = header() + '<div class="card"><h2 style="margin-top:0">Resultado del laboratorio</h2><div class="score-big ' + (pct >= 85 ? "pct-ok" : pct >= 70 ? "pct-warn" : "pct-low") + '">' + pct + "%</div>" +
      '<p class="score-sub">' + pts.toFixed(1).replace(/\.0$/, "") + " de " + n + " puntos (las tareas de ordenar/emparejar dan crédito parcial)</p><p>" + verdict + "</p>" +
      '<h3>Resumen por paso</h3><ul style="list-style:none;padding-left:0">' + rows + "</ul>";
    if (cfg.takeaways && cfg.takeaways.length) h += "<h3>Ideas para llevarte al examen</h3><ul>" + cfg.takeaways.map(function (t) { return "<li>" + SX.fmt(t) + "</li>"; }).join("") + "</ul>";
    if (cfg.finishNote) h += "<p>" + SX.fmt(cfg.finishNote) + "</p>";
    if (cfg.theory && cfg.theory.length) h += "<h3>Repasar</h3><ul>" + cfg.theory.map(function (t) { return '<li><a href="' + t.href + '">' + SX.esc(t.label) + "</a></li>"; }).join("") + "</ul>";
    h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnRetry">Repetir el lab</button><a class="btn" href="' + SX.root + 'index.html#labs">Otros labs</a><a class="btn" href="' + SX.root + 'progreso.html">Mi progreso</a></div></div>';
    root.innerHTML = h;
    $("btnRetry").addEventListener("click", function () { init(cfg); });
    window.scrollTo({ top: 0 });
  }

  return { init: init };
})();
