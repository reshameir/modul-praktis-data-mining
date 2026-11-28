/* Util bersama: escape HTML, dedent, dan localStorage yang aman kalau diblokir. */

export const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const span = (cls, s) => '<span class="' + cls + '">' + s + "</span>";

export function dedent(text) {
  const lines = text.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
  let min = Infinity;
  lines.forEach((l) => {
    if (!l.trim()) return;
    const m = l.match(/^[ \t]*/)[0].length;
    if (m < min) min = m;
  });
  if (!isFinite(min)) min = 0;
  return lines.map((l) => l.slice(min)).join("\n");
}

export function indent(s, n) {
  const pad = " ".repeat(n);
  return s.split("\n").map((l) => (l ? pad + l : l)).join("\n");
}

export function load(key, def) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch (e) {
    return def;
  }
}

export function save(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    /* ignore */
  }
}

/* Konfigurasi modul yang ditulis layout ke <script id="modul-config">. */
export function modulConfig() {
  const el = document.getElementById("modul-config");
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch (e) {
    return {};
  }
}
