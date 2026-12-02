/**
 * check-links.mjs — Revisa todos los .html del kit en busca de enlaces, imágenes y scripts locales rotos,
 * incluidas las anclas (#id) que no existen en la página de destino.
 *   node scripts/check-links.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) files.push(p);
  }
})(base);

const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(file);
}

let broken = 0, anchors = 0, checked = 0;
const report = {};
for (const f of files) {
  const html = fs.readFileSync(f, "utf8")
    .replace(/<pre[\s\S]*?<\/pre>/g, "") // ejemplos dentro de bloques de código
    .replace(/<code>[\s\S]*?<\/code>/g, "")
    .replace(/<script>[\s\S]*?<\/script>/g, (s) => (/src=/.test(s) ? s : ""));
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|javascript:|data:|#$)/i.test(url) || url.includes("${") || url.includes("' +") || url.includes("\" +")) continue;
    checked++;
    const [pth, hash] = url.split("#");
    const clean = pth.split("?")[0];
    const target = clean ? path.resolve(path.dirname(f), decodeURIComponent(clean)) : f;
    const rel = path.relative(base, f).replace(/\\/g, "/");
    if (!fs.existsSync(target)) {
      broken++;
      (report[rel] = report[rel] || []).push("✗ " + url);
      continue;
    }
    if (hash && target.endsWith(".html") && !idsOf(target).has(hash)) {
      anchors++;
      (report[rel] = report[rel] || []).push("# ancla inexistente: " + url);
    }
  }
}
for (const [file, list] of Object.entries(report)) {
  console.log("\n" + file);
  [...new Set(list)].forEach((l) => console.log("   " + l));
}
console.log("\n" + files.length + " páginas · " + checked + " enlaces revisados · " + broken + " rotos · " + anchors + " anclas inexistentes");
process.exit(broken ? 1 : 0);
