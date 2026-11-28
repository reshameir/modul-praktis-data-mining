/* Progres langkah dan checklist, disimpan per modul: pdm-<id>-progress, pdm-<id>-checks. */
import { load, save } from "./util.js";

export function initProgress(modulId) {
  const PKEY = "pdm-" + modulId + "-progress";
  const CKEY = "pdm-" + modulId + "-checks";
  let progress = load(PKEY, {});
  let checks = load(CKEY, {});

  function refresh() {
    const steps = document.querySelectorAll(".step[data-step]");
    let done = 0;
    steps.forEach((s) => {
      const isDone = !!progress[s.id];
      if (isDone) done++;
      s.classList.toggle("done", isDone);
      const btn = s.querySelector(".done-btn");
      if (btn) {
        btn.setAttribute("aria-pressed", isDone ? "true" : "false");
        btn.querySelector(".lbl").textContent = isDone ? "Selesai" : "Tandai selesai";
      }
      const link = document.querySelector('.toc a[href="#' + s.id + '"]');
      if (link) link.classList.toggle("done", isDone);
    });
    const total = steps.length;
    const fill = document.querySelector(".progress-fill");
    if (fill) fill.style.width = (total ? (done / total) * 100 : 0) + "%";
    const lbl = document.querySelector(".progress-label");
    if (lbl) lbl.textContent = done + "/" + total + " langkah";
  }

  document.querySelectorAll(".step[data-step]").forEach((s) => {
    const row = document.createElement("div");
    row.className = "done-row";
    row.innerHTML = '<button type="button" class="done-btn" aria-pressed="false"><span class="box">✓</span><span class="lbl">Tandai selesai</span></button>';
    s.appendChild(row);
    row.querySelector("button").addEventListener("click", () => {
      progress[s.id] = !progress[s.id];
      save(PKEY, progress);
      refresh();
    });
  });

  document.querySelectorAll(".checklist input[type=checkbox]").forEach((c) => {
    if (checks[c.id]) c.checked = true;
    c.addEventListener("change", () => {
      checks[c.id] = c.checked;
      save(CKEY, checks);
    });
  });

  const reset = document.getElementById("reset-progress");
  if (reset) reset.addEventListener("click", () => {
    progress = {};
    checks = {};
    save(PKEY, progress);
    save(CKEY, checks);
    document.querySelectorAll(".checklist input").forEach((c) => { c.checked = false; });
    refresh();
  });

  refresh();
}
