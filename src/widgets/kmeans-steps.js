/* Widget K-Means langkah demi langkah (pilot sesi 3).
   Dipasang lewat <div data-widget="kmeans-steps"></div> di content.html.

   Menyusun komponen bersama:
     lib/datasets.js    dataset bawaan (format Dataset)
     lib/scaler.js      standardisasi z-score
     lib/kmeans.js      algoritma + state tiap langkah
     scatter2d.js       grafik
     step-player.js     pemutar langkah */
import { DATASETS, generate, selectColumns } from "../lib/datasets.js";
import { fitScaler } from "../lib/scaler.js";
import { runKMeans, totalPhases, phaseState } from "../lib/kmeans.js";
import { esc } from "../scripts/util.js";
import { loadPlotly, renderClusterScatter, onThemeChange, clusterName, MAX_CLUSTERS } from "./scatter2d.js";
import { createStepPlayer } from "./step-player.js";

const DATA_SEED = 42;
const SIZES = [50, 100, 200, 300];
const INIT_LABEL = { "k-means++": "k-means++", random: "Random" };
const INIT_EXPLAIN = {
  random:
    "<b>Random</b>: K titik data dipilih acak sebagai centroid awal. Sederhana, tapi hasilnya bisa jelek kalau dua centroid awal berdekatan.",
  "k-means++":
    "<b>k-means++</b>: centroid pertama dipilih acak. Centroid berikutnya dipilih dengan peluang sebanding kuadrat jarak ke centroid terdekat, jadi centroid awal cenderung saling berjauhan. Ini bawaan scikit-learn.",
};

const fmt = (v, d = 2) => v.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
const swatch = (j) => `<span class="viz-swatch" style="--c: var(--series-${(j % MAX_CLUSTERS) + 1})"><i></i>${clusterName(j)}</span>`;

export async function mount(el) {
  el.classList.add("viz");
  el.innerHTML = '<p class="viz-loading">Memuat visual…</p>';
  const Plotly = await loadPlotly();

  const state = {
    datasetKey: "mall",
    n: 200,
    x: DATASETS.mall.default2d[0],
    y: DATASETS.mall.default2d[1],
    k: 5,
    init: "k-means++",
    initSeed: 0,
    scale: true,
    phase: 0,
    selected: 0,
  };

  el.innerHTML =
    '<div class="viz-controls">' +
    field("Dataset", '<select data-k="datasetKey">' + Object.values(DATASETS).map((d) => `<option value="${d.key}">${esc(d.title)}</option>`).join("") + "</select>") +
    field("Jumlah data", '<select data-k="n">' + SIZES.map((s) => `<option value="${s}">${s}</option>`).join("") + "</select>") +
    field("Sumbu X", '<select data-k="x"></select>') +
    field("Sumbu Y", '<select data-k="y"></select>') +
    field("Jumlah cluster (K)", `<input type="number" data-k="k" min="2" max="${MAX_CLUSTERS}" step="1">`) +
    field("Inisialisasi", '<select data-k="init">' + Object.entries(INIT_LABEL).map(([v, l]) => `<option value="${v}">${l}</option>`).join("") + "</select>") +
    '<label class="viz-field inline"><input type="checkbox" data-k="scale"><span>Standardisasi (z-score)</span></label>' +
    '<div class="viz-field" style="align-self:end"><button type="button" class="viz-btn" data-act="reseed">🎲 Acak ulang centroid awal</button></div>' +
    "</div>" +
    '<div class="viz-plot"></div>' +
    '<p class="viz-hint">Ketuk atau klik sebuah titik untuk melihat perhitungan jaraknya.</p>' +
    '<div class="viz-player-host"></div>' +
    '<div class="viz-info" aria-live="polite"></div>';

  const q = (s) => el.querySelector(s);
  const plotEl = q(".viz-plot");
  const info = q(".viz-info");
  const player = createStepPlayer(q(".viz-player-host"), {
    onChange: (p) => {
      state.phase = p;
      draw();
    },
    describe: (p, total) => {
      const s = phaseState(model.run, p);
      const it = s.iteration == null ? "" : ` · Iterasi ${s.iteration + 1}`;
      return `${STAGE[s.kind]}<small>Langkah ${p}/${total - 1}${it}</small>`;
    },
  });

  let model = null;

  function syncControls() {
    const ds = DATASETS[state.datasetKey];
    const names = ds.features.map((f) => f.name);
    const opts = (sel, exclude) =>
      names.filter((n) => n !== exclude).map((n) => `<option value="${esc(n)}"${n === sel ? " selected" : ""}>${esc(n)}</option>`).join("");
    q('[data-k="x"]').innerHTML = opts(state.x, state.y);
    q('[data-k="y"]').innerHTML = opts(state.y, state.x);
    q('[data-k="datasetKey"]').value = state.datasetKey;
    q('[data-k="n"]').value = String(state.n);
    q('[data-k="k"]').value = String(state.k);
    q('[data-k="init"]').value = state.init;
    q('[data-k="scale"]').checked = state.scale;
  }

  /* Hitung ulang data + K-Means. Dipanggil saat konfigurasi berubah. */
  function compute() {
    const dataset = generate(DATASETS[state.datasetKey], state.n, DATA_SEED);
    const raw = selectColumns(dataset, [state.x, state.y]);
    const scaler = fitScaler(raw, state.scale);
    const Xm = scaler.transform(raw);
    const run = runKMeans(Xm, state.k, { init: state.init, seed: state.initSeed });
    const fx = dataset.features.find((f) => f.name === state.x);
    const fy = dataset.features.find((f) => f.name === state.y);
    model = { dataset, raw, scaler, Xm, run, fx, fy };
    state.phase = 0;
    state.selected = Math.min(state.selected, raw.length - 1);
    player.set(totalPhases(run), 0);
    draw();
  }

  function draw() {
    const { run, raw, scaler, dataset, fx, fy } = model;
    const s = phaseState(run, state.phase);
    const toView = (C) => (C ? scaler.inverse(C) : null);
    renderClusterScatter(
      Plotly,
      plotEl,
      {
        x: raw.map((r) => r[0]),
        y: raw.map((r) => r[1]),
        ids: dataset.ids,
        labels: s.labels,
        k: state.k,
        centroids: toView(s.centroids),
        prevCentroids: toView(s.previousCentroids),
        selected: state.selected,
        linesToCentroids: s.kind === "assign",
        xLabel: fx.label,
        yLabel: fy.label,
        height: plotEl.clientWidth < 520 ? 340 : 420,
      },
      (i) => {
        state.selected = i;
        draw();
      },
    );
    info.innerHTML = describeInfo(s);
  }

  function describeInfo(s) {
    const { run, dataset, raw, Xm, scaler } = model;
    const sel = state.selected;
    const space = state.scale
      ? "Jarak dihitung pada data yang sudah distandardisasi (z-score), jadi angkanya tidak bersatuan."
      : "Jarak dihitung pada satuan asli. Fitur dengan rentang angka besar akan mendominasi jarak.";

    if (s.kind === "init") {
      return (
        `<h4>Langkah 0 · Inisialisasi centroid</h4><p>${INIT_EXPLAIN[run.initMethod]}</p>` +
        `<p>Belum ada titik yang masuk cluster. Klik <b>Berikutnya</b> untuk menghitung jarak setiap titik ke ${state.k} centroid.</p>`
      );
    }

    const it = run.iterations[s.iteration];
    const n = raw.length;
    if (s.kind === "assign") {
      const d = it.distances[sel];
      const best = it.labels[sel];
      const rows = d
        .map((dist, j) => `<tr${j === best ? ' class="win"' : ""}><td>${swatch(j)}</td><td class="num">${fmt(dist, 3)}</td><td>${j === best ? "terdekat" : ""}</td></tr>`)
        .join("");
      const z = Xm[sel];
      const zText = state.scale ? ` (setelah standardisasi: ${fmt(z[0], 2)}; ${fmt(z[1], 2)})` : "";
      return (
        `<h4>Iterasi ${s.iteration + 1} · Assignment</h4>` +
        "<p>Setiap titik dimasukkan ke cluster dengan centroid <b>terdekat</b> (jarak Euclidean).</p>" +
        `<ul class="viz-stats"><li><b>${it.changed}</b> dari ${n} titik ${s.iteration === 0 ? "mendapat cluster pertamanya" : "pindah cluster"}</li></ul>` +
        `<p>Contoh untuk titik <b>${esc(dataset.ids[sel])}</b>: ${esc(model.fx.name)} ${fmt(raw[sel][0], model.fx.decimals)}, ${esc(model.fy.name)} ${fmt(raw[sel][1], model.fy.decimals)}${zText}.</p>` +
        `<div class="viz-table-wrap"><table class="viz-table"><thead><tr><th>Centroid</th><th>Jarak</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` +
        `<p class="viz-note">${space}</p>`
      );
    }

    // update
    const after = scaler.inverse(it.centroidsAfter);
    const isLast = s.iteration === run.iterations.length - 1;
    const rows = it.counts
      .map((c, j) => `<tr><td>${swatch(j)}</td><td class="num">${c}</td><td class="num">${fmt(after[j][0], 2)}</td><td class="num">${fmt(after[j][1], 2)}</td><td class="num">${fmt(it.shift[j], 3)}</td></tr>`)
      .join("");
    let status;
    if (isLast && run.converged) status = `<p><b>Konvergen.</b> Centroid tidak bergeser lagi, jadi K-Means berhenti setelah ${run.iterations.length} iterasi.</p>`;
    else if (isLast) status = `<p><b>Batas iterasi tercapai</b> sebelum centroid benar-benar diam.</p>`;
    else status = "<p>Centroid masih bergeser, jadi tahap assignment diulang di iterasi berikutnya.</p>";
    const empty = it.emptyClusters.length
      ? `<p class="viz-note">Cluster ${it.emptyClusters.map(clusterName).join(", ")} tidak punya anggota, jadi centroid-nya dibiarkan di tempat.</p>`
      : "";
    return (
      `<h4>Iterasi ${s.iteration + 1} · Update centroid</h4>` +
      "<p>Centroid baru = <b>rata-rata</b> semua anggota cluster, dihitung per fitur. Panah menunjukkan pergeseran dari centroid lama.</p>" +
      `<ul class="viz-stats"><li>Pergeseran terbesar <b>${fmt(Math.max(...it.shift), 3)}</b></li><li>Inertia (WCSS) <b>${fmt(it.inertia, 2)}</b></li></ul>` +
      status +
      `<div class="viz-table-wrap"><table class="viz-table"><thead><tr><th>Cluster</th><th>Anggota</th><th>${esc(model.fx.name)}</th><th>${esc(model.fy.name)}</th><th>Geser</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      empty +
      `<p class="viz-note">Posisi centroid ditampilkan dalam satuan asli. Pergeseran dan inertia dihitung pada data yang dipakai algoritma${state.scale ? " (terstandardisasi)" : ""}.</p>`
    );
  }

  el.addEventListener("change", (e) => {
    const key = e.target.dataset.k;
    if (!key) return;
    if (key === "datasetKey") {
      state.datasetKey = e.target.value;
      [state.x, state.y] = DATASETS[state.datasetKey].default2d;
      state.k = state.datasetKey === "mall" ? 5 : 4;
    } else if (key === "n") state.n = Number(e.target.value);
    else if (key === "k") state.k = Math.max(2, Math.min(MAX_CLUSTERS, Math.round(Number(e.target.value)) || 2));
    else if (key === "scale") state.scale = e.target.checked;
    else state[key] = e.target.value;
    syncControls();
    compute();
  });
  el.addEventListener("click", (e) => {
    if (e.target.closest('[data-act="reseed"]')) {
      state.initSeed++;
      compute();
    }
  });
  onThemeChange(() => draw());

  syncControls();
  compute();
}

const STAGE = { init: "Inisialisasi", assign: "Assignment", update: "Update centroid" };

function field(label, control) {
  return `<label class="viz-field"><span>${label}</span>${control}</label>`;
}
