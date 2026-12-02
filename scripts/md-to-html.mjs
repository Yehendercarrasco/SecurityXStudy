/**
 * md-to-html.mjs — Convierte el Markdown del kit a páginas HTML con estilo.
 *
 * Uso:  node scripts/md-to-html.mjs            (convierte todos los .md)
 *       node scripts/md-to-html.mjs ruta/a.md  (solo ese archivo)
 *
 * Sintaxis soportada (ver CONTENT-GUIDE.md):
 *  - Encabezados #..####  (id automático, o {#id-propio})
 *  - Párrafos, **negrita**, *cursiva*, `código`, ~~tachado~~, ==resaltado==
 *  - [enlace](ruta.md)  -> .md se reescribe a .html
 *  - [[term in English|traducción]] -> término bilingüe con tooltip
 *  - Listas - / 1. anidadas por indentación; - [ ] tareas (persisten en el navegador)
 *  - Tablas | a | b |
 *  - Bloques ```lang  título opcional
 *  - Figuras: una línea con solo ![Pie de figura](../shared/img/x.svg)
 *  - Recuadros: > [!ANALOGY] Título ... (ANALOGY, HOW, WHY, EXAM, TRAP, MYTH, TIP,
 *               REAL, KEY, REMEMBER, NOTE, QUIZ [desplegable], STEPS)
 *  - Directivas: :::toc   :::glossary w05
 *  - HTML crudo en bloque (líneas que empiezan con <div, <figure, <details, <svg, ...)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(__dirname, "..");

/* ------------------------------------------------------------------ utils */

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;");
}
function slugify(text) {
  return String(text)
    .replace(/<[^>]+>/g, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60) || "seccion";
}
function indentOf(line) {
  const m = line.match(/^[ \t]*/)[0];
  return m.replace(/\t/g, "    ").length;
}

const CALLOUTS = {
  ANALOGY: { cls: "analogy", icon: "🧩", label: "Analogía" },
  HOW: { cls: "how", icon: "⚙️", label: "Cómo funciona por dentro" },
  WHY: { cls: "why", icon: "🤔", label: "¿Por qué se hace así?" },
  EXAM: { cls: "exam", icon: '<span class="en-badge">EN</span>', label: "Exam English" },
  TRAP: { cls: "trap", icon: "⚠️", label: "Trampa de examen" },
  MYTH: { cls: "myth", icon: "🚫", label: "Malentendido común" },
  TIP: { cls: "tip", icon: "💡", label: "Tip" },
  REAL: { cls: "real", icon: "🛠️", label: "En el mundo real" },
  KEY: { cls: "key", icon: "🔑", label: "Idea clave" },
  REMEMBER: { cls: "remember", icon: "📌", label: "Recuerda" },
  NOTE: { cls: "note", icon: "📝", label: "Nota" },
  STEPS: { cls: "steps", icon: "🪜", label: "Paso a paso" },
  QUIZ: { cls: "quiz", icon: "❓", label: "Autoevaluación" },
};

/* ---------------------------------------------------------------- inline */

function rewriteHref(href) {
  if (/^(https?:|mailto:|#|javascript:)/i.test(href)) return href;
  return href.replace(/\.md(#|$)/i, ".html$1");
}

function inline(text) {
  if (!text) return "";
  const codes = [];
  const stash = (_, c) => {
    codes.push(c.replace(/\\\|/g, "|"));
    return "\u0000" + (codes.length - 1) + "\u0000";
  };
  let t = String(text).replace(/``\s?(.+?)\s?``/g, stash).replace(/`([^`]+)`/g, stash);
  // escaped pipes from tables
  t = t.replace(/\\\|/g, "|");
  t = escapeHtml(t);
  // allow a whitelist of inline HTML tags written by authors
  t = t.replace(
    /&lt;(\/?)(kbd|br|sub|sup|mark|small|span|abbr|em|strong|b|i|u|s|code|wbr)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*(\/?)&gt;/g,
    (_, close, tag, attrs, selfClose) => "<" + close + tag + (attrs || "") + selfClose + ">"
  );
  // bilingual term [[english|español]]
  t = t.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, en, es) =>
    '<span class="term" tabindex="0" data-es="' + es.replace(/"/g, "&quot;") + '">' + en + "</span>"
  );
  // inline images
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) =>
    '<img class="inline-img" alt="' + alt.replace(/"/g, "&quot;") + '" src="' + src + '">'
  );
  // links
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const h = rewriteHref(href);
    const ext = /^https?:/i.test(h);
    return '<a href="' + h + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
  });
  // negrita (admite *cursiva* dentro) y después cursiva
  t = t.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*\w])\*([^*\s](?:[^*]*?[^*\s])?)\*(?![\w*])/g, "$1<em>$2</em>");
  t = t.replace(/(^|[\s(¿¡])_([^_\s](?:[^_]*?[^_\s])?)_(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
  t = t.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  t = t.replace(/==([^=\s](?:[^=]*?[^=\s])?)==/g, "<mark>$1</mark>");
  t = t.replace(/\u0000(\d+)\u0000/g, (_, n) => "<code>" + escapeHtml(codes[Number(n)]) + "</code>");
  return t;
}

/* ---------------------------------------------------------------- blocks */

const RAW_HTML_START =
  /^<(div|figure|details|table|svg|section|aside|nav|iframe|img|ul|ol|pre|blockquote|h[1-6]|hr|form|style|script|p|button|canvas|video|audio|object|picture)\b|^<!--/i;
const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const FIG_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*(\{[^}]*\})?$/;

function isBlockStart(line) {
  const t = line.trim();
  return (
    /^(```|~~~)/.test(t) ||
    /^#{1,4}\s/.test(t) ||
    /^(-{3,}|\*{3,}|_{3,})$/.test(t) ||
    t.startsWith(">") ||
    t.startsWith("|") ||
    t.startsWith(":::") ||
    LIST_RE.test(line) ||
    FIG_RE.test(t) ||
    RAW_HTML_START.test(t)
  );
}

function renderCode(code, lang, title) {
  const head = title || lang
    ? '<div class="code-head"><span>' + escapeHtml(title || "") + '</span><span class="code-lang">' + escapeHtml(lang || "") + "</span></div>"
    : "";
  return (
    '<div class="code-block">' + head +
    '<pre class="code"' + (lang ? ' data-lang="' + escapeAttr(lang) + '"' : "") + "><code>" +
    escapeHtml(code) +
    "</code></pre></div>"
  );
}

function renderTable(rows) {
  const parsed = rows.map((r) =>
    r.trim().replace(/\\\|/g, "\u0001").replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.replace(/\u0001/g, "\\|").trim())
  );
  let html = '<div class="table-wrap"><table class="table">';
  parsed.forEach((cells, idx) => {
    if (idx === 1 && cells.every((c) => /^:?-{2,}:?$/.test(c))) return;
    const tag = idx === 0 ? "th" : "td";
    if (idx === 0) html += "<thead>";
    html += "<tr>" + cells.map((c) => "<" + tag + ">" + inline(c) + "</" + tag + ">").join("") + "</tr>";
    if (idx === 0) html += "</thead><tbody>";
  });
  html += "</tbody></table></div>";
  return html;
}

function renderFigure(m) {
  const caption = m[1];
  const src = m[2];
  let width = "";
  if (m[4]) {
    const w = m[4].match(/width\s*=\s*(\d+)/);
    if (w) width = ' style="max-width:' + w[1] + 'px"';
  }
  return (
    '<figure class="fig"><a href="' + src + '" target="_blank" title="Abrir en grande">' +
    '<img src="' + src + '" alt="' + escapeAttr(caption.replace(/[*`]/g, "").replace(/(^|\s)_|_(?=\s|$|[.,;:])/g, "$1")) + '" loading="lazy"' + width + "></a>" +
    (caption ? "<figcaption>" + inline(caption) + "</figcaption>" : "") +
    "</figure>"
  );
}

function renderQuote(buf, ctx) {
  const m = (buf[0] || "").match(/^\[!([A-Za-z]+)\]\s*(.*)$/);
  if (m) {
    const type = m[1].toUpperCase();
    const title = m[2];
    const def = CALLOUTS[type] || CALLOUTS.NOTE;
    const prevHB = ctx.hardBreaks;
    ctx.hardBreaks = true;
    const inner = parseBlocks(buf.slice(1), ctx);
    ctx.hardBreaks = prevHB;
    if (type === "QUIZ") {
      return (
        // la pregunta va en un solo elemento: en un summary flex, cada texto y cada <code> sueltos serían items que no se parten (desbordan en móvil)
        '<details class="callout callout-quiz"><summary><span class="callout-icon">' + def.icon + '</span> <span class="quiz-q">' +
        (title ? inline(title) : def.label) +
        '</span><span class="quiz-hint">ver respuesta</span></summary><div class="callout-body">' + inner + "</div></details>"
      );
    }
    return (
      '<aside class="callout callout-' + def.cls + '"><div class="callout-title"><span class="callout-icon">' + def.icon +
      '</span><span class="callout-label">' + def.label + "</span>" +
      (title ? '<span class="callout-sub">' + inline(title) + "</span>" : "") +
      '</div><div class="callout-body">' + inner + "</div></aside>"
    );
  }
  return "<blockquote>" + parseBlocks(buf, ctx) + "</blockquote>";
}

function renderDirective(name, arg, ctx) {
  if (name === "toc") {
    ctx.tocPlaced = true;
    return "\u0002TOC\u0002";
  }
  if (name === "glossary") {
    const key = arg.trim();
    const terms = ctx.glossaries[key];
    if (!terms) return '<p class="warn-box">Glosario "' + escapeHtml(key) + '" no encontrado.</p>';
    let html =
      '<div class="table-wrap"><table class="table glossary-table"><thead><tr><th>English (examen)</th><th>Español</th><th>Qué significa</th><th>Cómo lo verás en una pregunta</th></tr></thead><tbody>';
    for (const t of terms) {
      html +=
        "<tr><td><strong>" + inline(t.en) + "</strong></td><td>" + inline(t.es) + "</td><td>" + inline(t.def || "") +
        '</td><td class="ex">' + inline(t.ex || "") + "</td></tr>";
    }
    return html + "</tbody></table></div>";
  }
  return "<!-- directiva desconocida: " + escapeHtml(name) + " -->";
}

function parseList(lines, start, ctx) {
  const first = lines[start];
  const baseIndent = indentOf(first);
  const ordered = /^\s*\d+[.)]\s+/.test(first);
  const startNum = ordered ? parseInt(first.trim(), 10) : 1;
  const items = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === "") j++;
      if (j >= lines.length) { i = j; break; }
      const nxt = lines[j];
      const nm = nxt.match(LIST_RE);
      if (nm && indentOf(nxt) === baseIndent && /\d/.test(nm[2]) === ordered) {
        if (items.length) items[items.length - 1].loose = true;
        i = j;
        continue;
      }
      if (indentOf(nxt) > baseIndent && items.length) {
        items[items.length - 1].children.push("");
        i = j;
        continue;
      }
      break;
    }
    const ind = indentOf(line);
    if (ind < baseIndent) break;
    const m = line.match(LIST_RE);
    if (m && ind === baseIndent) {
      if (/\d/.test(m[2]) !== ordered) break;
      items.push({ text: m[3], children: [], loose: false });
      i++;
      continue;
    }
    if (ind > baseIndent && items.length) {
      items[items.length - 1].children.push(line);
      i++;
      continue;
    }
    if (items.length && !isBlockStart(line)) {
      items[items.length - 1].text += " " + line.trim();
      i++;
      continue;
    }
    break;
  }

  const tag = ordered ? "ol" : "ul";
  let html = "<" + tag + (ordered && startNum !== 1 ? ' start="' + startNum + '"' : "") + ">";
  for (const it of items) {
    let text = it.text;
    // lazy continuation lines (indented plain text right after the item)
    const kids = it.children.slice();
    while (kids.length && kids[0].trim() !== "" && !isBlockStart(kids[0].trim()) && !LIST_RE.test(kids[0])) {
      text += " " + kids.shift().trim();
    }
    let task = "";
    const tm = text.match(/^\[( |x|X)\]\s+(.*)$/);
    if (tm) {
      task = '<input type="checkbox" class="task-check"' + (tm[1].trim() ? " checked" : "") + "> ";
      text = tm[2];
    }
    let childHtml = "";
    if (kids.some((k) => k.trim() !== "")) {
      const minInd = Math.min(...kids.filter((k) => k.trim() !== "").map(indentOf));
      const ded = kids.map((k) => (k.trim() === "" ? "" : k.replace(/\t/g, "    ").slice(minInd)));
      childHtml = parseBlocks(ded, ctx);
    }
    html += "<li" + (task ? ' class="task"' : "") + ">" + task + inline(text) + childHtml + "</li>";
  }
  html += "</" + tag + ">";
  return [html, i];
}

function parseBlocks(lines, ctx) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed === "") { i++; continue; }

    // fenced code
    const fence = trimmed.match(/^(```|~~~)\s*([\w#+.-]*)\s*(.*)$/);
    if (fence) {
      const marker = fence[1];
      const ind = indentOf(line);
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) {
        const l = lines[i].replace(/\t/g, "    ");
        buf.push(l.slice(Math.min(ind, indentOf(l))));
        i++;
      }
      i++;
      out.push(renderCode(buf.join("\n"), fence[2], fence[3]));
      continue;
    }

    const dir = trimmed.match(/^:::(\w+)\s*(.*)$/);
    if (dir) { out.push(renderDirective(dir[1], dir[2], ctx)); i++; continue; }

    const h = trimmed.match(/^(#{1,4})\s+(.*?)\s*(?:\{#([\w-]+)\})?\s*$/);
    if (h) {
      const level = h[1].length;
      let id = h[3] || slugify(h[2]);
      let n = 2;
      const baseId = id;
      while (ctx.ids.has(id)) id = baseId + "-" + n++;
      ctx.ids.add(id);
      const content = inline(h[2]);
      if (level === 1 && !ctx.title) ctx.title = h[2].replace(/[*_`]/g, "");
      if (level === 2 || level === 3) ctx.headings.push({ level, id, html: content });
      out.push("<h" + level + ' id="' + id + '">' + content + (level > 1 ? '<a class="anchor" href="#' + id + '" aria-hidden="true">#</a>' : "") + "</h" + level + ">");
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) { out.push("<hr />"); i++; continue; }

    if (trimmed.startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        buf.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(renderQuote(buf, ctx));
      continue;
    }

    const fig = trimmed.match(FIG_RE);
    if (fig) { out.push(renderFigure(fig)); i++; continue; }

    if (trimmed.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(lines[i]); i++; }
      out.push(renderTable(rows));
      continue;
    }

    if (RAW_HTML_START.test(trimmed)) {
      const buf = [];
      while (i < lines.length && lines[i].trim() !== "") { buf.push(lines[i]); i++; }
      out.push(buf.join("\n"));
      continue;
    }

    if (LIST_RE.test(line)) {
      const [html, next] = parseList(lines, i, ctx);
      out.push(html);
      i = next;
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() !== "" && !(buf.length && isBlockStart(lines[i]))) {
      buf.push(lines[i]);
      i++;
      if (buf.length === 1 && isBlockStart(buf[0]) && !LIST_RE.test(buf[0])) break;
    }
    // Dentro de recuadros cada línea se respeta (salto de línea); fuera, se unen en un párrafo
    const joined = buf
      .map((l, k) => {
        const hard = (ctx.hardBreaks || /( {2}|\\)$/.test(l)) && k < buf.length - 1;
        return inline(l.trim().replace(/\\$/, "")) + (hard ? "<br>" : "");
      })
      .join(" ");
    out.push("<p>" + joined + "</p>");
  }
  return out.join("\n");
}

/* ----------------------------------------------------------------- page */

function relPrefix(relPath) {
  const depth = relPath.split(/[/\\]/).length - 1;
  return "../".repeat(depth);
}

const WEEK_DIRS = fs
  .readdirSync(base)
  .filter((d) => /^semana-\d\d/.test(d) && fs.statSync(path.join(base, d)).isDirectory())
  .sort();

function weekNav(relHtml, prefix) {
  const parts = relHtml.split("/");
  if (parts.length < 2 || !/^semana-\d\d/.test(parts[0])) return "";
  const idx = WEEK_DIRS.indexOf(parts[0]);
  const prev = WEEK_DIRS[idx - 1];
  const next = WEEK_DIRS[idx + 1];
  let html = '<nav class="week-nav">';
  html += prev ? '<a class="btn" href="' + prefix + prev + '/README.html">← ' + prev.replace(/^semana-(\d\d).*/, "Semana $1") + "</a>" : "<span></span>";
  html += '<a class="btn" href="' + prefix + parts[0] + '/README.html">Plan de la ' + parts[0].replace(/^semana-(\d\d).*/, "semana $1") + "</a>";
  html += next ? '<a class="btn" href="' + prefix + next + '/README.html">' + next.replace(/^semana-(\d\d).*/, "Semana $1") + " →</a>" : "<span></span>";
  return html + "</nav>";
}

function buildToc(headings) {
  const h2 = headings.filter((h) => h.level === 2);
  if (h2.length < 3) return "";
  let html = '<details class="toc" open><summary>Contenido de esta página</summary><ol>';
  for (const h of h2) html += '<li><a href="#' + h.id + '">' + h.html.replace(/<a class="anchor".*?<\/a>/g, "") + "</a></li>";
  return html + "</ol></details>";
}

function wrapPage(title, bodyHtml, relHtml, ctx) {
  const prefix = relPrefix(relHtml);
  const parts = relHtml.split("/");
  const inWeek = parts.length > 1 && /^semana-\d\d/.test(parts[0]);
  const crumbs =
    '<a href="' + prefix + 'index.html">Hub</a>' +
    (inWeek ? ' <span>›</span> <a href="' + prefix + parts[0] + '/README.html">' + parts[0].replace(/^semana-(\d\d)-?(.*)$/, (m, n, s) => "Semana " + n) + "</a>" : "") +
    (parts.length > 1 && !inWeek ? ' <span>›</span> <span>' + escapeHtml(parts[0]) + "</span>" : "");
  const toc = buildToc(ctx.headings);
  let body = bodyHtml;
  if (body.includes("\u0002TOC\u0002")) body = body.replace("\u0002TOC\u0002", toc);
  else if (toc) {
    // insert after the first h1 + its first paragraph/callout
    const h1End = body.indexOf("</h1>");
    if (h1End >= 0) body = body.slice(0, h1End + 5) + "\n" + toc + body.slice(h1End + 5);
    else body = toc + body;
  }
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} | SecurityX CAS-005</title>
  <link rel="stylesheet" href="${prefix}shared/styles.css" />
  <script>try{if(localStorage.getItem("sx-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
</head>
<body class="doc-page">
  <div class="read-progress"><span id="readProgress"></span></div>
  <div class="wrap wrap-doc">
    <div class="topnav">
      <div class="crumbs">${crumbs}</div>
      <div class="topnav-actions">
        <button class="btn btn-sm" id="themeToggle" title="Cambiar tema claro/oscuro">◐ Tema</button>
      </div>
    </div>
    <article class="card doc">
${body}
    </article>
  </div>
  <script src="${prefix}shared/doc.js"></script>
  <script src="${prefix}shared/sx-core.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------ glossaries */

async function loadGlossaries() {
  const dir = path.join(base, "scripts", "glossary");
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs"))) {
    try {
      const mod = await import(pathToFileURL(path.join(dir, f)).href + "?t=" + Date.now());
      out[f.replace(/\.mjs$/, "")] = mod.default || [];
    } catch (e) {
      console.warn("glosario con error:", f, e.message);
    }
  }
  return out;
}

/* ----------------------------------------------------------------- main */

export async function convertFile(relMd, glossaries) {
  const abs = path.join(base, relMd);
  if (!fs.existsSync(abs)) {
    console.warn("no existe", relMd);
    return;
  }
  const md = fs.readFileSync(abs, "utf8").replace(/\r\n/g, "\n").replace(/^﻿/, "");
  const relHtml = relMd.replace(/\\/g, "/").replace(/\.md$/i, ".html");
  const ctx = { ids: new Set(), headings: [], glossaries, title: null, tocPlaced: false };
  const bodyHtml = parseBlocks(md.split("\n"), ctx);
  const title = ctx.title || path.basename(relHtml, ".html");
  fs.writeFileSync(path.join(base, relHtml), wrapPage(title, bodyHtml, relHtml, ctx), "utf8");
  return relHtml;
}

function walk(dir, prefix, acc) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["scripts", "shared", "node_modules", ".git"].includes(ent.name)) continue;
    const rel = prefix ? prefix + "/" + ent.name : ent.name;
    if (ent.isDirectory()) walk(path.join(dir, ent.name), rel, acc);
    else if (ent.name.toLowerCase().endsWith(".md")) acc.push(rel);
  }
  return acc;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const glossaries = await loadGlossaries();
  const args = process.argv.slice(2);
  const targets = args.length ? args.map((a) => path.relative(base, path.resolve(a)).replace(/\\/g, "/")) : walk(base, "", []);
  let n = 0;
  for (const t of targets) {
    const out = await convertFile(t, glossaries);
    if (out) n++;
  }
  console.log("convertidos", n, "archivos markdown");
}
