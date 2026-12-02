/* search.js — búsqueda global del kit (Ctrl+K o "/")
 * Busca en los títulos y primeras líneas de todas las secciones de teoría, cheatsheets y referencias,
 * en los labs, en las evaluaciones y en el glosario. El índice (shared/search-index.js, generado por
 * scripts/build.mjs) se carga solo la primera vez que abres el buscador.
 * Requiere sx-core.js (que carga este archivo automáticamente).
 */
(function (global) {
  "use strict";
  var SX = global.SX;
  if (!SX || global.SXSearch) return;
  var ROOT = SX.root || "";
  var data = null, loading = null, ov = null, inp = null, list = null, results = [], sel = 0, prevFocus = null;
  var KIND = { h1: "Teoría", h2: "Teoría", h3: "Teoría", lab: "Lab", term: "Glosario", page: "Página" };
  var TIPS = ["OCSP stapling", "Kerberos", "BIA", "subnetting", "SOAR", "zero trust", "4625", "SAML", "post-quantum", "legal hold"];

  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    loading = new Promise(function (res) {
      var s = document.createElement("script");
      s.src = ROOT + "shared/search-index.js";
      s.onload = function () {
        data = (global.SX_SEARCH || []).map(function (e) { return { t: e[0], u: e[1], c: e[2], s: e[3], k: e[4], nt: norm(e[0]), nk: norm(e[5] || ""), ns: norm(e[2] + " " + e[3]) }; });
        res(data);
      };
      s.onerror = function () { data = []; res(data); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function search(q) {
    var nq = norm(q).trim(), toks = nq.split(/\s+/).filter(Boolean);
    if (!toks.length || !data) return [];
    // título > términos clave de la sección (negritas) > contexto y primeras líneas
    var full = [], partial = [];
    data.forEach(function (e) {
      var score = 0, hits = 0;
      for (var i = 0; i < toks.length; i++) {
        var t = toks[i], at = e.nt.indexOf(t);
        if (at >= 0) { score += at === 0 ? 12 : /[^a-z0-9]/.test(e.nt.charAt(at - 1)) ? 8 : 4; hits++; }
        else if (e.nk.indexOf(t) >= 0) { score += 3; hits++; }
        else if (e.ns.indexOf(t) >= 0) { score += 1; hits++; }
      }
      if (!hits) return;
      if (e.nt === nq) score += 15;
      score += { h1: 3, h2: 2, lab: 2, term: 2, page: 2, h3: 0 }[e.k] || 0;
      (hits === toks.length ? full : partial).push({ e: e, sc: score, h: hits });
    });
    // si ninguna entrada contiene todas las palabras, muestra las que contienen más
    var out = full.length ? full : partial;
    out.sort(function (a, b) { return b.h - a.h || b.sc - a.sc || a.e.t.length - b.e.t.length; });
    return out.slice(0, 40).map(function (x) { return x.e; });
  }

  function render() {
    var q = inp.value;
    if (!q.trim()) {
      list.innerHTML = '<li class="sx-s-hint">Escribe un concepto en inglés o en español. Prueba: ' +
        TIPS.map(function (t) { return '<button type="button" class="sx-s-tip" data-tip="' + SX.esc(t) + '">' + SX.esc(t) + "</button>"; }).join(" ") + "</li>";
      results = [];
      return;
    }
    if (!data) { list.innerHTML = '<li class="sx-s-hint">Cargando el índice…</li>'; return; }
    results = search(q);
    sel = 0;
    if (!results.length) { list.innerHTML = '<li class="sx-s-hint">Sin resultados para «' + SX.esc(q) + '». Prueba con el término en inglés o con menos palabras.</li>'; return; }
    list.innerHTML = results.map(function (e, i) {
      return '<li role="option" id="sxS' + i + '" class="sx-s-item' + (i === sel ? " is-sel" : "") + '" data-i="' + i + '" aria-selected="' + (i === sel) + '">' +
        '<span class="sx-s-kind k-' + e.k + '">' + (KIND[e.k] || "") + "</span>" +
        '<span class="sx-s-main"><span class="sx-s-title">' + SX.esc(e.t) + '</span><span class="sx-s-ctx">' + SX.esc(e.c) + "</span>" +
        (e.s ? '<span class="sx-s-snip">' + SX.esc(e.s) + "</span>" : "") + "</span></li>";
    }).join("");
    inp.setAttribute("aria-activedescendant", "sxS0");
  }

  function move(d) {
    if (!results.length) return;
    sel = (sel + d + results.length) % results.length;
    [].forEach.call(list.querySelectorAll(".sx-s-item"), function (li, i) { li.classList.toggle("is-sel", i === sel); li.setAttribute("aria-selected", i === sel); });
    var el = document.getElementById("sxS" + sel);
    if (el) { el.scrollIntoView({ block: "nearest" }); inp.setAttribute("aria-activedescendant", el.id); }
  }
  function goTo(i) { var e = results[i]; if (e) { close(); location.href = ROOT + e.u; } }

  function onKey(e) {
    if (!ov) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") { e.preventDefault(); goTo(sel); }
    e.stopPropagation(); // que los atajos de la página (quiz, flashcards) no reciban las teclas
  }

  function open(q) {
    if (ov) { inp.focus(); return; }
    prevFocus = document.activeElement;
    ov = document.createElement("div");
    ov.className = "sx-search-bg";
    ov.innerHTML = '<div class="sx-search" role="dialog" aria-modal="true" aria-label="Buscar en el kit">' +
      '<div class="sx-s-bar"><span aria-hidden="true">🔎</span><input type="search" id="sxSearchIn" placeholder="Buscar en teoría, labs y glosario (EN o ES)…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="sxSearchList"><kbd>Esc</kbd></div>' +
      '<ul class="sx-s-list" id="sxSearchList" role="listbox"></ul>' +
      '<div class="sx-s-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> elegir · <kbd>Enter</kbd> abrir</span><span>Atajo: <kbd>Ctrl</kbd> + <kbd>K</kbd> o <kbd>/</kbd></span></div></div>';
    document.body.appendChild(ov);
    document.documentElement.classList.add("sx-search-open");
    inp = ov.querySelector("input");
    list = ov.querySelector(".sx-s-list");
    inp.addEventListener("input", render);
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    list.addEventListener("click", function (e) {
      var tip = e.target.closest && e.target.closest("[data-tip]");
      if (tip) { inp.value = tip.getAttribute("data-tip"); render(); inp.focus(); return; }
      var li = e.target.closest && e.target.closest("[data-i]");
      if (li) goTo(Number(li.getAttribute("data-i")));
    });
    window.addEventListener("keydown", onKey, true);
    if (q) inp.value = q;
    render();
    inp.focus();
    load().then(function () { if (ov) render(); });
  }
  function close() {
    if (!ov) return;
    window.removeEventListener("keydown", onKey, true);
    ov.remove();
    ov = null;
    document.documentElement.classList.remove("sx-search-open");
    if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
  }

  function typing(t) { return t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable); }
  document.addEventListener("keydown", function (e) {
    if (ov || document.documentElement.classList.contains("sx-modal-open")) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); e.stopPropagation(); open(); }
    else if (e.key === "/" && !typing(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); open(); }
  }, true);

  function addButton() {
    if (document.getElementById("sxSearchBtn") || global.SX_NO_SEARCH) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "sxSearchBtn";
    b.title = "Buscar en el kit (Ctrl+K)";
    b.setAttribute("aria-label", "Buscar en el kit");
    b.innerHTML = '🔎 <span class="sx-sb-l">Buscar</span> <kbd class="sx-sb-k">Ctrl K</kbd>';
    b.addEventListener("click", function () { open(); });
    var host = document.querySelector(".topnav-actions");
    if (host) { b.className = "btn btn-sm sx-search-btn"; host.insertBefore(b, host.firstChild); }
    else { b.className = "btn btn-sm sx-search-btn sx-search-fab"; document.body.appendChild(b); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton); else addButton();

  global.SXSearch = { open: open, close: close, search: function (q) { return load().then(function () { return search(q); }); } };
})(window);
