/* Widget K-Means langkah demi langkah.
   Dipasang lewat <div data-widget="kmeans-steps"></div> di content.html.

   Menyusun komponen bersama:
     lib/datasets.js    dataset bawaan + titik kanvas (format Dataset yang sama)
     lib/scaler.js      standardisasi z-score
     lib/kmeans.js      algoritma + state tiap langkah
     scatter2d.js       grafik
     step-player.js     pemutar langkah
     data-canvas.js     kanvas gambar titik sendiri
     k-chart.js         grafik Elbow & Silhouette (panel "Cari K optimal") */
import { DATASETS, generate, selectColumns, fromCanvasPoints } from "../lib/datasets.js";
import { fitScaler } from "../lib/scaler.js";
import { runKMeans, totalPhases, phaseState } from "../lib/kmeans.js";
import { esc } from "../scripts/util.js";
import { loadPlotly, renderClusterScatter, onThemeChange, clusterName, MAX_CLUSTERS } from "./scatter2d.js";
import { createStepPlayer } from "./step-player.js";
import { createDataCanvas } from "./data-canvas.js";
import { renderKChart } from "./k-chart.js";
import { scanK, elbowK, bestSilhouetteK } from "../lib/evaluation.js";

const DATA_SEED = 42;
const SIZES = [50, 100, 200, 300];
const SOURCES = { bawaan: "Data bawaan", kanvas: "Gambar sendiri" };
const INIT_LABEL = { "k-means++": "k-means++", random: "Random", tetap: "Tetap (dari slide)" };
const INIT_EXPLAIN = {
  random:
    "<b>Random</b>: K titik data dipilih acak sebagai centroid awal. Sederhana, tapi hasilnya bisa jelek kalau dua centroid awal berdekatan.",
  "k-means++":
    "<b>k-means++</b>: centroid pertama dipilih acak. Centroid berikutnya dipilih dengan peluang sebanding kuadrat jarak ke centroid terdekat, jadi centroid awal cenderung saling berjauhan. Ini bawaan scikit-learn.",
  manual:
    "<b>Tetap</b>: centroid awal sudah ditentukan, sama dengan contoh di slide kuliah: C1(3; 4) dan C2(6; 4). Cocokkan angka di tabel jarak dengan hitunganmu sendiri.",
};
const STAGE = { init: "Inisialisasi", assign: "Assignment", update: "Update centroid" };
const SCAN_K_MAX = MAX_CLUSTERS;

const fmt = (v, d = 2) => v.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
const swatch = (j) => `<span class="viz-swatch" style="--c: var(--series-${(j % MAX_CLUSTERS) + 1})"><i></i>${clusterName(j)}</span>`;
const field = (label, control, attrs = "") => `<label class="viz-field"${attrs}><span>${label}</span>${control}</label>`;
const padRange = (f) => {
  const pad = (f.high - f.low) * 0.03;
  return [f.low - pad, f.high + pad];
};

export async function mount(el) {
  el.classList.add("viz");
  el.innerHTML = '<p class="viz-loading">Memuat visual…</p>';
  const Plotly = await loadPlotly();

  const state = {
    source: "bawaan",
    datasetKey: "mall", // pada sumber kanvas: tema yang memberi arti sumbu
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
    field("Sumber data", '<select data-k="source">' + Object.entries(SOURCES).map(([v, l]) => `<option value="${v}">${l}</option>`).join("") + "</select>") +
    field('<span data-label="dataset">Dataset</span>', '<select data-k="datasetKey">' + Object.values(DATASETS).map((d) => `<option value="${d.key}">${esc(d.title)}</option>`).join("") + "</select>") +
    field("Jumlah data", '<select data-k="n">' + SIZES.map((s) => `<option value="${s}">${s}</option>`).join("") + "</select>", ' data-only="bawaan"') +
    field("Sumbu X", '<select data-k="x"></select>') +
    field("Sumbu Y", '<select data-k="y"></select>') +
    field("Jumlah cluster (K)", `<input type="number" data-k="k" min="2" max="${MAX_CLUSTERS}" step="1">`) +
    field("Inisialisasi", '<select data-k="init">' + Object.entries(INIT_LABEL).map(([v, l]) => `<option value="${v}">${l}</option>`).join("") + "</select>") +
    '<label class="viz-field inline"><input type="checkbox" data-k="scale"><span>Standardisasi (z-score)</span></label>' +
    '<div class="viz-field" style="align-self:end"><button type="button" class="viz-btn" data-act="reseed">🎲 Acak ulang centroid awal</button></div>' +
    "</div>" +
    '<div class="viz-canvas-host" hidden></div>' +
    '<div class="viz-plot"></div>' +
    '<p class="viz-hint">Ketuk atau klik sebuah titik untuk melihat perhitungan jaraknya.</p>' +
    '<div class="viz-player-host"></div>' +
    '<div class="viz-info" aria-live="polite"></div>' +
    '<details class="viz-section">' +
    '<summary>Cari K optimal: Elbow &amp; Silhouette</summary>' +
    '<div class="viz-section-body">' +
    '<p class="viz-note">K-Means dijalankan untuk K = 1 sampai ' + SCAN_K_MAX + ' memakai data dan fitur yang sama dengan grafik di atas. Tiap K diulang 10 kali dengan centroid awal berbeda, lalu diambil hasil terbaik. Klik sebuah titik di grafik untuk memakai K itu.</p>' +
    '<div class="viz-k-grid">' +
    '<div><h4>Elbow Method (WCSS)</h4><div class="viz-kplot" data-plot="elbow"></div></div>' +
    '<div><h4>Silhouette Score</h4><div class="viz-kplot" data-plot="sil"></div></div>' +
    "</div>" +
    '<div class="viz-k-info" aria-live="polite"></div>' +
    "</div></details>";

  const q = (s) => el.querySelector(s);
  const plotEl = q(".viz-plot");
  const info = q(".viz-info");
  const canvasHost = q(".viz-canvas-host");
  let canvas = null; // dibuat saat sumber "Gambar sendiri" pertama kali dipilih
  let canvasVersion = 0; // naik setiap gambar berubah, untuk tahu kapan scan K basi
  let model = null;
  let scan = null; // { key, rows, elbow, sil }
  const section = q(".viz-section");

  const player = createStepPlayer(q(".viz-player-host"), {
    onChange: (p) => {
      state.phase = p;
      draw();
    },
    describe: (p, total) => {
      if (!model.run) return "Belum ada langkah<small>Data belum cukup</small>";
      const s = phaseState(model.run, p);
      const it = s.iteration == null ? "" : ` · Iterasi ${s.iteration + 1}`;
      return `${STAGE[s.kind]}<small>Langkah ${p}/${total - 1}${it}</small>`;
    },
  });

  const feat = (name) => DATASETS[state.datasetKey].features.find((f) => f.name === name);
  /* Centroid awal tetap hanya tersedia untuk dataset bawaan yang menyediakannya (contoh slide) dan K yang cocok. */
  const fixedInit = () => {
    const ds = DATASETS[state.datasetKey];
    return state.source === "bawaan" && ds.initialCentroids && state.k === ds.initialCentroids.length ? ds.initialCentroids : null;
  };

  function syncControls() {
    const ds = DATASETS[state.datasetKey];
    const names = ds.features.map((f) => f.name);
    const opts = (sel, exclude) =>
      names.filter((n) => n !== exclude).map((n) => `<option value="${esc(n)}"${n === sel ? " selected" : ""}>${esc(n)}</option>`).join("");
    q('[data-k="x"]').innerHTML = opts(state.x, state.y);
    q('[data-k="y"]').innerHTML = opts(state.y, state.x);
    q('[data-k="source"]').value = state.source;
    q('[data-k="datasetKey"]').value = state.datasetKey;
    q('[data-k="n"]').value = String(state.n);
    q('[data-k="k"]').value = String(state.k);
    q('[data-k="init"]').value = state.init;
    q('[data-k="scale"]').checked = state.scale;
    const kanvas = state.source === "kanvas";
    q('[data-label="dataset"]').textContent = kanvas ? "Tema sumbu" : "Dataset";
    el.querySelectorAll("[data-only]").forEach((f) => (f.hidden = f.dataset.only !== state.source || !!ds.rows));
    q('[data-k="init"] option[value="tetap"]').hidden = !fixedInit();
    q('[data-act="reseed"]').disabled = state.init === "tetap";
    canvasHost.hidden = !kanvas;
    if (kanvas && !canvas) {
      canvas = createDataCanvas(canvasHost, {
        onChange: () => {
          canvasVersion++;
          compute();
        },
        getAxes: () => ({ fx: feat(state.x), fy: feat(state.y) }),
      });
    }
    canvas?.redraw();
  }

  /* Hitung ulang data + K-Means. Dipanggil saat konfigurasi atau gambar berubah. */
  function compute() {
    const fx = feat(state.x);
    const fy = feat(state.y);
    const kanvas = state.source === "kanvas";
    const dataset = kanvas ? fromCanvasPoints(canvas.getPoints(), fx, fy) : generate(DATASETS[state.datasetKey], state.n, DATA_SEED);
    const raw = selectColumns(dataset, [state.x, state.y]);
    model = { dataset, raw, fx, fy, kanvas, run: null };
    if (raw.length >= state.k) {
      model.scaler = fitScaler(raw, state.scale);
      model.Xm = model.scaler.transform(raw);
      const fixed = state.init === "tetap" ? fixedInit() : null;
      model.run = fixed
        ? runKMeans(model.Xm, state.k, { initialCentroids: model.scaler.transform(fixed) })
        : runKMeans(model.Xm, state.k, { init: state.init, seed: state.initSeed });
    }
    state.phase = 0;
    state.selected = raw.length ? Math.min(state.selected, raw.length - 1) : null;
    player.set(model.run ? totalPhases(model.run) : 1, 0);
    draw();
    if (section.open) updateScan();
  }

  /* ---------------------------------------------------------- Cari K optimal */
  const scanKey = () =>
    JSON.stringify([state.source, state.datasetKey, state.n, state.x, state.y, state.scale, state.init, state.source === "kanvas" ? canvasVersion : 0]);

  function updateScan() {
    const key = scanKey();
    if (!scan || scan.key !== key) {
      const n = model.raw.length;
      if (n < 3) {
        scan = { key, rows: [] };
      } else {
        const X = fitScaler(model.raw, state.scale).transform(model.raw);
        // Scan selalu memakai inisialisasi acak: centroid tetap hanya berlaku untuk satu K.
        const rows = scanK(X, SCAN_K_MAX, { init: state.init === "tetap" ? "k-means++" : state.init, seed: 0, nInit: 10 });
        scan = { key, rows, elbow: elbowK(rows), sil: bestSilhouetteK(rows) };
      }
    }
    drawScan();
  }

  function drawScan() {
    const kInfo = q(".viz-k-info");
    if (!scan.rows.length) {
      q('[data-plot="elbow"]').innerHTML = "";
      q('[data-plot="sil"]').innerHTML = "";
      kInfo.innerHTML = '<p class="viz-empty">Butuh minimal 3 titik untuk membandingkan beberapa K.</p>';
      return;
    }
    const { rows, elbow, sil } = scan;
    const ks = rows.map((r) => r.k);
    const pick = (k) => {
      if (k < 2 || k > MAX_CLUSTERS || k === state.k) return;
      state.k = k;
      syncControls();
      compute();
    };
    const height = el.clientWidth < 640 ? 240 : 280;
    renderKChart(Plotly, q('[data-plot="elbow"]'), { ks, values: rows.map((r) => r.wcss), yLabel: "WCSS", suggestedK: elbow, currentK: state.k, decimals: 2, height }, pick);
    renderKChart(Plotly, q('[data-plot="sil"]'), { ks, values: rows.map((r) => r.silhouette), yLabel: "Silhouette", suggestedK: sil, currentK: state.k, decimals: 3, height }, pick);

    const verdict =
      elbow == null || sil == null
        ? ""
        : elbow === sil
          ? `<p><b>Kedua metode sepakat: K = ${sil}.</b></p>`
          : `<p>Elbow menyarankan <b>K = ${elbow}</b>, Silhouette menyarankan <b>K = ${sil}</b>. Coba keduanya, lalu pilih yang hasil cluster-nya paling mudah dijelaskan.</p>`;
    const table = rows
      .map((r) => `<tr${r.k === state.k ? ' class="win"' : ""}><td class="num">${r.k}</td><td class="num">${fmt(r.wcss, 2)}</td><td class="num">${r.silhouette == null ? "–" : fmt(r.silhouette, 3)}</td></tr>`)
      .join("");
    kInfo.innerHTML =
      verdict +
      "<p><b>WCSS</b> (<i>Within-Cluster Sum of Squares</i>) = total kuadrat jarak titik ke centroid-nya. WCSS selalu turun saat K bertambah, jadi yang dicari adalah titik <b>siku</b>: saat penurunannya mulai melandai." +
      (elbow != null ? ` Deteksi otomatis: <b>K = ${elbow}</b>.` : "") +
      "</p>" +
      "<p><b>Silhouette</b> mengukur seberapa dekat titik dengan cluster-nya sendiri dibanding cluster tetangga terdekat: s(i) = (b(i) − a(i)) / max(a(i), b(i)), dengan a(i) = rata-rata jarak ke anggota cluster sendiri dan b(i) = rata-rata jarak ke anggota cluster tetangga terdekat. Rentangnya −1 sampai 1, makin tinggi makin baik." +
      (sil != null ? ` Nilai tertinggi di <b>K = ${sil}</b>.` : "") +
      "</p>" +
      '<details class="viz-more"><summary>Lihat tabel angka</summary><div class="viz-table-wrap"><table class="viz-table"><thead><tr><th>K</th><th>WCSS</th><th>Silhouette</th></tr></thead><tbody>' +
      table +
      "</tbody></table></div></details>";
  }

  section.addEventListener("toggle", () => {
    if (section.open) updateScan();
  });

  function draw() {
    const { run, raw, scaler, dataset, fx, fy, kanvas } = model;
    const s = run ? phaseState(run, state.phase) : null;
    const toView = (C) => (C ? scaler.inverse(C) : null);
    renderClusterScatter(
      Plotly,
      plotEl,
      {
        x: raw.map((r) => r[0]),
        y: raw.map((r) => r[1]),
        ids: dataset.ids,
        labels: s?.labels ?? null,
        k: state.k,
        centroids: s ? toView(s.centroids) : null,
        prevCentroids: s ? toView(s.previousCentroids) : null,
        selected: run ? state.selected : null,
        linesToCentroids: s?.kind === "assign",
        xLabel: fx.label,
        yLabel: fy.label,
        // Kanvas: sumbu dikunci ke rentang kanvas supaya posisi titik sama persis.
        xRange: kanvas ? padRange(fx) : undefined,
        yRange: kanvas ? padRange(fy) : undefined,
        height: plotEl.clientWidth < 520 ? 340 : 420,
      },
      (i) => {
        state.selected = i;
        draw();
      },
    );
    info.innerHTML = s ? describeInfo(s) : describeEmpty();
  }

  function describeEmpty() {
    const n = model.raw.length;
    return (
      "<h4>Data belum cukup</h4>" +
      `<p>K-Means dengan K = ${state.k} butuh minimal ${state.k} titik. Saat ini ada ${n} titik. ` +
      "Gambar titik di kanvas dengan <b>Kuas</b> atau <b>Titik</b>, atau tekan <b>Contoh acak</b>.</p>"
    );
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
    else if (isLast) status = "<p><b>Batas iterasi tercapai</b> sebelum centroid benar-benar diam.</p>";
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

  /* Ganti dataset bawaan beserta setelan awal yang cocok untuknya. */
  function useDataset(key) {
    state.datasetKey = key;
    [state.x, state.y] = DATASETS[key].default2d;
    if (state.source !== "bawaan") return;
    const fixed = DATASETS[key].initialCentroids;
    state.k = fixed ? fixed.length : key === "mall" ? 5 : 4;
    state.scale = !fixed; // contoh slide dihitung tanpa standardisasi, sama dengan hitungan tangan
    state.init = fixed ? "tetap" : state.init === "tetap" ? "k-means++" : state.init;
  }

  el.addEventListener("change", (e) => {
    const key = e.target.dataset.k;
    if (!key) return;
    if (key === "source") state.source = e.target.value;
    else if (key === "datasetKey") useDataset(e.target.value);
    else if (key === "n") state.n = Number(e.target.value);
    else if (key === "k") state.k = Math.max(2, Math.min(MAX_CLUSTERS, Math.round(Number(e.target.value)) || 2));
    else if (key === "scale") state.scale = e.target.checked;
    else state[key] = e.target.value;
    if (state.init === "tetap" && !fixedInit()) state.init = "k-means++";
    syncControls();
    compute();
  });
  el.addEventListener("click", (e) => {
    if (e.target.closest('[data-act="reseed"]')) {
      state.initSeed++;
      compute();
    }
  });
  onThemeChange(() => {
    draw();
    canvas?.redraw();
    if (section.open && scan) drawScan();
  });

  /* Preset dari halaman modul, supaya widget yang sama bisa dipasang beberapa
     kali dengan titik awal berbeda:
       data-dataset="slide|mall|mahasiswa"  data-x="..." data-y="..."
       data-scale="on|off"  data-panel="open" (panel Cari K langsung terbuka) */
  const preset = el.dataset;
  if (preset.dataset && DATASETS[preset.dataset]) useDataset(preset.dataset);
  const names = DATASETS[state.datasetKey].features.map((f) => f.name);
  if (names.includes(preset.x) && preset.x !== (preset.y ?? state.y)) state.x = preset.x;
  if (names.includes(preset.y) && preset.y !== state.x) state.y = preset.y;
  if (preset.scale === "on" || preset.scale === "off") state.scale = preset.scale === "on";

  syncControls();
  compute();
  if (preset.panel === "open") section.open = true;
}
