/* course.js — curso guiado del kit SecurityX CAS-005
 * Barra fija de navegación (Anterior / Completar / Siguiente), progreso por horas,
 * repaso de 3 preguntas al completar, "Continuar donde lo dejaste" y panel del índice de semana.
 * Requiere sx-core.js y course-data.js (sx-core los carga solo si faltan).
 * Estado en SX.store "course": { done: { id: { t, status, score, of, pct } }, last: { id, page, url, y, t } }
 */
(function (global) {
  "use strict";
  var SX = global.SX, COURSE = global.SX_COURSE;
  if (!SX || !COURSE || global.SXCourse) return;

  var A = COURSE.activities.slice().sort(function (a, b) { return a.order - b.order; });
  var BY = {}, IDX = {};
  A.forEach(function (a, i) { BY[a.id] = a; IDX[a.id] = i; });
  var WEEKS = COURSE.weeks;
  var SIM = {};
  (global.SX_SIM_IDS || []).forEach(function (id) { SIM[id] = 1; });
  var ROOT = SX.root || "";

  var ICON = { lesson: "📖", lab: "🧪", practice: "📝", flash: "🃏", eval: "🎯", sim: "⏱️", drill: "🔁", page: "📄" };
  var KIND = { lesson: "Lección", lab: "Lab", practice: "Práctica", flash: "Vocabulario", eval: "Evaluación", sim: "Simulacro", drill: "Drill", page: "Página" };
  var BTN = { lesson: "Ir a la lección", lab: "Ir al lab", practice: "Hacer la práctica", flash: "Abrir flashcards", eval: "Hacer la evaluación", sim: "Hacer el simulacro", drill: "Abrir", page: "Abrir" };

  var $esc = SX.esc;
  function weekOf(n) { for (var i = 0; i < WEEKS.length; i++) if (WEEKS[i].n === n) return WEEKS[i]; return null; }

  /* ---------------------------------------------------------- estado */
  function st() {
    var s = SX.store.get("course", null);
    if (!s || typeof s !== "object") s = {};
    if (!s.done || typeof s.done !== "object") s.done = {};
    return s;
  }
  function save(s) {
    SX.store.set("course", s);
    try { document.dispatchEvent(new CustomEvent("sx-course-change")); } catch (e) {}
  }
  function isDone(id) { return !!st().done[id]; }

  function fmtH(min) {
    var h = Math.round(min / 6) / 10; // 1 decimal
    return String(h).replace(".", ",");
  }
  function progress() {
    var d = st().done, doneMin = 0, doneCount = 0;
    A.forEach(function (a) { if (d[a.id]) { doneMin += a.minutes; doneCount++; } });
    var tot = COURSE.totalMin || 1;
    return { doneMin: doneMin, totalMin: COURSE.totalMin, doneCount: doneCount, total: A.length, pct: Math.round(100 * doneMin / tot) };
  }
  function weekProgress(n) {
    var w = weekOf(String(n).padStart(2, "0")) || weekOf(String(n));
    if (!w) return null;
    var d = st().done, doneMin = 0, doneCount = 0;
    w.activities.forEach(function (id) { if (d[id]) { doneMin += BY[id].minutes; doneCount++; } });
    return { week: w, doneMin: doneMin, minutes: w.minutes, doneCount: doneCount, total: w.activities.length, pct: w.minutes ? Math.round(100 * doneMin / w.minutes) : 0 };
  }
  function firstPending(weekN) {
    var d = st().done;
    for (var i = 0; i < A.length; i++) {
      if (weekN && A[i].week !== weekN) continue;
      if (!d[A[i].id]) return A[i];
    }
    return null;
  }
  function next(a) { if (!a) return null; var i = IDX[a.id]; return i + 1 < A.length ? A[i + 1] : null; }
  function prev(a) { if (!a) return null; var i = IDX[a.id]; return i > 0 ? A[i - 1] : null; }

  function setDest(id) { try { sessionStorage.setItem("sx-course-dest", id); } catch (e) {} }
  function getDest() { try { return sessionStorage.getItem("sx-course-dest"); } catch (e) { return null; } }
  function go(a) {
    if (!a) return;
    setDest(a.id);
    location.href = ROOT + a.url;
  }
  function last() {
    var l = st().last;
    return l && BY[l.id] ? { a: BY[l.id], rec: l } : null;
  }
  function resumeUrl() {
    var l = st().last;
    if (!l || !l.url) return null;
    return ROOT + l.url + (l.url.indexOf("?") >= 0 ? "&" : "?") + "continuar=1";
  }

  /* ------------------------------------------------ actividad actual */
  var path = (function () { try { return decodeURI(location.href.split(/[?#]/)[0]); } catch (e) { return location.href.split(/[?#]/)[0]; } })();
  var qs = new URLSearchParams(location.search);
  function onPage(rel) { return path === rel || path.slice(-(rel.length + 1)) === "/" + rel; }
  function queryOf(url) { return new URLSearchParams((url.split("#")[0].split("?")[1]) || ""); }

  var cands = A.filter(function (a) { return onPage(a.page); });
  var weekIndex = null; // semana cuyo README es esta página
  if (!cands.length) {
    WEEKS.forEach(function (w) { if (onPage(w.readme)) weekIndex = w; });
  } else {
    var exact = cands.filter(function (a) {
      var aq = queryOf(a.url);
      return ["obj", "w"].every(function (k) { return (aq.get(k) || "") === (qs.get(k) || ""); });
    });
    // prácticas y vocabulario dependen de la query; el resto no
    var qDriven = cands.some(function (a) { return a.type === "practice" || a.type === "flash"; });
    cands = qDriven ? exact : (exact.length ? exact : cands);
  }
  var lessons = cands.filter(function (a) { return a.type === "lesson"; });
  var cur = null;
  if (cands.length) {
    if (cands.length === 1) cur = cands[0];
    else if (lessons.length === cands.length) cur = lessons[0];
    else {
      var dest = getDest();
      cur = cands.filter(function (a) { return a.id === dest; })[0] || cands.filter(function (a) { return !isDone(a.id); })[0] || cands[0];
    }
  }

  function current() { return cur; }

  /* Lección visible según el scroll: último <h2> del tramo cuyo top < 35 % de la ventana */
  var secMap = {};
  lessons.forEach(function (l) { (l.sections || []).forEach(function (id) { secMap[id] = l; }); });
  function lessonFromScroll() {
    if (lessons.length < 2) return lessons[0] || null;
    var hs = document.querySelectorAll(".doc h2[id]");
    var limit = window.innerHeight * 0.35, lastMapped = lessons[0], res = lessons[0];
    for (var i = 0; i < hs.length; i++) {
      if (secMap[hs[i].id]) lastMapped = secMap[hs[i].id];
      if (hs[i].getBoundingClientRect().top < limit) res = lastMapped; else break;
    }
    return res;
  }

  /* --------------------------------------------------- Continuar */
  var restoring = qs.get("continuar") === "1";
  var saveTimer = null, lastSave = 0;
  function saveLast() {
    saveTimer = null;
    if (!cur || restoring) return;
    var s = st();
    var url = cur.url.split("#")[0];
    s.last = { id: cur.id, page: cur.page, url: url, y: Math.round(window.pageYOffset || document.documentElement.scrollTop || 0), t: Date.now() };
    save(s);
    lastSave = Date.now();
  }
  function scheduleSave() {
    if (saveTimer || !cur) return;
    saveTimer = setTimeout(saveLast, Math.max(100, 1000 - (Date.now() - lastSave)));
  }

  function restoreScroll() {
    var l = st().last;
    var y = l && cur && l.page === cur.page ? l.y : 0;
    function apply() { if (y) window.scrollTo(0, y); }
    apply();
    setTimeout(apply, 350);
    setTimeout(function () {
      apply();
      restoring = false;
      try {
        var p = new URLSearchParams(location.search);
        p.delete("continuar");
        var q = p.toString();
        history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
      } catch (e) {}
      onScroll();
    }, 800);
  }

  /* ----------------------------------------------------------- barra */
  var bar = null, toastEl = null;

  function meter(done, total, cls) {
    var p = total ? Math.min(100, Math.round(100 * done / total)) : 0;
    return '<span class="sx-meter ' + (cls || "") + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i></span>';
  }
  function stateText(d) {
    if (!d) return "";
    var frac = d.of === 100 ? (d.pct != null ? " " + d.pct + " %" : "") : (d.score != null && d.of ? " " + d.score + "/" + d.of : "");
    if (d.status === "green") return "✓ Dominada" + frac;
    if (d.status === "amber") return "✓ Completada" + frac;
    return "↺ Repasar" + frac;
  }

  function currentWeek() { return cur ? weekOf(cur.week) : weekIndex; }

  function renderBar() {
    if (!bar) return;
    var p = progress(), h;
    var hours = '<div class="sx-cb-hours">' + meter(p.doneMin, p.totalMin) + '<span>' + fmtH(p.doneMin) + " h de " + fmtH(p.totalMin) + " h</span></div>";
    if (cur) {
      var w = weekOf(cur.week), pos = w.activities.indexOf(cur.id) + 1;
      var d = st().done[cur.id];
      var nxt = next(cur), prv = prev(cur);
      var info = '<div class="sx-cb-info"><div class="sx-cb-top">Semana ' + cur.week + " · " + pos + "/" + w.activities.length + '</div><div class="sx-cb-title" title="' + $esc(cur.title) + '">' + $esc(cur.title) + "</div>";
      if (lessons.length > 1 && cur.type === "lesson") info += '<div class="sx-cb-sub">Lección ' + (lessons.indexOf(cur) + 1) + " de " + lessons.length + " en esta página</div>";
      info += hours + "</div>";
      var cbtn;
      if (d) cbtn = '<button type="button" class="btn sx-cb-complete is-' + d.status + '" data-act="complete" aria-label="Actividad completada: ' + $esc(stateText(d)) + '. Pulsa para repetir el repaso o desmarcar">' + $esc(stateText(d).replace("Dominada", "Completada")) + "</button>";
      else cbtn = '<button type="button" class="btn sx-cb-complete" data-act="complete">✓ Completar</button>';
      bar.innerHTML = info + '<div class="sx-cb-actions">' +
        '<button type="button" class="btn sx-cb-prev" data-act="prev"' + (prv ? "" : " disabled") + ' aria-label="Actividad anterior"><span aria-hidden="true">←</span><b> Anterior</b></button>' +
        cbtn +
        '<button type="button" class="btn btn-primary sx-cb-next' + (d ? " hot" : "") + '" data-act="next" aria-label="' + (nxt ? "Siguiente: " + $esc(nxt.title) : "Ir a mi progreso") + '"' + (nxt ? ' title="' + $esc(nxt.title) + '"' : "") + "><b>" + (nxt ? "Siguiente" : "Mi progreso") + '</b> <span aria-hidden="true">→</span></button></div>';
    } else if (weekIndex) {
      var wp = weekProgress(weekIndex.n), fp = firstPending(weekIndex.n), wi = WEEKS.indexOf(weekIndex);
      var started = wp.doneCount > 0;
      var lbl = !fp ? "Semana completada ✓" : (started ? "Continuar semana" : "Empezar semana");
      bar.innerHTML = '<div class="sx-cb-info"><div class="sx-cb-top">Semana ' + weekIndex.n + ' · Índice</div><div class="sx-cb-title">' + $esc(weekIndex.title) + "</div>" + hours + "</div>" +
        '<div class="sx-cb-actions"><button type="button" class="btn sx-cb-prev" data-act="wprev"' + (wi > 0 ? "" : " disabled") + '><span aria-hidden="true">←</span><b> Semana anterior</b></button>' +
        '<button type="button" class="btn btn-primary sx-cb-next" data-act="wnext"><b>' + lbl + '</b> <span aria-hidden="true">→</span></button></div>';
    }
    sizeBody();
  }
  function sizeBody() {
    if (!bar) return;
    document.documentElement.style.setProperty("--cbar-h", bar.offsetHeight + "px");
  }

  // En el móvil la barra se aparta al bajar leyendo y vuelve al subir o al llegar al final de la página,
  // para que la lectura use toda la pantalla. En escritorio no se mueve.
  function autoHideBar() {
    var lastY = window.scrollY, ticking = false, mq = window.matchMedia("(max-width: 720px)");
    function update() {
      ticking = false;
      if (!bar) return;
      var y = window.scrollY, dy = y - lastY, root = document.documentElement;
      var atEnd = y + window.innerHeight >= root.scrollHeight - 60;
      var busy = root.classList.contains("sx-modal-open") || bar.contains(document.activeElement);
      if (!mq.matches || busy || atEnd || y < 120) bar.classList.remove("is-away");
      else if (dy > 8) bar.classList.add("is-away");
      else if (dy < -8) bar.classList.remove("is-away");
      if (Math.abs(dy) > 8 || atEnd) lastY = y;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    mq.addEventListener ? mq.addEventListener("change", update) : mq.addListener(update);
  }

  function goNext() {
    var n = next(cur);
    if (!n) { location.href = ROOT + "progreso.html"; return; }
    if (n.type === "lesson" && n.page === cur.page && onPage(n.page)) scrollToLesson(n); else go(n);
  }
  function goPrev() {
    var n = prev(cur);
    if (!n) return;
    if (n.type === "lesson" && n.page === cur.page && onPage(n.page)) scrollToLesson(n); else go(n);
  }
  var lockUntil = 0;
  function scrollToLesson(l) {
    var el = l.start ? document.getElementById(l.start) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    lockUntil = Date.now() + 1500;
    setTimeout(onScroll, 1600);
    if (cur !== l) { cur = l; renderBar(); scheduleSave(); }
  }

  function onBarClick(e) {
    var b = e.target.closest && e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    var act = b.getAttribute("data-act");
    if (act === "next") goNext();
    else if (act === "prev") goPrev();
    else if (act === "complete") openComplete(cur);
    else if (act === "wprev") { var i = WEEKS.indexOf(weekIndex); if (i > 0) location.href = ROOT + WEEKS[i - 1].readme; }
    else if (act === "wnext") {
      var fp = firstPending(weekIndex.n);
      if (fp) go(fp);
      else { var j = WEEKS.indexOf(weekIndex); location.href = ROOT + (WEEKS[j + 1] ? WEEKS[j + 1].readme : "progreso.html"); }
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (lessons.length > 1 && cur && cur.type === "lesson" && !restoring && Date.now() > lockUntil) {
        var l = lessonFromScroll();
        if (l && l !== cur) { cur = l; renderBar(); }
      }
      scheduleSave();
    });
  }

  function toast(msg, kind) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "sx-toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.className = "sx-toast show " + (kind || "");
    toastEl.textContent = msg;
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 5000);
  }

  function refresh() {
    renderBar();
    var wp = document.getElementById("sxWeekPanel");
    if (wp && weekIndex) fillWeekPanel(wp);
  }

  /* --------------------------------------- resultado automático */
  function reportResult(pct) {
    if (!cur) return;
    pct = Math.round(Number(pct) || 0);
    var s = st(), prevD = s.done[cur.id];
    // un diagnóstico se da por hecho con cualquier nota: su función es orientar, no aprobar
    var status = cur.diag ? "green" : pct >= 80 ? "green" : pct >= 60 ? "amber" : "review";
    if (!prevD || (prevD.pct == null ? -1 : prevD.pct) < pct || prevD.of !== 100) {
      s.done[cur.id] = { t: Date.now(), status: status, score: pct, of: 100, pct: pct };
      save(s);
    }
    refresh();
    var nx = next(cur);
    toast(cur.diag ? "Diagnóstico registrado (" + pct + " %). Usa el resultado por bloque para decidir qué estudiar y pulsa Siguiente." : status === "green" ? "¡Muy bien! Actividad completada (" + pct + " %)." : status === "amber" ? "Actividad completada (" + pct + " %). Conviene repasar los fallos." : "Registrada con " + pct + " %: te recomendamos repasar antes de seguir.", status);
    var nb = bar && bar.querySelector(".sx-cb-next");
    if (nb) { nb.classList.add("hot"); }
    void nx;
  }

  /* ------------------------------------------------ modal de repaso */
  var M = null, gen = 0;
  var loaded = {};
  function loadScript(rel) {
    if (loaded[rel]) return loaded[rel];
    loaded[rel] = new Promise(function (res) {
      var s = document.createElement("script");
      s.src = ROOT + rel;
      s.onload = function () { res(true); };
      s.onerror = function () { res(false); };
      document.head.appendChild(s);
    });
    return loaded[rel];
  }
  function bankHas(d) { return (global.SX_BANK || []).some(function (q) { return String(q.obj || "").charAt(0) === d; }); }
  function ensureData(chk) {
    var jobs = [], doms = {};
    (chk.ids || []).concat(chk.objs || []).forEach(function (x) { doms[String(x).charAt(0)] = 1; });
    Object.keys(doms).forEach(function (d) { if (/^[1-4]$/.test(d) && !bankHas(d)) jobs.push(loadScript("shared/banks/bank-d" + d + ".js")); });
    if ((chk.pool || chk.drill) && !global.SX_CHECKS) jobs.push(loadScript("shared/checks.js"));
    if (chk.vocab && !global.SX_GLOSSARY) jobs.push(loadScript("shared/glossary-data.js"));
    return Promise.all(jobs);
  }
  function okType(q) { return q && (q.type === "single" || q.type === "multi") && q.choices && q.choices.length > 1; }

  function pickQuestions(a) {
    var c = a.check || {}, out = [], used = {};
    function take(list, src, n) {
      list = SX.shuffle(list);
      for (var i = 0; i < list.length && out.length < n; i++) {
        var q = list[i], k = q.id || q.stem;
        if (used[k]) continue;
        used[k] = 1; out.push({ item: q, src: src });
      }
    }
    var bank = (global.SX_BANK || []).filter(function (q) { return okType(q) && !SIM[q.id]; });
    if (c.none) return out;
    if (c.vocab) return vocabQuestions(c.vocab);
    if (c.drill) {
      take(((global.SX_CHECKS || {}).drill || []).filter(okType), "check", 3);
    } else if (c.pool) {
      var arr = ((global.SX_CHECKS || {})[c.pool] || []).filter(okType), an = c.anchors || [];
      var matched = arr.filter(function (q) { var h = String(q.ref || "").split("#")[1]; return h && an.indexOf(h) >= 0; });
      // primero las que no salen en el diagnóstico de nivelación (para no repetir lo que ya respondiste)
      var DG = {}; (global.SX_CHECKS_DIAG || []).forEach(function (id) { DG[id] = 1; });
      var fresh = function (q) { return !DG[q.id]; };
      take(matched.filter(fresh), "check", 3);
      take(matched, "check", 3);
      take(arr.filter(fresh), "check", 3);
      take(arr, "check", 3);
    } else {
      var ids = {};
      (c.ids || []).forEach(function (i) { ids[i] = 1; });
      take(bank.filter(function (q) { return ids[q.id]; }), "bank", 3);
      var objs = {};
      (c.objs || []).forEach(function (o) { objs[o] = 1; });
      take(bank.filter(function (q) { return objs[q.obj]; }), "bank", 3);
    }
    return out;
  }
  function vocabQuestions(list) {
    var g = (global.SX_GLOSSARY || []).filter(function (t) { return t && t.en && t.es && (!list.length || list.indexOf(t.w) >= 0); });
    var seen = {}, uniq = [];
    g.forEach(function (t) { var k = t.en.toLowerCase(); if (!seen[k]) { seen[k] = 1; uniq.push(t); } });
    var picks = SX.shuffle(uniq).slice(0, 3);
    return picks.map(function (t) {
      var ds = [], dseen = {}; dseen[t.es] = 1;
      SX.shuffle(uniq).forEach(function (x) { if (ds.length < 3 && !dseen[x.es]) { dseen[x.es] = 1; ds.push(x.es); } });
      return {
        src: "vocab",
        item: {
          id: null, type: "single", noShuffle: false,
          stem: "¿Qué significa «" + $esc(t.en) + "»?",
          choices: [t.es].concat(ds), answer: 0,
          explanation: "**" + $esc(t.en) + "** = " + $esc(t.es) + ". " + $esc(t.def || "") + (t.ex ? '<br><em>' + SX.fmt($esc(t.ex)) + "</em>" : ""),
        },
      };
    });
  }

  function focusables() {
    return M ? Array.prototype.slice.call(M.box.querySelectorAll("button:not([disabled]), a[href], select, input, [tabindex]:not([tabindex='-1'])")) : [];
  }
  function onModalKey(e) {
    if (!M) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeModal(); return; }
    if (e.key === "Tab") {
      var f = focusables();
      if (f.length) {
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
      }
    }
    // los atajos de la página (quiz, flashcards...) no deben recibir la tecla
    e.stopPropagation();
  }
  function openModal(a, title) {
    closeModal(true);
    var bg = document.createElement("div");
    bg.className = "sx-cmodal-bg";
    bg.innerHTML = '<div class="sx-cmodal" role="dialog" aria-modal="true" aria-labelledby="sxCmTitle" tabindex="-1">' +
      '<div class="sx-cm-head"><div><div class="sx-cm-kicker">' + $esc(title) + '</div><h2 id="sxCmTitle" class="sx-cm-title">' + $esc(a.title) + '</h2></div><button type="button" class="btn btn-sm sx-cm-x" data-cm="close" aria-label="Cerrar">✕</button></div>' +
      '<div class="sx-cm-body"></div><div class="sx-cm-foot"></div></div>';
    document.body.appendChild(bg);
    document.documentElement.classList.add("sx-modal-open");
    M = { a: a, bg: bg, box: bg.firstChild, body: bg.querySelector(".sx-cm-body"), foot: bg.querySelector(".sx-cm-foot"), prevFocus: document.activeElement };
    bg.addEventListener("mousedown", function (e) { if (e.target === bg) closeModal(); });
    bg.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-cm]");
      if (!b || !M) return;
      var act = b.getAttribute("data-cm");
      if (act === "close") closeModal();
      else if (M.onAct) M.onAct(act);
    });
    window.addEventListener("keydown", onModalKey, true);
    window.addEventListener("keyup", stopKey, true);
    window.addEventListener("keypress", stopKey, true);
    M.box.focus();
    return M;
  }
  function stopKey(e) { if (M) e.stopPropagation(); }
  function closeModal(silent) {
    if (!M) return;
    var m = M; M = null; gen++;
    window.removeEventListener("keydown", onModalKey, true);
    window.removeEventListener("keyup", stopKey, true);
    window.removeEventListener("keypress", stopKey, true);
    m.bg.remove();
    document.documentElement.classList.remove("sx-modal-open");
    if (!silent && m.prevFocus && m.prevFocus.focus) { try { m.prevFocus.focus(); } catch (e) {} }
  }

  function openComplete(a) {
    a = a || cur;
    if (!a) return;
    var d = st().done[a.id];
    if (d) {
      var m = openModal(a, "Actividad completada");
      m.body.innerHTML = '<div class="sx-cm-res is-' + d.status + '"><strong>' + $esc(stateText(d)) + '</strong><p>' + (d.status === "review" ? "La marcaste como completada, pero se recomendaba repasarla." : "Ya la tienes completada.") + " ¿Qué quieres hacer?</p></div>";
      m.foot.innerHTML = '<button type="button" class="btn btn-primary" data-cm="repeat">↻ Repetir el repaso</button><button type="button" class="btn btn-danger" data-cm="undo">Desmarcar</button><button type="button" class="btn" data-cm="close">Cerrar</button>';
      m.onAct = function (act) {
        if (act === "repeat") startReview(a);
        else if (act === "undo") { var s = st(); delete s.done[a.id]; save(s); closeModal(); refresh(); }
      };
      var f = m.foot.querySelector("button"); if (f) f.focus();
      return;
    }
    startReview(a);
  }

  function startReview(a, mode) {
    var nDue = mode === "spaced" ? dueReviews().length : 0;
    var m = openModal(a, mode === "spaced" ? "Repaso espaciado · " + nDue + (nDue === 1 ? " pendiente" : " pendientes") : "Repaso rápido");
    var g = gen;
    m.body.innerHTML = '<p class="meta">Preparando preguntas…</p>';
    var c = a.check || {};
    ensureData(c).then(function () {
      if (!M || gen !== g) return;
      var items = pickQuestions(a);
      if (!items.length && mode === "spaced") { spacedRecord(a, 1, 1); startSpaced(); return; }
      if (!items.length) renderSimple(a, c.none);
      else renderQuiz(a, items, mode);
    });
  }

  /* ------------------------------------------------ repaso espaciado */
  // Cada lección completada vuelve a preguntarse a los 2, 7, 21 y 60 días (3 preguntas).
  // Con ≥ 2/3 sube de nivel; con menos vuelve mañana y empieza otra vez el ciclo.
  var SPACED = [2, 7, 21, 60], DAY = 864e5;
  function spacedEligible(a) { return !!(a && !a.auto && a.check && !a.check.none); }
  function spacedInfo(a, s) {
    var d = s.done[a.id];
    if (!d || !spacedEligible(a)) return null;
    return (s.rev || {})[a.id] || { n: 0, due: (d.t || Date.now()) + SPACED[0] * DAY };
  }
  function dueReviews(now) {
    now = now || Date.now();
    var s = st(), out = [];
    A.forEach(function (a) { var r = spacedInfo(a, s); if (r && r.n < SPACED.length && r.due && r.due <= now) out.push({ a: a, due: r.due }); });
    out.sort(function (x, y) { return x.due - y.due; });
    return out.map(function (x) { return x.a; });
  }
  function spacedStats() {
    var s = st(), now = Date.now(), pending = 0, consolidated = 0, nextDue = null;
    A.forEach(function (a) {
      var r = spacedInfo(a, s);
      if (!r) return;
      if (r.n >= SPACED.length) { consolidated++; return; }
      if (r.due <= now) pending++;
      else if (!nextDue || r.due < nextDue) nextDue = r.due;
    });
    return { due: pending, consolidated: consolidated, next: nextDue };
  }
  function spacedRecord(a, ok, n) {
    var s = st();
    s.rev = s.rev || {};
    var r = spacedInfo(a, s) || { n: 0 };
    var good = n ? ok / n >= 2 / 3 : true;
    var stage = good ? r.n + 1 : 0;
    var days = good ? (stage < SPACED.length ? SPACED[stage] : null) : 1;
    s.rev[a.id] = { n: stage, due: days ? Date.now() + days * DAY : null, last: Date.now(), ok: ok, of: n };
    save(s);
    return { good: good, days: days };
  }
  function startSpaced() {
    var due = dueReviews();
    if (!due.length) { closeModal(true); toast("No tienes repasos pendientes hoy. ¡Al día!", "green"); return; }
    startReview(due[0], "spaced");
  }

  function nextBtns(a) {
    var n = next(a);
    return '<button type="button" class="btn btn-primary" data-cm="next">' + (n ? "Siguiente →" : "Ver mi progreso →") + '</button><button type="button" class="btn" data-cm="close">Cerrar</button>';
  }
  function mark(a, status, score, of) {
    var s = st();
    s.done[a.id] = { t: Date.now(), status: status, score: score, of: of, pct: of ? Math.round(100 * score / of) : null };
    save(s);
    refresh();
  }

  function renderSimple(a, none) {
    var m = M;
    m.body.innerHTML = '<p>' + (none ? "Esta actividad se completa sola cuando la terminas. Si ya la has hecho, puedes marcarla ahora." : "No hay preguntas de repaso disponibles para esta actividad.") + "</p>";
    m.foot.innerHTML = '<button type="button" class="btn btn-primary" data-cm="mark">✓ Marcar como completada</button><button type="button" class="btn" data-cm="close">Cancelar</button>';
    m.onAct = function (act) {
      if (act === "mark") {
        mark(a, "green", null, null);
        m.body.innerHTML = '<div class="sx-cm-res is-green"><strong>✓ Completada</strong><p>Actividad marcada como completada.</p></div>';
        m.foot.innerHTML = nextBtns(a);
        m.onAct = function (x) { if (x === "next") { closeModal(true); goNext(); } };
        var b = m.foot.querySelector("button"); if (b) b.focus();
      }
    };
    var f = m.foot.querySelector("button"); if (f) f.focus();
  }

  function renderQuiz(a, items, mode) {
    var m = M, g = gen;
    var qs2 = items.map(function (x) { return { src: x.src, st: SX.widgets.prepare(x.item) }; });
    var n = qs2.length;
    var html = '<p class="meta sx-cm-intro">' + n + (n === 1 ? " pregunta" : " preguntas") + ' para comprobar lo que has aprendido. Responde todas y pulsa «Comprobar».</p>';
    qs2.forEach(function (q, i) {
      html += '<section class="sx-cm-q" data-q="' + i + '"><div class="sx-cm-qn">Pregunta ' + (i + 1) + " de " + n + '</div><div class="sx-cm-stem">' + SX.fmt(q.st.item.stem) + "</div>" +
        (q.st.item.stem_es ? '<details class="sx-cm-es"><summary>Ver enunciado en español</summary><div>' + SX.fmt(q.st.item.stem_es) + "</div></details>" : "") +
        '<div class="sx-cm-w"></div><div class="sx-cm-fb"></div></section>';
    });
    m.body.innerHTML = html;
    m.foot.innerHTML = '<span class="sx-cm-count" id="sxCmCount"></span><button type="button" class="btn btn-primary" data-cm="check" id="sxCmCheck" disabled>Comprobar</button>';
    var graded = false;
    function paint(i) {
      var q = qs2[i], box = m.body.querySelector('[data-q="' + i + '"] .sx-cm-w');
      box.innerHTML = SX.widgets.render(q.st);
      SX.widgets.bind(box, q.st, function () { paint(i); update(); });
    }
    function update() {
      var k = qs2.filter(function (q) { return SX.widgets.isAnswered(q.st); }).length;
      var c = m.foot.querySelector("#sxCmCount"), b = m.foot.querySelector("#sxCmCheck");
      if (c) c.textContent = k + " de " + n + " respondidas";
      if (b) b.disabled = k < n;
    }
    qs2.forEach(function (q, i) { paint(i); });
    update();
    m.onAct = function (act) {
      if (gen !== g) return;
      if (act === "check" && !graded) grade();
      else if (act === "next") { closeModal(true); goNext(); }
      else if (act === "again") startReview(a, mode);
      else if (act === "snext") startSpaced();
      else if (act === "study") { closeModal(true); studyLesson(a); }
      else if (act === "force") {
        mark(a, "review", result.ok, n);
        m.foot.innerHTML = '<span class="sx-cm-sum is-review">Marcada como completada (repasar más adelante)</span>' + nextBtns(a);
        var b = m.foot.querySelector("[data-cm=next]"); if (b) b.focus();
      }
    };
    var result = { ok: 0 };
    function grade() {
      graded = true;
      var ok = 0, fails = [];
      qs2.forEach(function (q, i) {
        q.st.submitted = true;
        var ev = SX.widgets.evaluate(q.st);
        if (ev.correct) ok++; else fails.push(i + 1);
        // banco y pools de repaso: los fallos entran en la cola de "Repasar mis errores"
        if ((q.src === "bank" || q.st.item.pool) && q.st.item.id) SX.recordAnswer(q.st.item.id, ev.correct);
        paint(i);
        m.body.querySelector('[data-q="' + i + '"] .sx-cm-fb').innerHTML = SX.widgets.feedback(q.st);
      });
      result.ok = ok;
      if (mode === "spaced") {
        // repaso espaciado: no cambia el estado de la lección, solo su calendario
        var res = spacedRecord(a, ok, n), rest = dueReviews().length;
        var msg = ok + "/" + n + " · " + (res.good ? (res.days ? "Bien: volverá dentro de " + res.days + " días." : "¡Consolidada! Ya no volverá a salir.") : "Conviene repasarla: volverá mañana.");
        m.foot.innerHTML = '<span class="sx-cm-sum is-' + (ok === n ? "green" : res.good ? "amber" : "review") + '">' + $esc(msg) + '</span><div class="sx-cm-btns">' +
          (rest ? '<button type="button" class="btn btn-primary" data-cm="snext">Siguiente repaso (' + rest + ") →</button>" : '<span class="sx-cm-sum is-green">✓ Repasos de hoy terminados</span>') +
          (res.good ? "" : '<a class="btn" href="' + ROOT + a.url + '" data-sx-go="' + a.id + '">Abrir la lección</a>') +
          '<button type="button" class="btn" data-cm="close">Cerrar</button></div>';
        var sb = m.foot.querySelector("[data-cm=snext]") || m.foot.querySelector("[data-cm=close]"); if (sb) sb.focus();
        m.body.scrollTop = 0;
        return;
      }
      var kind = a.type === "lesson" ? "Lección" : "Actividad";
      var head, cls, tail = "";
      if (ok === n) { head = "¡" + kind + " dominada! " + ok + "/" + n; cls = "green"; mark(a, "green", ok, n); }
      else if (ok / n >= 2 / 3) {
        head = ok + "/" + n + " · Completada. Conviene repasar " + (fails.length > 1 ? "las preguntas " : "la pregunta ") + fails.join(", ") + " (revisa la explicación).";
        cls = "amber"; mark(a, "amber", ok, n);
      } else {
        head = ok + "/" + n + " · Te recomendamos repasar la " + (a.type === "lesson" ? "lección" : "actividad") + " antes de seguir.";
        cls = "review";
      }
      if (cls === "review") {
        m.foot.innerHTML = '<span class="sx-cm-sum is-review">' + $esc(head) + '</span><div class="sx-cm-btns"><button type="button" class="btn btn-primary" data-cm="study">Repasar la ' + (a.type === "lesson" ? "lección" : "actividad") + '</button><button type="button" class="btn" data-cm="force">Marcar como completada igualmente</button><button type="button" class="btn btn-sm" data-cm="again">Otras preguntas</button></div>';
        var s0 = m.foot.querySelector("[data-cm=study]"); if (s0) s0.focus();
      } else {
        m.foot.innerHTML = '<span class="sx-cm-sum is-' + cls + '">' + $esc(head) + "</span><div class=\"sx-cm-btns\">" + nextBtns(a) + "</div>";
        var nb = m.foot.querySelector("[data-cm=next]"); if (nb) nb.focus();
      }
      void tail;
      m.body.scrollTop = 0;
    }
  }
  function studyLesson(a) {
    var el = a.start ? document.getElementById(a.start) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------- tarjetas de actividad */
  function cardHtml(a, nextId) {
    var d = st().done[a.id];
    var cls = "sxw-card" + (d ? " is-" + d.status : "") + (a.id === nextId ? " is-next" : "");
    var sub = a.subtitle ? '<div class="sxw-sub">' + $esc(a.subtitle) + "</div>" : "";
    return '<li class="' + cls + '"><span class="sxw-ico" aria-hidden="true">' + (ICON[a.type] || "📄") + '</span><div class="sxw-body"><div class="sxw-title">' + $esc(a.title) + "</div>" + sub +
      '<div class="sxw-meta">' + KIND[a.type] + " · " + a.minutes + " min</div></div>" +
      '<span class="sxw-state">' + (d ? $esc(stateText(d)) : '<span class="sxw-pend">Pendiente</span>') + "</span>" +
      '<a class="btn btn-sm sxw-btn' + (a.id === nextId ? " btn-primary" : "") + '" href="' + ROOT + a.url + '" data-sx-go="' + a.id + '">' + BTN[a.type] + "</a></li>";
  }
  function weekCards(n) {
    var w = weekOf(n);
    if (!w) return "";
    var fp = firstPending(n);
    return '<ol class="sxw-list">' + w.activities.map(function (id) { return cardHtml(BY[id], fp && fp.id); }).join("") + "</ol>";
  }

  function fillWeekPanel(el) {
    var w = weekIndex, wp = weekProgress(w.n), fp = firstPending(w.n);
    var started = wp.doneCount > 0;
    var cta = fp
      ? '<a class="btn btn-primary sxw-cta" href="' + ROOT + fp.url + '" data-sx-go="' + fp.id + '">▶ ' + (started ? "Continuar: " + $esc(fp.title) : "Empezar la semana") + "</a>"
      : '<span class="sxw-allok">✓ ¡Semana completada!</span>';
    el.innerHTML = '<div class="sxw-head"><div class="sxw-h" role="heading" aria-level="2">Lecciones y actividades de esta semana</div>' +
      '<div class="sxw-stats"><span>' + fmtH(wp.doneMin) + " h de " + fmtH(wp.minutes) + " h</span><span>" + wp.doneCount + "/" + wp.total + " completadas</span></div></div>" +
      meter(wp.doneMin, wp.minutes, "big") + '<div class="sxw-ctarow">' + cta + "</div>" + weekCards(w.n);
  }
  function buildWeekPanel() {
    var h1 = document.querySelector("article.doc h1");
    if (!h1 || !weekIndex || document.getElementById("sxWeekPanel")) return;
    var p = document.createElement("section");
    p.id = "sxWeekPanel";
    p.className = "sxw-panel";
    p.setAttribute("aria-label", "Lecciones y actividades de la semana");
    h1.parentNode.insertBefore(p, h1.nextSibling);
    fillWeekPanel(p);
  }

  /* ------------------------------------------------------------ init */
  function init() {
    document.addEventListener("click", function (e) {
      var l = e.target.closest && e.target.closest("[data-sx-go]");
      if (l) setDest(l.getAttribute("data-sx-go"));
    }, true);
    if (!cur && !weekIndex) return;
    if (weekIndex) buildWeekPanel();
    bar = document.createElement("nav");
    bar.id = "sxCourseBar";
    bar.className = "sx-cbar";
    bar.setAttribute("aria-label", "Navegación del curso");
    document.body.appendChild(bar);
    document.body.classList.add("sx-has-cbar");
    bar.addEventListener("click", onBarClick);
    if (cur && cur.type === "lesson" && lessons.length > 1) { var l0 = lessonFromScroll(); if (l0) cur = l0; }
    renderBar();
    window.addEventListener("resize", sizeBody);
    autoHideBar();
    if (cur) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pagehide", function () { if (!restoring) saveLast(); });
      document.addEventListener("visibilitychange", function () { if (document.hidden && !restoring) saveLast(); });
      if (restoring) restoreScroll();
      else {
        // tras cargar (y tras el salto a #hash del navegador) fija la lección actual y guarda el punto
        var settle = function () { onScroll(); setTimeout(saveLast, 700); };
        if (document.readyState === "complete") settle(); else window.addEventListener("load", settle);
      }
    }
    // el contenido de los motores se pinta después: reajusta la altura
    setTimeout(sizeBody, 600);
  }

  global.SXCourse = {
    current: current, next: next, prev: prev, go: go, isDone: isDone, progress: progress, weekProgress: weekProgress,
    firstPending: firstPending, resumeUrl: resumeUrl, reportResult: reportResult, openComplete: openComplete,
    // ayudas de interfaz (hub y progreso)
    last: last, setDest: setDest, weekCards: weekCards, meter: meter, fmtH: fmtH, stateText: stateText, activity: function (id) { return BY[id] || null; },
    // repaso espaciado y ritmo de estudio
    dueReviews: dueReviews, spacedStats: spacedStats, startSpaced: startSpaced,
    doneLog: function () { var d = st().done; return A.filter(function (a) { return d[a.id]; }).map(function (a) { return { id: a.id, t: d[a.id].t, minutes: a.minutes }; }); },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(window);
