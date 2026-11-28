/* Titik masuk untuk halaman case. Dimuat oleh ModulLayout.astro.
   Blok kode menyusul. */
import { modulConfig } from "./util.js";
import { initTheme } from "./theme.js";
import { initNav } from "./nav.js";
import { initProgress } from "./progress.js";
import { initWidgets } from "./widgets.js";

function init() {
  const config = modulConfig();
  initTheme();
  initWidgets();
  initProgress(config.id);
  initNav();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
