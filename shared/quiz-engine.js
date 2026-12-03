/* quiz-engine.js — motor de evaluaciones del kit SecurityX CAS-005
 *
 * QuizEngine.init({
 *   id: "eval-d1", title, subtitle,
 *   mode: "practice" | "exam",        // practice = feedback inmediato; exam = como el examen real
 *   allowModeSwitch: true,            // el usuario elige el modo en la pantalla inicial
 *   timedMinutes: 165,                // solo aplica en modo exam
 *   questions: [...] | select: { ids:[], objs:[], domains:[], mistakes:true, limit:n },
 *   pbqFirst: true,                   // en exam: preguntas order/match primero (como el examen real)
 *   passMark: 80, intro: "<p>html</p>"
 * })
 * Requiere sx-core.js. Acepta también el formato antiguo {objective, domain, stem, choices, answer, explanation}.
 */
/* Si la página no cargó sx-core.js (páginas antiguas), lo inyectamos antes del init */
if (typeof window.SX === "undefined" && document.currentScript && document.currentScript.src) {
  document.write("<script src=\"" + document.currentScript.src.replace(/[^/]+$/, "sx-core.js") + "\"></script>");
}
var QuizEngine = (function () {
  "use strict";
  var cfg, S, root, legacy, timerId;

  function $(id) { return document.getElementById(id); }

  function normalize(q) {
    var it = Object.assign({}, q);
    if (!it.type) it.type = Array.isArray(it.answer) ? "multi" : "single";
    if (!it.obj && /^\d\.\d$/.test(q.objective || "")) it.obj = q.objective;
    if (!it.obj && !it.domainLabel && q.domain) it.domainLabel = q.domain;
    return it;
  }

  function fromBank(sel) {
    var bank = window.SX_BANK || [];
    var out = bank;
    if (sel.ids) { var byId = {}; bank.forEach(function (q) { byId[q.id] = q; }); out = sel.ids.map(function (id) { return byId[id]; }).filter(Boolean); }
    if (sel.objs && sel.objs.length) out = out.filter(function (q) { return sel.objs.indexOf(q.obj) >= 0; });
    if (sel.domains && sel.domains.length) out = out.filter(function (q) { return sel.domains.indexOf(SX.domainOf(q.obj)) >= 0; });
    if (sel.mistakes) {
      var m = SX.store.get("mistakes", {});
      out = out.filter(function (q) { return m[q.id]; });
      // fallos de los pools de repaso (Completar, nivelación, drill), si la página carga checks.js
      if (!(sel.objs && sel.objs.length) && !(sel.domains && sel.domains.length) && window.SX_CHECKS) {
        var have = {}; out.forEach(function (q) { have[q.id] = 1; });
        Object.keys(window.SX_CHECKS).forEach(function (k) {
          (window.SX_CHECKS[k] || []).forEach(function (q) { if (q && q.id && m[q.id] && !have[q.id]) { have[q.id] = 1; out.push(q); } });
        });
      }
    }
    if (sel.unseen) { var h = SX.store.get("qhist", {}); out = out.filter(function (q) { return !h[q.id]; }); }
    if (sel.excludeSims && window.SX_SIM_IDS) { var sims = {}; window.SX_SIM_IDS.forEach(function (id) { sims[id] = 1; }); out = out.filter(function (q) { return !sims[q.id]; }); }
    if (sel.limit && out.length > sel.limit) out = SX.shuffle(out).slice(0, sel.limit);
    return out;
  }

  /* ------------------------------------------------------------ init */
  function init(c) {
    cfg = Object.assign({ mode: "practice", passMark: 80, shuffleQuestions: true, shuffleChoices: true, allowModeSwitch: false, pbqFirst: true }, c);
    if (c.mode === undefined && c.showImmediateFeedback === false) cfg.mode = "exam";
    if (c.mode === undefined && c.timedMinutes && c.showImmediateFeedback !== true) cfg.mode = "exam";
    root = $("quizApp") || $("quizRoot");
    legacy = !$("quizApp");
    if (!root) return;
    var pool = c.questions ? c.questions : c.select ? fromBank(c.select) : [];
    cfg.pool = pool.map(normalize);
    cfg.id = cfg.id || (location.pathname.split("/").pop() || "quiz").replace(/\.html$/, "");
    document.addEventListener("keydown", onKey);
    renderStart();
  }

  /* ---------------------------------------------------- pantalla inicial */
  function renderStart() {
    var n = cfg.pool.length;
    var head = legacy ? "" : '<h1 style="margin:0 0 6px">' + SX.esc(cfg.title || "Evaluación") + "</h1>" + (cfg.subtitle ? '<p class="meta" style="margin-top:0">' + SX.esc(cfg.subtitle) + "</p>" : "");
    var exam = cfg.mode === "exam";
    var h = '<div class="card">' + head;
    if (!n) {
      h += '<p>No hay preguntas para esta selección.</p>' + (cfg.emptyHtml || "") + "</div>";
      root.innerHTML = h;
      return;
    }
    h += '<div class="kpi" style="margin:12px 0"><div><b>' + n + "</b><span>preguntas</span></div>" +
      '<div><b id="kpiTime">' + (exam && cfg.timedMinutes ? cfg.timedMinutes + " min" : "Libre") + "</b><span>tiempo</span></div>" +
      '<div><b id="kpiMode">' + (exam ? "Examen" : "Práctica") + "</b><span>modo</span></div></div>";
    if (cfg.allowModeSwitch) {
      h += '<div class="btn-row" style="margin-top:4px"><button type="button" class="btn' + (!exam ? " active" : "") + '" data-mode="practice">Práctica — feedback inmediato</button>' +
        '<button type="button" class="btn' + (exam ? " active" : "") + '" data-mode="exam">Examen — sin feedback' + (cfg.timedMinutes ? ", " + cfg.timedMinutes + " min" : "") + "</button></div>";
    }
    h += cfg.intro || "";
    h += '<div class="callout callout-exam" style="margin-top:14px"><div class="callout-title"><span class="callout-icon"><span class="en-badge">EN</span></span><span class="callout-label">Método de lectura</span></div><div class="callout-body">' +
      "<ol><li>Lee primero la <strong>última frase</strong> (el <em>ask</em>): <strong>BEST, MOST, FIRST, LEAST, NEXT</strong>.</li>" +
      "<li>Subraya mentalmente el <strong>constraint</strong> del escenario (legacy, budget, compliance, downtime, OT safety...).</li>" +
      "<li>Descarta las opciones que violan el constraint; entre las restantes, elige la que resuelve el <em>ask</em>.</li></ol>" +
      '<p class="meta" style="margin:0">Atajos: <kbd>1</kbd>-<kbd>6</kbd> elegir · <kbd>Enter</kbd> comprobar/siguiente · <kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>M</kbd> marcar para revisar</p></div></div>';
    h += '<div class="btn-row"><label class="toggle" id="vocabWrap"' + (exam ? ' style="display:none"' : "") + '><input type="checkbox" id="vocabToggle"' + (SX.store.get("vocab", true) ? " checked" : "") +
      '> Ayuda de vocabulario (pasa el ratón por los términos subrayados)</label></div>';
    h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnStart">Comenzar</button>' +
      (cfg.backHref ? '<a class="btn" href="' + cfg.backHref + '">Volver</a>' : "") + "</div></div>";
    root.innerHTML = h;
    root.querySelectorAll("[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        cfg.mode = b.getAttribute("data-mode");
        renderStart();
      });
    });
    var vt = $("vocabToggle");
    if (vt) vt.addEventListener("change", function () { SX.store.set("vocab", vt.checked); });
    $("btnStart").addEventListener("click", start);
  }

  function start() {
    var exam = cfg.mode === "exam";
    var items = cfg.shuffleQuestions !== false ? SX.shuffle(cfg.pool) : cfg.pool.slice();
    if (exam && cfg.pbqFirst) {
      items = items.filter(function (q) { return q.type === "order" || q.type === "match"; }).concat(items.filter(function (q) { return q.type !== "order" && q.type !== "match"; }));
    }
    S = {
      states: items.map(function (q) { return SX.widgets.prepare(q, { shuffle: cfg.shuffleChoices }); }),
      idx: 0, flags: {}, startedAt: Date.now(), finished: false, review: null, exam: exam,
      vocab: !exam && SX.store.get("vocab", true),
    };
    if (exam && cfg.timedMinutes) {
      S.endsAt = Date.now() + cfg.timedMinutes * 60000;
      clearInterval(timerId);
      timerId = setInterval(tick, 1000);
    }
    renderQuestion();
  }

  function tick() {
    if (!S || S.finished) return clearInterval(timerId);
    var left = S.endsAt - Date.now();
    var t = $("qzTimer") || $("timer");
    if (t) {
      t.textContent = SX.fmtTime(left);
      t.style.color = left < 10 * 60000 ? "var(--bad)" : "";
    }
    if (left <= 0) { clearInterval(timerId); finish(true); }
  }

  /* ------------------------------------------------------- pregunta */
  function current() { return S.states[S.idx]; }
  function listForNav() { return S.review ? S.review : S.states.map(function (_, i) { return i; }); }

  function renderQuestion() {
    var st = current(), it = st.item;
    var exam = S.exam && !S.finished;
    var feedbackOn = S.finished || !S.exam;
    var nav = listForNav(), pos = nav.indexOf(S.idx);
    var answeredCount = S.states.filter(function (s) { return SX.widgets.touched(s); }).length;
    var okCount = S.states.filter(function (s) { return s.submitted && SX.widgets.evaluate(s).correct; }).length;
    var doneCount = S.states.filter(function (s) { return s.submitted; }).length;

    var bar = $("progressFill");
    var pct = ((pos + 1) / nav.length) * 100;
    if (bar) bar.style.width = pct + "%";
    var meta = $("qMeta");
    if (meta) meta.textContent = "Pregunta " + (pos + 1) + " / " + nav.length;

    var h = '<div class="exam-toolbar"><div class="left"><span class="badge badge-accent">' + (S.review ? "Revisión " : "Pregunta ") + (pos + 1) + " / " + nav.length + "</span>";
    if (exam && S.endsAt) h += '<span class="timer" id="qzTimer">' + SX.fmtTime(S.endsAt - Date.now()) + "</span>";
    if (!S.exam && !S.finished) h += '<span class="badge">Aciertos: ' + okCount + " / " + doneCount + "</span>";
    if (exam) h += '<span class="badge">Respondidas: ' + answeredCount + " / " + S.states.length + "</span>";
    h += '</div><div class="right">';
    if (!S.exam || S.finished) h += '<label class="toggle"><input type="checkbox" id="vocabLive"' + (S.vocab ? " checked" : "") + "> Vocabulario</label>";
    if (!S.finished) h += '<button type="button" class="btn btn-sm flag-btn' + (S.flags[S.idx] ? " on" : "") + '" id="btnFlag" title="Marcar para revisar (M)">⚑ ' + (S.flags[S.idx] ? "Marcada" : "Marcar") + "</button>";
    h += '<button type="button" class="btn btn-sm" id="btnGrid">▦ ' + (S.finished ? "Resultados" : "Revisar") + "</button>";
    if (!S.finished) h += '<button type="button" class="btn btn-sm btn-danger" id="btnEnd">Terminar</button>';
    h += "</div></div>";
    if (!legacy) h += '<div class="progress-bar"><span style="width:' + pct + '%"></span></div>';

    h += '<div class="card"><div class="q-meta meta" style="margin-bottom:8px">' +
      (S.exam && !S.finished ? "&nbsp;" : (it.obj ? "Objetivo " + it.obj + " · " + SX.esc(SX.objTitle(it.obj)) + " · " + SX.DOMAIN_ES[SX.domainOf(it.obj)] : SX.esc(it.domainLabel || ""))) +
      (it.diff && (!S.exam || S.finished) ? " · " + ["", "básica", "nivel examen", "difícil"][it.diff] : "") + "</div>";
    h += '<div class="q-stem" id="qStem">' + SX.fmt(it.stem) + "</div>";
    h += '<div id="qWidget">' + SX.widgets.render(st, { feedback: feedbackOn }) + "</div>";

    var canCheck = !S.exam && !st.submitted && !S.finished;
    if (canCheck && it.type !== "single") {
      h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnCheck"' + (SX.widgets.isAnswered(st) ? "" : " disabled") + ">Comprobar</button></div>";
    }
    if (st.submitted && feedbackOn) {
      var extra = "";
      if (it.stem_es) extra += '<details class="stem-es"><summary>Ver el enunciado en español</summary><div>' + SX.fmt(it.stem_es) + "</div></details>";
      var href = SX.theoryHref(it.obj, it.ref);
      if (href) extra += '<div class="obj-ref">📖 <a href="' + href + '" target="_blank">Repasar en la teoría</a>' + (it.obj ? " — objetivo " + it.obj : "") + (it.id ? ' · <span title="ID de la pregunta">' + SX.esc(it.id) + "</span>" : "") + "</div>";
      h += SX.widgets.feedback(st, { extra: extra });
    }

    h += '<div class="btn-row"><button type="button" class="btn" id="btnPrev"' + (pos <= 0 ? " disabled" : "") + ">← Anterior</button>";
    var last = pos === nav.length - 1;
    if (S.finished) h += '<button type="button" class="btn btn-primary" id="btnNext">' + (last ? "Ver resultados" : "Siguiente →") + "</button>";
    else h += '<button type="button" class="btn btn-primary" id="btnNext">' + (last ? (S.exam ? "Revisar y terminar" : "Terminar") : "Siguiente →") + "</button>";
    h += "</div></div>";
    // en modo examen, sin ayudas: los acrónimos no muestran su significado hasta terminar (como en Pearson VUE)
    if (exam) root.setAttribute("data-no-abbr", ""); else root.removeAttribute("data-no-abbr");
    root.innerHTML = h;

    if (S.vocab) SX.vocabularize($("qStem"));
    SX.widgets.bind($("qWidget"), st, function (kind) {
      if (!S.exam && it.type === "single" && kind === "select") { submit(st); return; }
      if (kind === "input-silent") { var b = $("btnCheck"); if (b) b.disabled = !SX.widgets.isAnswered(st); return; }
      renderQuestion();
    });
    bindToolbar();
  }

  function bindToolbar() {
    var b;
    if ((b = $("btnPrev"))) b.addEventListener("click", function () { move(-1); });
    if ((b = $("btnNext"))) b.addEventListener("click", function () { move(1); });
    if ((b = $("btnCheck"))) b.addEventListener("click", function () { submit(current()); });
    if ((b = $("btnFlag"))) b.addEventListener("click", toggleFlag);
    if ((b = $("btnGrid"))) b.addEventListener("click", function () { S.finished ? renderResults() : renderGrid(); });
    if ((b = $("btnEnd"))) b.addEventListener("click", confirmEnd);
    if ((b = $("vocabLive"))) b.addEventListener("change", function () { S.vocab = b.checked; SX.store.set("vocab", b.checked); renderQuestion(); });
  }

  function submit(st) {
    if (st.submitted || !SX.widgets.isAnswered(st)) return;
    st.submitted = true;
    if (!S.exam && (st.item.obj || st.item.pool)) SX.recordAnswer(st.item.id, SX.widgets.evaluate(st).correct);
    renderQuestion();
  }

  function move(d) {
    var nav = listForNav(), pos = nav.indexOf(S.idx) + d;
    if (pos < 0) return;
    if (pos >= nav.length) {
      if (S.finished) return renderResults();
      if (S.exam) return renderGrid(true);
      return confirmEnd();
    }
    S.idx = nav[pos];
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleFlag() {
    if (S.flags[S.idx]) delete S.flags[S.idx]; else S.flags[S.idx] = true;
    renderQuestion();
  }

  /* --------------------------------------------- cuadrícula de revisión */
  function renderGrid(fromEnd) {
    var unanswered = S.states.filter(function (s) { return !SX.widgets.isAnswered(s); }).length;
    var flagged = Object.keys(S.flags).length;
    var h = '<div class="card"><h2 style="margin-top:0">Revisión antes de terminar</h2>' +
      '<p class="meta">Como en Pearson VUE: puedes volver a cualquier pregunta. ' + unanswered + " sin responder · " + flagged + " marcadas.</p>" +
      '<div class="legend"><span><i style="background:var(--accent-soft);border-color:var(--accent)"></i>Respondida</span><span><i></i>Sin responder</span><span><i style="border-color:var(--warn)"></i>⚑ Marcada</span></div><div class="review-grid">';
    S.states.forEach(function (s, i) {
      var cls = (SX.widgets.isAnswered(s) ? "answered" : "") + (S.flags[i] ? " flagged" : "") + (i === S.idx ? " current" : "");
      h += '<button type="button" class="' + cls + '" data-go="' + i + '">' + (i + 1) + "</button>";
    });
    h += '</div><div class="btn-row"><button type="button" class="btn" id="btnBack">Volver a la pregunta</button>';
    if (flagged) h += '<button type="button" class="btn" id="btnFlagged">Ir a la primera marcada</button>';
    if (unanswered) h += '<button type="button" class="btn" id="btnUnans">Ir a la primera sin responder</button>';
    h += '<button type="button" class="btn btn-primary" id="btnFinish">Terminar y calificar</button></div></div>';
    root.innerHTML = h;
    root.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { S.idx = Number(b.getAttribute("data-go")); renderQuestion(); });
    });
    $("btnBack").addEventListener("click", renderQuestion);
    var f = $("btnFlagged");
    if (f) f.addEventListener("click", function () { S.idx = Number(Object.keys(S.flags)[0]); renderQuestion(); });
    var u = $("btnUnans");
    if (u) u.addEventListener("click", function () { S.idx = S.states.findIndex(function (s) { return !SX.widgets.isAnswered(s); }); renderQuestion(); });
    $("btnFinish").addEventListener("click", function () { confirmEnd(true); });
  }

  function confirmEnd(force) {
    var unanswered = S.states.filter(function (s) { return S.exam ? !SX.widgets.isAnswered(s) : !s.submitted; }).length;
    if (!force && unanswered && !confirm("Quedan " + unanswered + " preguntas sin " + (S.exam ? "responder" : "comprobar") + ". ¿Terminar igualmente?")) return;
    if (force === true && unanswered && !confirm("Quedan " + unanswered + " sin responder (cuentan como incorrectas). ¿Terminar?")) return;
    finish(false);
  }

  /* ------------------------------------------------------- resultados */
  function finish(timeout) {
    clearInterval(timerId);
    S.finished = true;
    S.timeout = timeout;
    S.endedAt = Date.now();
    var total = S.states.length, points = 0, correct = 0, byObj = {}, byDom = {};
    S.states.forEach(function (st) {
      var answered = SX.widgets.isAnswered(st);
      if (!st.submitted && answered) st.submitted = true;
      var ev = answered ? SX.widgets.evaluate(st) : { score: 0, correct: false };
      st.result = ev;
      if (!answered) st.submitted = true;
      points += ev.score;
      if (ev.correct) correct++;
      var o = st.item.obj || st.item.domainLabel || "—";
      var d = st.item.obj ? SX.domainOf(st.item.obj) : st.item.domainLabel || "—";
      (byObj[o] = byObj[o] || [0, 0]); byObj[o][0] += ev.score; byObj[o][1]++;
      (byDom[d] = byDom[d] || [0, 0]); byDom[d][0] += ev.score; byDom[d][1]++;
      if (S.exam && (st.item.obj || st.item.pool)) SX.recordAnswer(st.item.id, ev.correct);
    });
    S.summary = { total: total, points: points, correct: correct, pct: Math.round((points / total) * 100), byObj: byObj, byDom: byDom };
    SX.saveResult({
      quiz: cfg.id, title: cfg.title, mode: S.exam ? "exam" : "practice", date: new Date().toISOString(),
      pct: S.summary.pct, correct: correct, total: total, secs: Math.round((S.endedAt - S.startedAt) / 1000),
      byObj: byObj, byDom: byDom, timeout: !!timeout,
    });
    try { window.SXCourse && SXCourse.reportResult(S.summary.pct); } catch (e) {}
    renderResults();
  }

  function renderResults() {
    var s = S.summary, pass = s.pct >= cfg.passMark;
    var bar = $("progressFill");
    if (bar) bar.style.width = "100%";
    var verdict = cfg.verdictText ? cfg.verdictText : pass
      ? "Por encima de tu umbral (" + cfg.passMark + "%). Revisa igualmente las falladas: cada error es una pista de lo que el examen te puede preguntar."
      : s.pct >= 65
        ? "Nivel intermedio. Repasa los objetivos marcados en rojo/ámbar y vuelve a intentarlo en unos días."
        : "Aún no. Vuelve a la teoría de los objetivos más bajos, haz sus labs y repite con el modo práctica.";
    var mins = Math.round((S.endedAt - S.startedAt) / 60000);
    var h = '<div class="card"><div class="grid-2"><div><div class="score-big ' + (pass ? "pct-ok" : s.pct >= 65 ? "pct-warn" : "pct-low") + '">' + s.pct + "%</div>" +
      '<div class="score-sub">' + s.correct + " de " + s.total + " totalmente correctas" + (s.points !== s.correct ? " · " + s.points.toFixed(1) + " puntos con crédito parcial" : "") + "</div>" +
      '<div class="score-sub">Tiempo: ' + mins + " min" + (S.timeout ? " (se agotó el tiempo)" : "") + "</div></div>" +
      "<div><p>" + verdict + '</p><p class="meta">El examen real es pass/fail sin puntuación publicada; este kit usa ' + cfg.passMark + "% como objetivo de seguridad.</p></div></div>";

    h += "<h3>" + SX.esc(cfg.domainHeading || "Por dominio") + "</h3>";
    var domKeys = cfg.domainOrder ? cfg.domainOrder.filter(function (d) { return s.byDom[d]; }) : Object.keys(s.byDom).sort();
    var study = [], skim = [];
    domKeys.forEach(function (d) {
      var v = s.byDom[d], p = Math.round((v[0] / v[1]) * 100);
      h += '<div class="bar-row"><span>' + SX.esc(SX.DOMAINS[d] ? d + ". " + SX.DOMAIN_ES[d] : d) + '</span><div class="bar-track"><div class="bar-fill ' + SX.pctClass(p) + '" style="width:' + p + '%"></div></div><span>' + p + "%</span></div>";
      if (cfg.domainLinks && cfg.domainLinks[d]) (p < cfg.passMark ? study : skim).push('<a href="' + SX.esc(cfg.domainLinks[d]) + '">' + SX.esc(d) + "</a> (" + p + " %)");
    });
    // recomendación por bloque (p. ej. diagnóstico de nivelación: qué módulos estudiar)
    if (study.length || skim.length) {
      h += '<div class="callout callout-tip" style="margin-top:12px"><div class="callout-body">' +
        (study.length ? "<p><strong>Estudia completo:</strong> " + study.join(" · ") + "</p>" : "<p><strong>¡Base sólida!</strong> No necesitas estudiar ningún módulo completo.</p>") +
        (skim.length ? "<p><strong>Repasa en diagonal y pulsa Completar:</strong> " + skim.join(" · ") + "</p>" : "") + "</div></div>";
    }

    var objs = Object.keys(s.byObj).map(function (o) { var v = s.byObj[o]; return { o: o, p: Math.round((v[0] / v[1]) * 100), v: v }; })
      .sort(function (a, b) { return a.p - b.p; });
    if (objs.some(function (x) { return SX.OBJ[x.o]; })) {
      h += '<h3>Por objetivo (de más débil a más fuerte)</h3><div class="table-wrap"><table class="table"><thead><tr><th>Obj</th><th>Tema</th><th>Aciertos</th><th>%</th><th>Repasar</th></tr></thead><tbody>';
      objs.forEach(function (x) {
        var th = SX.theoryHref(x.o);
        h += "<tr><td>" + SX.esc(x.o) + "</td><td>" + SX.esc(SX.objTitle(x.o)) + "</td><td>" + (Math.round(x.v[0] * 10) / 10) + " / " + x.v[1] + '</td><td class="' + (x.p >= 80 ? "pct-ok" : x.p >= 65 ? "pct-warn" : "pct-low") + '">' + x.p + "%</td><td>" +
          (th ? '<a href="' + th + '">Teoría</a> · <a href="' + SX.root + "evaluaciones/practica.html?obj=" + x.o + '">Practicar</a>' : "") + "</td></tr>";
      });
      h += "</tbody></table></div>";
    }
    var wrong = S.states.map(function (st, i) { return st.result && !st.result.correct ? i : -1; }).filter(function (i) { return i >= 0; });
    h += '<div class="btn-row"><button type="button" class="btn btn-primary" id="btnRevAll">Revisar todas</button>' +
      (wrong.length ? '<button type="button" class="btn" id="btnRevWrong">Revisar solo las ' + wrong.length + " falladas</button>" : "") +
      '<button type="button" class="btn" id="btnRetry">Reintentar (nuevo orden)</button>' +
      '<a class="btn" href="' + SX.root + 'evaluaciones/repaso.html">Repasar mis errores</a>' +
      '<a class="btn" href="' + SX.root + 'progreso.html">Mi progreso</a></div></div>';
    root.removeAttribute("data-no-abbr");
    root.innerHTML = h;
    $("btnRevAll").addEventListener("click", function () { S.review = S.states.map(function (_, i) { return i; }); S.idx = 0; renderQuestion(); });
    var w = $("btnRevWrong");
    if (w) w.addEventListener("click", function () { S.review = wrong; S.idx = wrong[0]; renderQuestion(); });
    $("btnRetry").addEventListener("click", function () { S = null; renderStart(); });
    window.scrollTo({ top: 0 });
  }

  /* ---------------------------------------------------------- teclado */
  function onKey(e) {
    if (!S || !root) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (!document.getElementById("qWidget")) return;
    var st = current();
    if (/^[1-6]$/.test(e.key)) {
      var btns = root.querySelectorAll("#qWidget .option[data-orig]");
      var b = btns[Number(e.key) - 1];
      if (b && !b.disabled) { b.click(); e.preventDefault(); }
    } else if (e.key === "Enter") {
      var chk = $("btnCheck");
      if (chk && !chk.disabled) chk.click(); else { var n = $("btnNext"); if (n) n.click(); }
      e.preventDefault();
    } else if (e.key === "ArrowRight") { move(1); } else if (e.key === "ArrowLeft") { move(-1); } else if ((e.key === "m" || e.key === "M") && !S.finished) { toggleFlag(); }
    void st;
  }

  return { init: init, fromBank: fromBank };
})();
