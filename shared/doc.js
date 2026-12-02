/* doc.js — comportamiento de las páginas de teoría del kit SecurityX */
(function () {
  "use strict";
  var root = document.documentElement;

  // ---- tema claro/oscuro
  var tbtn = document.getElementById("themeToggle");
  if (tbtn) {
    tbtn.addEventListener("click", function () {
      var light = root.dataset.theme === "light";
      if (light) delete root.dataset.theme; else root.dataset.theme = "light";
      try { localStorage.setItem("sx-theme", light ? "dark" : "light"); } catch (e) {}
    });
  }

  // ---- barra de progreso de lectura
  var bar = document.getElementById("readProgress");
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---- checklists persistentes ("- [ ] tarea")
  var key = "sx-tasks:" + location.pathname.replace(/.*\/SecurityX\//i, "");
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
  document.querySelectorAll("input.task-check").forEach(function (cb, i) {
    if (saved[i] !== undefined) cb.checked = !!saved[i];
    cb.addEventListener("change", function () {
      saved[i] = cb.checked;
      try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
    });
  });

  // ---- botón copiar en bloques de código
  document.querySelectorAll(".code-block").forEach(function (blk) {
    var pre = blk.querySelector("pre");
    if (!pre || !navigator.clipboard) return;
    var b = document.createElement("button");
    b.className = "btn btn-sm copy-btn";
    b.type = "button";
    b.textContent = "Copiar";
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(pre.innerText).then(function () {
        b.textContent = "¡Copiado!";
        setTimeout(function () { b.textContent = "Copiar"; }, 1400);
      });
    });
    blk.appendChild(b);
  });

  // ---- términos bilingües: tocar para ver traducción (móvil)
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest(".term") : null;
    document.querySelectorAll(".term.show").forEach(function (x) { if (x !== t) x.classList.remove("show"); });
    if (t) t.classList.toggle("show");
  });

  // ---- marcar la página como leída (para el tracker)
  try {
    var visited = JSON.parse(localStorage.getItem("sx-visited") || "{}");
    var page = location.pathname.replace(/.*\/SecurityX\//i, "");
    visited[page] = new Date().toISOString();
    localStorage.setItem("sx-visited", JSON.stringify(visited));
  } catch (e) {}
})();
