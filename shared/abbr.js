/* abbr.js — significado de los acrónimos al pasar el ratón (o al tocarlos en el móvil)
 * Marca WAF, TLS, SIEM… en el texto de la página con <abbr class="sx-abbr"> y muestra un tooltip con la
 * expansión en inglés (como sale en el examen) y su traducción. El diccionario (shared/acronyms-data.js)
 * lo genera scripts/build.mjs; para añadir o corregir uno, edita scripts/acronyms-extra.mjs.
 * Funciona también con el contenido que se pinta después (quiz, labs, ventana de Completar).
 * No marca: código, flashcards y widgets de emparejar u ordenar (darían la respuesta), el buscador ni las
 * preguntas en modo examen.
 * El mismo tooltip (fijo y encajado en la pantalla) sirve a los términos bilingües [[inglés|español]] y al
 * vocabulario del quiz (.term[data-es]): ratón, toque o foco con el teclado.
 * Requiere sx-core.js (que carga este archivo automáticamente). Para desactivarlo: window.SX_NO_ABBR = true.
 */
(function (global) {
  "use strict";
  var SX = global.SX;
  if (!SX || global.SXAbbr || global.SX_NO_ABBR) return;
  var ROOT = SX.root || "";
  var MAP = null, RE = null, tip = null, cur = null, showT = 0, hideT = 0, touch = false, obs = null, queue = [], qT = 0, shownAt = 0;

  // dónde no se marca nada (el subárbol entero se salta)
  var SKIP = "code,pre,kbd,samp,script,style,textarea,input,select,option,abbr,svg,math,title,noscript,iframe,canvas," +
    ".sx-abbr-tip,.sx-search-bg,.sx-search-btn,.sx-cbar,.sx-toast,.term,.vocab,.flash-card,.match-table,.order-list,.topnav,.crumbs,.btn,.badge,.anchor,.no-abbr,[contenteditable]";
  // dónde se marca pero no se muestra (simulacro en curso)
  var MUTE = "[data-no-abbr]";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function build() {
    var keys = Object.keys(MAP);
    if (!keys.length) return false;
    keys.sort(function (a, b) { return b.length - a.length; });
    var alt = keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"); }).join("|");
    // (antes) ni letra, ni dígito, ni $ (atributos NTFS como $MFT) · (acrónimo) · (número opcional: FIDO2, PCR7; plural: APIs) · (después) ni letra ni dígito
    RE = new RegExp("(^|[^A-Za-z0-9_$@\\u00C0-\\u024F])(" + alt + ")(\\d{0,3}s?)(?![A-Za-z0-9_@\\u00C0-\\u024F])", "g");
    return true;
  }

  function skipped(el) { return !el || (el.closest && el.closest(SKIP)); }

  function wrapText(node) {
    var text = node.nodeValue;
    if (!text || text.length < 2 || !/[A-Z].*[A-Z0-9]/.test(text)) return;
    RE.lastIndex = 0;
    var m, last = 0, frag = null;
    while ((m = RE.exec(text))) {
      var key = m[2].replace(/\s+/g, " ");
      if (!MAP[key]) { RE.lastIndex = m.index + m[1].length + 1; continue; }
      // un número tras una clave que ya termina en número (L2 + "3") no es el mismo acrónimo
      if (/\d$/.test(key) && /^\d/.test(m[3])) { RE.lastIndex = m.index + m[0].length; continue; }
      if (!frag) frag = document.createDocumentFragment();
      var start = m.index + m[1].length;
      if (start > last) frag.appendChild(document.createTextNode(text.slice(last, start)));
      var a = document.createElement("abbr");
      a.className = "sx-abbr";
      a.setAttribute("data-k", key);
      a.textContent = m[2] + m[3];
      frag.appendChild(a);
      last = start + m[2].length + m[3].length;
      RE.lastIndex = last;
    }
    if (!frag) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }

  function collect(root, out) {
    if (root.nodeType === 3) { if (!skipped(root.parentElement)) out.push(root); return; }
    if (root.nodeType !== 1 || skipped(root)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) return n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    while (w.nextNode()) out.push(w.currentNode);
  }

  // por tandas, para no congelar las páginas largas de teoría
  function run(nodes, i) {
    var end = Math.min(nodes.length, i + 400);
    for (; i < end; i++) if (nodes[i].parentNode) wrapText(nodes[i]);
    if (obs) obs.takeRecords(); // descarta las mutaciones que acabamos de causar
    if (i < nodes.length) setTimeout(function () { run(nodes, i); }, 0);
  }

  function flush() {
    qT = 0;
    if (cur && !cur.isConnected) hide(true);
    var nodes = [];
    queue.splice(0).forEach(function (n) { if (n.isConnected) collect(n, nodes); });
    if (nodes.length) run(nodes, 0);
  }

  function observe() {
    if (!global.MutationObserver) return;
    obs = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var add = list[i].addedNodes;
        for (var j = 0; j < add.length; j++) {
          var n = add[j];
          if (n === tip || (n.nodeType === 1 && n.classList.contains("sx-abbr"))) continue;
          if (n.nodeType === 1 || n.nodeType === 3) queue.push(n);
        }
      }
      if (queue.length && !qT) qT = setTimeout(flush, 40);
      else if (cur && !cur.isConnected) hide(true);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------------------------------------------- tooltip */
  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement("div");
    tip.className = "sx-abbr-tip";
    tip.id = "sxAbbrTip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    document.body.appendChild(tip);
    return tip;
  }

  function place(a) {
    var r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    tip.style.left = "0px"; tip.style.top = "0px";
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, vw - w - 8));
    var top = r.top - h - 8;
    if (top < 8) top = Math.min(r.bottom + 8, vh - h - 8);
    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  }

  function show(a) {
    if (a.closest(MUTE)) return;
    var html;
    if (a.classList.contains("term")) {
      // término bilingüe: inglés del examen + traducción (y la expansión si el término es una sigla)
      var es = a.getAttribute("data-es"), en = (a.textContent || "").trim(), x = MAP && MAP[en];
      if (!es) return;
      html = '<span class="en" lang="en">' + esc(en) + "</span>" + (x ? ' <span class="exp" lang="en">' + esc(x[0]) + "</span>" : "") + '<span class="es">' + esc(es) + "</span>";
    } else {
      var k = a.getAttribute("data-k"), d = MAP && MAP[k];
      if (!d) return;
      html = '<b lang="en">' + esc(k) + "</b> " + '<span class="en" lang="en">' + esc(d[0]) + "</span>" + (d[1] ? '<span class="es">' + esc(d[1]) + "</span>" : "");
    }
    ensureTip();
    clearTimeout(hideT);
    if (cur && cur !== a) cur.removeAttribute("aria-describedby");
    cur = a;
    shownAt = Date.now();
    tip.innerHTML = html;
    tip.hidden = false;
    a.setAttribute("aria-describedby", "sxAbbrTip");
    place(a);
  }

  function hide(now) {
    clearTimeout(showT);
    var go = function () { if (tip) tip.hidden = true; if (cur) cur.removeAttribute("aria-describedby"); cur = null; };
    if (now === true) go(); else { clearTimeout(hideT); hideT = setTimeout(go, 80); }
  }

  function abbrOf(t) { return t && t.closest ? t.closest("abbr.sx-abbr, .term[data-es]") : null; }

  function bindEvents() {
    document.addEventListener("pointerdown", function (e) { touch = e.pointerType !== "mouse"; }, true);
    // hover solo con ratón (en táctil, el toque también dispara pointerover y lo gestiona el click)
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse") return;
      touch = false;
      var a = abbrOf(e.target);
      if (!a) return;
      clearTimeout(hideT);
      if (a === cur) return;
      clearTimeout(showT);
      showT = setTimeout(function () { show(a); }, 90);
    });
    document.addEventListener("pointerout", function (e) {
      if (e.pointerType !== "mouse") return;
      var a = abbrOf(e.target);
      if (!a) return;
      clearTimeout(showT);
      if (a === cur && !(e.relatedTarget && a.contains(e.relatedTarget))) hide();
    });
    // en táctil: tocar el acrónimo lo muestra (sin bloquear el toque: dentro de una opción del quiz también la elige)
    document.addEventListener("click", function (e) {
      var a = abbrOf(e.target);
      if (a && touch) {
        // segundo toque: lo cierra. Si se acaba de abrir (el toque enfoca un .term y el foco ya lo mostró), no.
        if (a === cur && Date.now() - shownAt > 400) { hide(true); return; }
        show(a);
        clearTimeout(hideT);
        hideT = setTimeout(function () { hide(true); }, 4500);
      } else if (!a && cur) hide(true);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur) hide(true); });
    document.addEventListener("focusin", function (e) { var a = abbrOf(e.target); if (a && a === e.target) show(a); });
    document.addEventListener("focusout", function (e) { if (cur && e.target === cur) hide(true); });
    global.addEventListener("scroll", function () { if (cur) hide(true); }, { passive: true, capture: true });
    global.addEventListener("resize", function () { if (cur) hide(true); });
  }

  function start() {
    MAP = global.SX_ACRONYMS || {};
    if (!build() || !document.body) return;
    var nodes = [];
    collect(document.body, nodes);
    run(nodes, 0);
    observe();
  }

  function load() {
    // a partir de aquí, el tooltip CSS de .term (::after, que en móvil podía ensanchar la página) se apaga y lo sustituye este
    document.documentElement.classList.add("sx-tips");
    bindEvents();
    if (global.SX_ACRONYMS) return start();
    var s = document.createElement("script");
    s.src = ROOT + "shared/acronyms-data.js";
    s.onload = start;
    document.head.appendChild(s);
  }

  global.SXAbbr = {
    lookup: function (k) { return MAP && MAP[k] ? MAP[k].slice() : null; },
    has: function (k) { return !!(MAP && MAP[k]); },
    refresh: function (el) { if (RE) { var n = []; collect(el || document.body, n); run(n, 0); } },
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else load();
})(window);
