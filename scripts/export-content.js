/**
 * Convierte backend/data/content.py al JSON que siembra la API de Hostinger.
 * No ejecuta Python: interpreta las asignaciones de ese archivo.
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const srcPath = path.join(root, "backend", "data", "content.py");
let src = fs.readFileSync(srcPath, "utf8");

const eeatBlock = src.match(/_EEAT = \(([\s\S]*?)\)\s*\n/);
if (!eeatBlock) throw new Error("No se encontró _EEAT");
const eeat = [...eeatBlock[1].matchAll(/"((?:\\.|[^"\\])*)"/g)]
  .map((m) => JSON.parse(`"${m[1]}"`))
  .join("");
src = src.replace(/"\s*\+\s*_EEAT/g, `${JSON.stringify(eeat).slice(1)}`);

src = src.replace(
  /_q\(\s*"((?:\\.|[^"\\])*)"\s*,\s*(\[[\s\S]*?\])\s*,\s*(\d+)\s*\)/g,
  (_, q, opts, idx) => `{"question":"${q}","options":${opts},"correct_index":${idx}}`
);

function extractAssign(name) {
  const token = `\n${name} = `;
  const start = src.indexOf(token);
  if (start < 0) throw new Error(`No se encontró ${name}`);
  let i = start + token.length;
  while (src[i] === " " || src[i] === "\n" || src[i] === "\r") i += 1;
  const open = src[i];
  const close = open === "{" ? "}" : open === "[" ? "]" : null;
  if (!close) throw new Error(`${name} no es un objeto o lista`);
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let j = i; j < src.length; j += 1) {
    const c = src[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      inStr = true;
      continue;
    }
    if (c === open) depth += 1;
    else if (c === close) {
      depth -= 1;
      if (depth === 0) return src.slice(i, j + 1);
    }
  }
  throw new Error(`Asignación sin cerrar: ${name}`);
}

function toJson(literal) {
  let out = "";
  let inStr = false;
  let esc = false;
  for (let i = 0; i < literal.length; i += 1) {
    const c = literal[i];
    if (inStr) {
      out += c;
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      inStr = true;
      out += c;
      continue;
    }
    if (c === "#") {
      while (i < literal.length && literal[i] !== "\n") i += 1;
      out += "\n";
      continue;
    }
    out += c;
  }
  out = out.replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(out);
}

const data = {
  site: toJson(extractAssign("SITE")),
  pillars: toJson(extractAssign("PILLARS")),
  specializations: toJson(extractAssign("SPECIALIZATIONS")),
  bonuses: toJson(extractAssign("BONUSES")),
  profiles: toJson(extractAssign("PROFILES")),
  certifications: toJson(extractAssign("CERTIFICATIONS")),
  video_categories: toJson(extractAssign("VIDEO_CATEGORIES")),
  videos: toJson(extractAssign("VIDEOS")),
  articles: toJson(extractAssign("ARTICLES")),
  faqs: toJson(extractAssign("FAQS")),
  tools: toJson(extractAssign("TOOLS_META")),
};

const dest = path.join(root, "hostinger", "api", "data", "content.json");
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(data, null, 2), "utf8");
console.log(
  `content.json listo: ${data.articles.length} artículos, ${data.faqs.length} faqs, ${data.certifications.length} certificaciones`
);
