/* Syntax highlight ringan untuk blok kode: python dan text (rumus).
   Disederhanakan dari situs PWEB; bahasa lain cukup di-escape. */
import { esc, span } from "./util.js";

const PY_KW = new Set([
  "import", "from", "as", "def", "return", "if", "elif", "else", "for", "while", "in",
  "not", "and", "or", "is", "None", "True", "False", "with", "lambda", "class", "try",
  "except", "finally", "raise", "pass", "break", "continue", "yield", "global",
]);
const PY_BUILTIN = new Set(["print", "range", "len", "round", "zip", "list", "dict", "sum", "min", "max", "sorted", "enumerate"]);

/* Python: komentar, string (termasuk f-string), keyword, builtin, angka, nama fungsi/atribut. */
function hlPython(src) {
  const re = /#[^\n]*|[rRbBfF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b/g;
  let out = "", i = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(i, m.index));
    const t = m[0];
    const rest = src.slice(re.lastIndex);
    if (t[0] === "#") out += span("t-com", esc(t));
    else if (/["']$/.test(t)) out += span("t-str", esc(t));
    else if (PY_KW.has(t)) out += span("t-tag", esc(t));
    else if (/^\d/.test(t)) out += span("t-val", esc(t));
    else if (PY_BUILTIN.has(t) || /^\s*\(/.test(rest)) out += span("t-attr", esc(t));
    else out += esc(t);
    i = re.lastIndex;
  }
  return out + esc(src.slice(i));
}

export function highlight(lang, src) {
  if (lang === "python" || lang === "py") return hlPython(src);
  return esc(src);
}
