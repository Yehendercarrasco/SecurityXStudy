/* sx-core.js — utilidades compartidas del kit SecurityX CAS-005
 * - Formato y escape de texto
 * - Almacenamiento local (resultados, errores, historial por pregunta)
 * - Metadatos de objetivos oficiales
 * - Widgets de pregunta: single, multi, order, match, input (usados por quiz y labs)
 * - Ayuda de vocabulario EN→ES sobre el texto de las preguntas
 */
(function (global) {
  "use strict";
  var SX = {};

  /* ------------------------------------------------------------ texto */
  SX.esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  // Mini-markup sobre cadenas que ya pueden contener HTML (stem, rationale, explanation...)
  SX.fmt = function (s) {
    return String(s == null ? "" : s)
      .replace(/`([^`]+)`/g, function (_, c) { return "<code>" + c.replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</code>"; })
      .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>");
  };
  // Texto plano (choices, items, pairs): se escapa y luego se aplica mini-markup
  SX.fmtText = function (s) {
    return SX.esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>");
  };
  SX.plain = function (s) { return String(s == null ? "" : s).replace(/[`*]/g, ""); };
  SX.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  SX.fmtTime = function (ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  };
  SX.pctClass = function (p) { return p >= 80 ? "lvl-ok" : p >= 65 ? "lvl-mid" : "lvl-low"; };

  /* ------------------------------------------------------- ruta raíz */
  SX.root = (function () {
    try {
      var s = document.currentScript && document.currentScript.src;
      if (s && /shared\/sx-core\.js/.test(s)) return s.replace(/shared\/sx-core\.js.*$/, "");
    } catch (e) {}
    return "";
  })();

  /* --------------------------------------------------- almacenamiento */
  SX.store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("sx-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem("sx-" + k, JSON.stringify(v)); } catch (e) {}
    },
  };
  SX.saveResult = function (entry) {
    var all = SX.store.get("results", []);
    all.push(entry);
    if (all.length > 400) all.splice(0, all.length - 400);
    SX.store.set("results", all);
  };
  // Historial por pregunta y cola de errores (sale tras 2 aciertos seguidos)
  SX.recordAnswer = function (id, ok) {
    if (!id) return;
    var h = SX.store.get("qhist", {});
    var r = h[id] || { a: 0, c: 0 };
    r.a++; if (ok) r.c++; r.l = ok ? 1 : 0; r.t = Date.now();
    h[id] = r;
    SX.store.set("qhist", h);
    var m = SX.store.get("mistakes", {});
    if (ok) {
      if (m[id]) { m[id].s = (m[id].s || 0) + 1; if (m[id].s >= 2) delete m[id]; }
    } else {
      m[id] = { n: ((m[id] && m[id].n) || 0) + 1, t: Date.now(), s: 0 };
    }
    SX.store.set("mistakes", m);
  };
  SX.saveLab = function (id, pct, title) {
    var labs = SX.store.get("labs", {});
    var r = labs[id] || { best: 0, runs: 0 };
    r.best = Math.max(r.best, pct); r.last = pct; r.runs++; r.t = Date.now(); r.title = title;
    labs[id] = r;
    SX.store.set("labs", labs);
  };

  /* ------------------------------------------------------- objetivos */
  SX.DOMAINS = {
    "1": "Governance, Risk & Compliance",
    "2": "Security Architecture",
    "3": "Security Engineering",
    "4": "Security Operations",
  };
  SX.DOMAIN_ES = { "1": "GRC", "2": "Arquitectura", "3": "Ingeniería", "4": "Operaciones" };
  SX.WEIGHTS = { "1": 20, "2": 27, "3": 31, "4": 22 };
  SX.OBJ = {
    "1.1": ["Governance components", "semana-02-grc/teoria.html"],
    "1.2": ["Risk management", "semana-02-grc/teoria.html"],
    "1.3": ["Compliance & security strategy", "semana-02-grc/teoria.html"],
    "1.4": ["Threat modeling", "semana-03-grc-threat/teoria.html"],
    "1.5": ["AI adoption security challenges", "semana-03-grc-threat/teoria.html"],
    "2.1": ["Resilient system design", "semana-04-arch-resilient/teoria.html"],
    "2.2": ["Security across the system life cycle", "semana-04-arch-resilient/teoria.html"],
    "2.3": ["Secure architecture controls", "semana-04-arch-resilient/teoria.html"],
    "2.4": ["Access, authN/authZ & PKI design", "semana-05-arch-access/teoria.html"],
    "2.5": ["Secure cloud capabilities", "semana-06-arch-cloud-zt/teoria.html"],
    "2.6": ["Zero Trust architecture", "semana-06-arch-cloud-zt/teoria.html"],
    "3.1": ["IAM troubleshooting", "semana-07-eng-iam/teoria.html"],
    "3.2": ["Endpoint & server security", "semana-07-eng-iam/teoria.html"],
    "3.3": ["Network infrastructure troubleshooting", "semana-08-eng-network-hw/teoria.html"],
    "3.4": ["Hardware security", "semana-08-eng-network-hw/teoria-hardware-ot.html"],
    "3.5": ["Specialized & legacy systems (OT/IoT)", "semana-08-eng-network-hw/teoria-hardware-ot.html"],
    "3.6": ["Security automation", "semana-09-eng-automation/teoria.html"],
    "3.7": ["Advanced cryptographic concepts", "semana-10-eng-crypto/teoria.html"],
    "3.8": ["Cryptographic use cases & techniques", "semana-10-eng-crypto/teoria.html"],
    "4.1": ["Monitoring & response data analysis", "semana-11-ops-siem/teoria.html"],
    "4.2": ["Vulnerabilities, attacks & mitigations", "semana-11-ops-siem/teoria.html"],
    "4.3": ["Threat hunting & threat intelligence", "semana-12-ops-hunting-ir/teoria.html"],
    "4.4": ["Incident response analysis", "semana-12-ops-hunting-ir/teoria.html"],
  };
  SX.domainOf = function (obj) { return String(obj || "?").split(".")[0]; };
  SX.objTitle = function (obj) { return SX.OBJ[obj] ? SX.OBJ[obj][0] : obj || "—"; };
  SX.theoryHref = function (obj, ref) {
    if (ref) return SX.root + ref;
    return SX.OBJ[obj] ? SX.root + SX.OBJ[obj][1] : null;
  };

  /* ------------------------------------------- vocabulario EN → ES */
  var vocabRe = null, vocabMap = null;
  function buildVocab() {
    var g = global.SX_GLOSSARY;
    if (!g || !g.length) return false;
    vocabMap = {};
    var terms = [];
    g.forEach(function (t) {
      if (!t || !t.en || !t.es) return;
      var key = String(t.en).replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase();
      if (key.length < 3 || vocabMap[key]) return;
      vocabMap[key] = t.es;
      terms.push(key);
    });
    terms.sort(function (a, b) { return b.length - a.length; });
    if (!terms.length) return false;
    vocabRe = new RegExp("\\b(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"); }).join("|") + ")\\b", "gi");
    return true;
  }
  SX.vocabularize = function (rootEl) {
    if (!rootEl) return;
    if (!vocabRe && !buildVocab()) return;
    var walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(CODE|PRE|SCRIPT|STYLE|BUTTON|SELECT|OPTION|ABBR)$/.test(p.nodeName) || (p.classList && p.classList.contains("vocab"))) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      vocabRe.lastIndex = 0;
      if (!vocabRe.test(text)) return;
      vocabRe.lastIndex = 0;
      var frag = document.createDocumentFragment(), last = 0, m;
      while ((m = vocabRe.exec(text))) {
        if (global.SXAbbr && global.SXAbbr.has(m[0])) continue; // los acrónimos (HMAC, SIEM…) los explica abbr.js con su expansión
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement("span");
        span.className = "term vocab";
        span.tabIndex = 0;
        span.setAttribute("data-es", vocabMap[m[0].toLowerCase().replace(/\s+/g, " ")] || "");
        span.textContent = m[0];
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  };

  /* ---------------------------------------------------------- widgets */
  var NUM = { 2: "TWO", 3: "THREE", 4: "FOUR" };
  function normalizeNumber(s) {
    var t = String(s).replace(/[^\d.,-]/g, "");
    if (/,\d{3}(\D|$)/.test(t) || (t.indexOf(",") >= 0 && t.indexOf(".") >= 0)) t = t.replace(/,/g, "");
    else t = t.replace(/,/g, ".");
    var n = parseFloat(t);
    return isNaN(n) ? null : n;
  }

  SX.widgets = {
    prepare: function (item, opts) {
      opts = opts || {};
      var st = { item: item, response: null, submitted: false };
      var t = item.type;
      if (t === "single" || t === "multi") {
        st.perm = item.choices.map(function (_, i) { return i; });
        if (opts.shuffle !== false && !item.noShuffle) st.perm = SX.shuffle(st.perm);
        st.response = t === "multi" ? [] : null;
      } else if (t === "order") {
        var p = SX.shuffle(item.items.map(function (_, i) { return i; }));
        if (p.length > 1 && p.every(function (v, i) { return v === i; })) { var x = p[0]; p[0] = p[1]; p[1] = x; }
        st.response = p;
      } else if (t === "match") {
        var rights = [];
        item.pairs.forEach(function (pr) { if (rights.indexOf(pr[1]) < 0) rights.push(pr[1]); });
        (item.extra || []).forEach(function (r) { if (rights.indexOf(r) < 0) rights.push(r); });
        st.rights = rights;
        st.rightOrder = SX.shuffle(rights.map(function (_, i) { return i; }));
        st.response = item.pairs.map(function () { return null; });
      } else if (t === "input") {
        st.response = "";
      }
      return st;
    },

    isAnswered: function (st) {
      var it = st.item, r = st.response;
      switch (it.type) {
        case "single": return r !== null && r !== undefined;
        case "multi": return r.length === it.answer.length;
        case "order": return true;
        case "match": return r.every(function (v) { return v !== null && v !== ""; });
        case "input": return String(r).trim().length > 0;
      }
      return false;
    },

    // ¿Tiene sentido mostrarla como respondida aunque no esté completa? (para la cuadrícula de revisión)
    touched: function (st) {
      var it = st.item, r = st.response;
      if (it.type === "multi") return r.length > 0;
      if (it.type === "order") return !!st.touched;
      if (it.type === "match") return r.some(function (v) { return v !== null; });
      return SX.widgets.isAnswered(st);
    },

    evaluate: function (st) {
      var it = st.item, r = st.response;
      if (it.type === "single") { var ok = r === it.answer; return { score: ok ? 1 : 0, correct: ok }; }
      if (it.type === "multi") {
        var okm = r.length === it.answer.length && it.answer.every(function (a) { return r.indexOf(a) >= 0; });
        return { score: okm ? 1 : 0, correct: okm };
      }
      if (it.type === "order") {
        var good = r.filter(function (v, i) { return v === i; }).length;
        return { score: good / r.length, correct: good === r.length };
      }
      if (it.type === "match") {
        var g2 = it.pairs.filter(function (p, i) { return r[i] === st.rights.indexOf(p[1]); }).length;
        return { score: g2 / it.pairs.length, correct: g2 === it.pairs.length };
      }
      if (it.type === "input") {
        var norm = it.normalize || "text";
        var okI = (it.accept || []).some(function (a) {
          if (norm === "number") {
            var x = normalizeNumber(r), y = normalizeNumber(a);
            if (x === null || y === null) return false;
            var tol = it.tolerance != null ? it.tolerance : Math.max(Math.abs(y) * 0.01, 0.0001);
            return Math.abs(x - y) <= tol;
          }
          var cl = function (s) { return String(s).toLowerCase().replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim(); };
          return cl(a) === cl(r);
        });
        return { score: okI ? 1 : 0, correct: okI };
      }
      return { score: 0, correct: false };
    },

    render: function (st, opts) {
      opts = opts || {};
      var it = st.item, show = st.submitted && opts.feedback !== false, h = "";
      var locked = st.submitted || opts.locked;
      if (it.type === "single" || it.type === "multi") {
        if (it.type === "multi") h += '<div class="choose-n">(Select ' + (NUM[it.answer.length] || it.answer.length) + ".)</div>";
        h += '<div class="choice-grid">';
        st.perm.forEach(function (orig, k) {
          var sel = it.type === "multi" ? st.response.indexOf(orig) >= 0 : st.response === orig;
          var cls = "option" + (it.type === "multi" ? " multi" : "") + (sel ? " selected" : "");
          if (show) {
            var isC = it.type === "multi" ? it.answer.indexOf(orig) >= 0 : it.answer === orig;
            if (isC && sel) cls += " correct"; else if (isC) cls += " correct missed"; else if (sel) cls += " wrong";
          }
          h += '<button type="button" class="' + cls + '" data-orig="' + orig + '"' + (locked ? " disabled" : "") + ">" +
            '<span class="opt-letter">' + String.fromCharCode(65 + k) + "</span><span>" + SX.fmtText(it.choices[orig]) + "</span></button>";
        });
        h += "</div>";
      } else if (it.type === "order") {
        h += '<p class="meta">Usa ▲ ▼ para ordenar de arriba (primero) a abajo (último).</p><ol class="order-list">';
        st.response.forEach(function (orig, pos) {
          var cls = show ? (orig === pos ? "correct" : "wrong") : "";
          h += '<li class="' + cls + '"><span class="ord-num">' + (pos + 1) + '</span><span class="ord-text">' + SX.fmtText(it.items[orig]) + "</span>" +
            (locked ? "" : '<span class="ord-btns"><button type="button" class="btn btn-sm" data-up="' + pos + '"' + (pos === 0 ? " disabled" : "") + ' aria-label="Subir">▲</button><button type="button" class="btn btn-sm" data-down="' + pos + '"' + (pos === st.response.length - 1 ? " disabled" : "") + ' aria-label="Bajar">▼</button></span>') +
            "</li>";
        });
        h += "</ol>";
        if (show && !SX.widgets.evaluate(st).correct) {
          h += '<div class="feedback partial"><strong>Orden correcto:</strong><ol>' + it.items.map(function (x) { return "<li>" + SX.fmtText(x) + "</li>"; }).join("") + "</ol></div>";
        }
      } else if (it.type === "match") {
        h += '<table class="match-table"><tbody>';
        it.pairs.forEach(function (p, i) {
          var ci = st.rights.indexOf(p[1]);
          var cls = show ? (st.response[i] === ci ? "correct" : "wrong") : "";
          h += '<tr class="' + cls + '"><td>' + SX.fmtText(p[0]) + '</td><td><select data-left="' + i + '"' + (locked ? " disabled" : "") + '><option value="">— elige —</option>' +
            st.rightOrder.map(function (ri) { return '<option value="' + ri + '"' + (st.response[i] === ri ? " selected" : "") + ">" + SX.esc(SX.plain(st.rights[ri])) + "</option>"; }).join("") +
            "</select>" + (show && st.response[i] !== ci ? '<div class="match-fix">✓ ' + SX.fmtText(p[1]) + "</div>" : "") + "</td></tr>";
        });
        h += "</tbody></table>";
      } else if (it.type === "input") {
        h += '<input type="text" class="input-answer" data-input value="' + SX.esc(st.response) + '" placeholder="' + SX.esc(it.placeholder || "Tu respuesta") + '"' + (locked ? " disabled" : "") + ">";
        if (show && !SX.widgets.evaluate(st).correct) h += '<div class="match-fix">Respuesta esperada: ' + SX.esc(it.accept[0]) + "</div>";
      }
      return h;
    },

    bind: function (rootEl, st, onChange) {
      var it = st.item;
      if (st.submitted) return;
      rootEl.querySelectorAll(".option[data-orig]").forEach(function (b) {
        b.addEventListener("click", function () {
          var o = Number(b.getAttribute("data-orig"));
          if (it.type === "single") st.response = o;
          else {
            var k = st.response.indexOf(o);
            if (k >= 0) st.response.splice(k, 1);
            else if (st.response.length < it.answer.length) st.response.push(o);
            else { st.response.shift(); st.response.push(o); }
          }
          onChange("select");
        });
      });
      rootEl.querySelectorAll("[data-up],[data-down]").forEach(function (b) {
        b.addEventListener("click", function () {
          var up = b.hasAttribute("data-up");
          var pos = Number(b.getAttribute(up ? "data-up" : "data-down"));
          var to = up ? pos - 1 : pos + 1;
          var r = st.response, tmp = r[pos];
          r[pos] = r[to]; r[to] = tmp;
          st.touched = true;
          onChange("order");
        });
      });
      rootEl.querySelectorAll("select[data-left]").forEach(function (s) {
        s.addEventListener("change", function () {
          st.response[Number(s.getAttribute("data-left"))] = s.value === "" ? null : Number(s.value);
          onChange("match");
        });
      });
      var inp = rootEl.querySelector("input[data-input]");
      if (inp) inp.addEventListener("input", function () { st.response = inp.value; onChange("input-silent"); });
    },

    feedback: function (st, opts) {
      opts = opts || {};
      var it = st.item, ev = SX.widgets.evaluate(st);
      var cls = ev.correct ? "ok" : ev.score > 0 ? "partial" : "bad";
      var head = ev.correct ? "✓ Correcto" : ev.score > 0 ? "◐ Parcialmente correcto (" + Math.round(ev.score * 100) + "%)" : "✗ Incorrecto";
      var h = '<div class="feedback ' + cls + '"><h4>' + head + "</h4>";
      if ((it.type === "single" || it.type === "multi") && it.rationale && it.rationale.length) {
        h += '<ul class="rationale-list">';
        st.perm.forEach(function (orig, k) {
          var isC = it.type === "multi" ? it.answer.indexOf(orig) >= 0 : it.answer === orig;
          var sel = it.type === "multi" ? st.response.indexOf(orig) >= 0 : st.response === orig;
          var tag = isC ? "✓ " + String.fromCharCode(65 + k) : (sel ? "✗ " : "· ") + String.fromCharCode(65 + k);
          h += '<li class="' + (isC ? "is-correct" : sel ? "is-wrong" : "") + '"><span class="rl-tag">' + tag + "</span>" + SX.fmt(it.rationale[orig] || "") + "</li>";
        });
        h += "</ul>";
      }
      if (it.explanation) h += '<div style="margin-top:10px">' + SX.fmt(it.explanation) + "</div>";
      if (opts.extra) h += opts.extra;
      h += "</div>";
      return h;
    },
  };

  global.SX = SX;

  /* ---------------------------------------- curso guiado (auto-carga) */
  // Carga shared/course-data.js y shared/course.js si la página no los incluye ya.
  (function () {
    if (global.SX_NO_COURSE || !SX.root) return;
    var has = function (name) { return !!document.querySelector("script[src*=\"shared/" + name + "\"]"); };
    function load(src, cb) { var s = document.createElement("script"); s.src = SX.root + "shared/" + src; s.onload = cb || null; document.head.appendChild(s); }
    function go() {
      if (has("course.js")) return;
      if (global.SX_COURSE || has("course-data.js")) load("course.js");
      else load("course-data.js", function () { load("course.js"); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  })();

  /* ------------------------------------------- búsqueda global (Ctrl+K) */
  (function () {
    if (global.SX_NO_SEARCH || SX.root == null || document.querySelector("script[src*=\"shared/search.js\"]")) return;
    var s = document.createElement("script");
    s.src = SX.root + "shared/search.js";
    document.head.appendChild(s);
  })();

  /* ------------------------------------------- significado de los acrónimos al pasar el ratón */
  (function () {
    if (global.SX_NO_ABBR || SX.root == null || document.querySelector("script[src*=\"shared/abbr.js\"]")) return;
    var s = document.createElement("script");
    s.src = SX.root + "shared/abbr.js";
    document.head.appendChild(s);
  })();
})(window);
