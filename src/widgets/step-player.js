/* Komponen bersama: pemutar langkah (Awal, Sebelumnya, Putar, Berikutnya, Akhir,
   slider). Tidak tahu apa-apa soal algoritma: cukup jumlah langkah dan fungsi
   describe(phase) untuk teks label.

   const player = createStepPlayer(container, { onChange, describe });
   player.set(total, phase); */

const PLAY_MS = 1100;

export function createStepPlayer(root, { onChange, describe }) {
  root.classList.add("viz-player");
  root.innerHTML =
    '<div class="viz-player-btns">' +
    '<button type="button" class="viz-btn" data-go="first" aria-label="Ke langkah awal">⏮</button>' +
    '<button type="button" class="viz-btn" data-go="prev" aria-label="Langkah sebelumnya">◀<span class="viz-btn-text">Sebelumnya</span></button>' +
    "</div>" +
    '<div class="viz-player-mid">' +
    '<div class="viz-player-label" aria-live="polite"></div>' +
    '<input type="range" min="0" value="0" step="1" aria-label="Lompat ke langkah">' +
    "</div>" +
    '<div class="viz-player-btns">' +
    '<button type="button" class="viz-btn" data-go="play" aria-label="Putar otomatis">▶ Putar</button>' +
    '<button type="button" class="viz-btn primary" data-go="next" aria-label="Langkah berikutnya"><span class="viz-btn-text">Berikutnya</span>▶</button>' +
    '<button type="button" class="viz-btn" data-go="last" aria-label="Ke langkah akhir">⏭</button>' +
    "</div>";

  const q = (s) => root.querySelector(s);
  const range = q("input[type=range]");
  const label = q(".viz-player-label");
  const playBtn = q('[data-go="play"]');
  let total = 1;
  let phase = 0;
  let timer = null;

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    playBtn.textContent = "▶ Putar";
    playBtn.setAttribute("aria-label", "Putar otomatis");
  }

  function go(p) {
    phase = Math.max(0, Math.min(total - 1, p));
    paint();
    onChange(phase);
  }

  function paint() {
    range.max = String(total - 1);
    range.value = String(phase);
    range.disabled = total <= 1;
    label.innerHTML = describe(phase, total);
    q('[data-go="first"]').disabled = phase === 0;
    q('[data-go="prev"]').disabled = phase === 0;
    q('[data-go="next"]').disabled = phase >= total - 1;
    q('[data-go="last"]').disabled = phase >= total - 1;
    playBtn.disabled = total <= 1;
  }

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-go]");
    if (!btn) return;
    const kind = btn.dataset.go;
    if (kind === "play") {
      if (timer) return stop();
      if (phase >= total - 1) go(0);
      playBtn.textContent = "⏸ Jeda";
      playBtn.setAttribute("aria-label", "Jeda");
      timer = setInterval(() => {
        if (phase >= total - 1) return stop();
        go(phase + 1);
      }, PLAY_MS);
      return;
    }
    stop();
    if (kind === "first") go(0);
    else if (kind === "prev") go(phase - 1);
    else if (kind === "next") go(phase + 1);
    else if (kind === "last") go(total - 1);
  });
  range.addEventListener("input", () => {
    stop();
    go(Number(range.value));
  });

  return {
    set(newTotal, newPhase = 0) {
      stop();
      total = Math.max(1, newTotal);
      phase = Math.max(0, Math.min(total - 1, newPhase));
      paint();
    },
    get phase() {
      return phase;
    },
    stop,
  };
}
