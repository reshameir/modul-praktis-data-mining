/* Titik masuk untuk halaman case. Dimuat oleh ModulLayout.astro. */
import { modulConfig } from "./util.js";
import { initTheme } from "./theme.js";
import { initNav } from "./nav.js";
import { initProgress } from "./progress.js";
import { initCodeBlocks } from "./code-block.js";
import { initWidgets } from "./widgets.js";

function init() {
  const config = modulConfig();
  initTheme();
  initCodeBlocks();
  initWidgets();
  initProgress(config.id);
  initNav();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
