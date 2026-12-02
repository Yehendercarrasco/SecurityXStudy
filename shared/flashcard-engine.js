/* flashcard-engine.js — tarjetas con repetición espaciada (Leitner, 5 cajas)
 * FlashEngine.init({ id, title, subtitle, cards: [{ front, back, sub, ex, tag }], tags: {tag: label}, reversible: true })
 *  - "Lo sabía" sube la tarjeta de caja; "No lo sabía" la devuelve a la caja 1.
 *  - Las cajas bajas salen con más frecuencia. El progreso se guarda en el navegador.
 * Requiere sx-core.js.
 */
var FlashEngine = (function () {
  "use strict";
  var cfg, root, state, deck, cur, flipped, reverse, tagFilter;

  function $(id) { return document.getElementById(id); }
  function key(c) { return (c.front + "|" + c.back).slice(0, 120); }

  function init(c) {
    cfg = c;
    root = $("flashApp");
    state = SX.store.get("fc-" + cfg.id, {});
    reverse = false;
    tagFilter = "";
    // ?w=w05 o ?w=w08,w08b → filtro inicial (varias etiquetas a la vez)
    try {
      var wq = (new URLSearchParams(location.search).get("w") || "").split(",").map(function (x) { return x.trim(); }).filter(function (x) { return cfg.tags && cfg.tags[x]; });
      if (wq.length) tagFilter = wq.join(",");
    } catch (e) {}
    render();
    document.addEventListener("keydown", function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
      if (e.key === " ") { e.preventDefault(); flip(); }
      else if (e.key === "1") answer(false);
      else if (e.key === "2") answer(true);
    });
  }

  function inFilter(c) { return !tagFilter || tagFilter.split(",").indexOf(c.tag) >= 0; }
  function box(c) { return state[key(c)] || 0; }

  function pick() {
    deck = cfg.cards.filter(function (c) { return inFilter(c); });
    if (!deck.length) return null;
    // ponderación: caja 0/1 → peso 16, 2 → 8, 3 → 4, 4 → 2, 5 → 1
    var weights = deck.map(function (c) { var b = box(c); return b <= 1 ? 16 : Math.pow(2, 5 - b); });
    var total = weights.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * total;
    for (var i = 0; i < deck.length; i++) { r -= weights[i]; if (r <= 0) { if (deck[i] === cur && deck.length > 1) continue; return deck[i]; } }
    return deck[0];
  }

  function stats() {
    var s = [0, 0, 0, 0, 0, 0];
    cfg.cards.filter(inFilter).forEach(function (c) { s[box(c)]++; });
    return s;
  }

  function face(c, side) {
    var showFront = (side === "front") !== reverse;
    if (showFront) return '<div style="font-size:1.35rem;font-weight:700">' + SX.fmtText(c.front) + "</div>" + (c.sub && !reverse ? "<small>" + SX.fmtText(c.sub) + "</small>" : "") + (c.ex && side === "front" ? '<div class="fc-ex">' + SX.fmt(c.ex) + "</div>" : "");
    return '<div style="font-size:1.15rem;font-weight:600">' + SX.fmtText(c.back) + "</div>" + (c.sub && reverse ? "<small>" + SX.fmtText(c.sub) + "</small>" : "") + (c.def ? '<small style="font-size:0.92rem;color:var(--text-soft)">' + SX.fmtText(c.def) + "</small>" : "") + (c.ex && side === "back" ? '<div class="fc-ex">' + SX.fmt(c.ex) + "</div>" : "");
  }

  function render() {
    cur = pick();
    flipped = false;
    var s = stats(), n = s.reduce(function (a, b) { return a + b; }, 0);
    var tags = cfg.tags ? Object.keys(cfg.tags) : [];
    var h = '<div class="header"><div class="crumbs" style="margin-bottom:8px"><a href="' + SX.root + 'index.html">Hub</a> <span>›</span> <a href="' + SX.root + 'index.html#flashcards">Flashcards</a></div><h1>' + SX.esc(cfg.title) + '</h1><div class="meta">' + SX.esc(cfg.subtitle || "") + " · " + n + " tarjetas</div></div>";
    h += '<div class="btn-row" style="margin-top:0">';
    if (tags.length) h += '<select id="fcTag" style="max-width:280px"><option value="">Todas las semanas</option>' + (tagFilter && tags.indexOf(tagFilter) < 0 ? '<option value="' + SX.esc(tagFilter) + '" selected>' + SX.esc(tagFilter.split(",").map(function (t) { return cfg.tags[t]; }).join(" + ")) + "</option>" : "") + tags.map(function (t) { return '<option value="' + SX.esc(t) + '"' + (t === tagFilter ? " selected" : "") + ">" + SX.esc(cfg.tags[t]) + "</option>"; }).join("") + "</select>";
    if (cfg.reversible !== false) h += '<button type="button" class="btn btn-sm' + (reverse ? " active" : "") + '" id="fcRev" title="Practica recordar el término en inglés">⇄ ' + (reverse ? "ES → EN" : "EN → ES") + "</button>";
    h += '<button type="button" class="btn btn-sm" id="fcReset">Reiniciar progreso</button></div>';
    h += '<div class="leitner">' + ["Nuevas", "Caja 1", "Caja 2", "Caja 3", "Caja 4", "Dominadas"].map(function (l, i) { return "<span>" + l + ": <b>" + s[i] + "</b></span>"; }).join("") + "</div>";
    if (!cur) { root.innerHTML = h + '<div class="card">No hay tarjetas para este filtro.</div>'; bind(); return; }
    h += '<div class="flash-card" id="fcCard" role="button" tabindex="0" aria-label="Voltear tarjeta"><div class="flash-inner"><div class="flash-face flash-front">' + face(cur, "front") + '</div><div class="flash-face flash-back">' + face(cur, "back") + "</div></div></div>";
    h += '<div class="btn-row"><button type="button" class="btn" id="fcFlip">Voltear (<kbd>Espacio</kbd>)</button><button type="button" class="btn" id="fcNo">✗ No lo sabía (<kbd>1</kbd>)</button><button type="button" class="btn btn-primary" id="fcYes">✓ Lo sabía (<kbd>2</kbd>)</button></div>';
    h += '<p class="meta">Caja actual de esta tarjeta: ' + (box(cur) || "nueva") + ". Las tarjetas que fallas vuelven pronto; las que dominas aparecen cada vez menos. Objetivo: que todas lleguen a \"Dominadas\".</p>";
    root.innerHTML = h;
    bind();
  }

  function bind() {
    var b;
    if ((b = $("fcCard"))) b.addEventListener("click", flip);
    if ((b = $("fcFlip"))) b.addEventListener("click", flip);
    if ((b = $("fcNo"))) b.addEventListener("click", function () { answer(false); });
    if ((b = $("fcYes"))) b.addEventListener("click", function () { answer(true); });
    if ((b = $("fcRev"))) b.addEventListener("click", function () { reverse = !reverse; render(); });
    if ((b = $("fcTag"))) b.addEventListener("change", function () { tagFilter = b.value; render(); });
    if ((b = $("fcReset"))) b.addEventListener("click", function () { if (confirm("¿Reiniciar el progreso de este mazo?")) { state = {}; SX.store.set("fc-" + cfg.id, state); render(); } });
  }

  function flip() { var c = $("fcCard"); if (!c) return; flipped = !flipped; c.classList.toggle("flipped", flipped); }

  function answer(ok) {
    if (!cur) return;
    var k = key(cur), b = state[k] || 0;
    state[k] = ok ? Math.min(5, Math.max(1, b) + 1) : 1;
    SX.store.set("fc-" + cfg.id, state);
    render();
  }

  return { init: init };
})();
