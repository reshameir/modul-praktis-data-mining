/* Tombol tema terang/gelap. Tema tersimpan sudah dipasang skrip inline di <head>. */
import { save } from "./util.js";

export function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const cur = root.getAttribute("data-theme") ||
      (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    save("pdm-theme", next);
  });
}
