/* Komponen bersama: scatter 2D cluster dengan Plotly.
   Dipakai widget K-Means sekarang, dan nanti widget lain (KNN, kanvas data).

   Identitas cluster tidak pernah dibawa warna saja: tiap cluster punya simbol
   marker sendiri, legenda selalu tampil, dan centroid diberi label C1..Ck. */

export const MAX_CLUSTERS = 8;
export const SYMBOLS = ["circle", "square", "diamond", "triangle-up", "cross", "star", "hexagon", "triangle-down"];
export const clusterName = (j) => "C" + (j + 1);
const LABEL_POINTS_MAX = 12;

let plotlyPromise = null;

/* Plotly dimuat sekali, hanya saat widget pertama kali dipasang. */
export function loadPlotly() {
  plotlyPromise ??= import("plotly.js-basic-dist-min").then((m) => m.default ?? m);
  return plotlyPromise;
}

/* Warna diambil dari token CSS (.viz di widgets.css), supaya ikut tema. */
export function vizTheme(el) {
  const cs = getComputedStyle(el);
  const v = (name) => cs.getPropertyValue(name).trim();
  return {
    surface: v("--viz-surface"),
    ink: v("--viz-ink"),
    muted: v("--viz-muted"),
    grid: v("--viz-grid"),
    axis: v("--viz-axis"),
    unassigned: v("--viz-unassigned"),
    series: Array.from({ length: MAX_CLUSTERS }, (_, i) => v(`--series-${i + 1}`)),
    font: v("--font") || "system-ui, sans-serif",
  };
}

/* Panggil cb saat tema terang/gelap berubah (tombol tema atau setelan OS). */
export function onThemeChange(cb) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", cb);
  };
}

const fmtNum = (v, d = 2) => v.toLocaleString("id-ID", { maximumFractionDigits: d });

/* model:
     x, y          koordinat tampilan (satuan asli), panjang n
     ids           label titik untuk hover
     labels        cluster tiap titik (0..k-1) atau null = belum ada cluster
     k
     centroids     [[x, y], ...] atau null
     prevCentroids [[x, y], ...] atau null: digambar samar + panah ke centroid baru
     selected      indeks titik yang disorot atau null
     linesToCentroids  true = garis putus-putus dari titik terpilih ke tiap centroid
     xLabel, yLabel
     xRange, yRange  [min, max] tetap (opsional), mis. supaya sama dengan kanvas
     height
   Klik titik memanggil onSelect(indeks). */
export function renderClusterScatter(Plotly, el, model, onSelect) {
  const t = vizTheme(el.closest(".viz") ?? el);
  const { x, y, ids, labels, k, centroids, prevCentroids, selected, linesToCentroids } = model;
  const color = (j) => t.series[j % MAX_CLUSTERS];
  const traces = [];
  const hover = "<b>%{customdata[0]}</b> · %{customdata[1]}<br>" +
    `${model.xLabel}: %{x}<br>${model.yLabel}: %{y}<extra></extra>`;

  // Data kecil (mis. contoh slide M1–M7): tiap titik diberi label ID supaya
  // mudah dicocokkan dengan hitungan tangan.
  const labelPoints = x.length <= LABEL_POINTS_MAX;
  const pointTrace = (idx, name, marker) => ({
    type: "scatter",
    mode: labelPoints ? "markers+text" : "markers",
    text: labelPoints ? idx.map((i) => ids[i]) : undefined,
    textposition: "bottom right",
    textfont: { size: 11.5, color: t.muted, family: t.font },
    name,
    x: idx.map((i) => x[i]),
    y: idx.map((i) => y[i]),
    customdata: idx.map((i) => [ids[i], labels ? clusterName(labels[i]) : "belum ada cluster", i]),
    hovertemplate: hover,
    marker: { size: 9, line: { color: t.surface, width: 1.5 }, ...marker },
  });

  const all = x.map((_, i) => i);
  if (!labels) {
    traces.push(pointTrace(all, "Belum ada cluster", { color: t.unassigned }));
  } else {
    for (let j = 0; j < k; j++) {
      const idx = all.filter((i) => labels[i] === j);
      traces.push(pointTrace(idx, clusterName(j), { color: color(j), symbol: SYMBOLS[j % SYMBOLS.length], opacity: 0.9 }));
    }
  }

  // Garis dari titik terpilih ke tiap centroid (ilustrasi perhitungan jarak).
  if (selected != null && linesToCentroids && centroids) {
    centroids.forEach((c, j) => {
      traces.push({
        type: "scatter",
        mode: "lines",
        x: [x[selected], c[0]],
        y: [y[selected], c[1]],
        line: { color: color(j), width: 2, dash: "dot" },
        hoverinfo: "skip",
        showlegend: false,
      });
    });
  }

  const annotations = [];
  if (prevCentroids) {
    traces.push({
      type: "scatter",
      mode: "markers",
      name: "Centroid lama",
      x: prevCentroids.map((c) => c[0]),
      y: prevCentroids.map((c) => c[1]),
      marker: { symbol: "x-thin-open", size: 14, color: t.muted, line: { color: t.muted, width: 2 } },
      hovertemplate: "Centroid lama<extra></extra>",
    });
    if (centroids) {
      prevCentroids.forEach((p, j) => {
        const c = centroids[j];
        if (Math.hypot(c[0] - p[0], c[1] - p[1]) === 0) return;
        annotations.push({
          x: c[0], y: c[1], ax: p[0], ay: p[1],
          xref: "x", yref: "y", axref: "x", ayref: "y",
          showarrow: true, arrowhead: 3, arrowsize: 1.1, arrowwidth: 2, arrowcolor: color(j), text: "",
        });
      });
    }
  }

  if (centroids) {
    traces.push({
      type: "scatter",
      mode: "markers+text",
      name: "Centroid",
      x: centroids.map((c) => c[0]),
      y: centroids.map((c) => c[1]),
      text: centroids.map((_, j) => clusterName(j)),
      textposition: "top center",
      textfont: { size: 13, color: t.ink, family: t.font },
      customdata: centroids.map((c) => [fmtNum(c[0]), fmtNum(c[1])]),
      hovertemplate: "Centroid %{text}<br>(%{customdata[0]}; %{customdata[1]})<extra></extra>",
      marker: {
        symbol: "x",
        size: 18,
        color: centroids.map((_, j) => color(j)),
        line: { color: t.ink, width: 1.5 },
      },
    });
  }

  if (selected != null) {
    traces.push({
      type: "scatter",
      mode: "markers",
      name: `Titik ${ids[selected]}`,
      x: [x[selected]],
      y: [y[selected]],
      marker: { size: 20, color: "rgba(0,0,0,0)", line: { color: t.ink, width: 2.5 } },
      hoverinfo: "skip",
    });
  }

  const axis = (title, range) => ({
    ...(range ? { range, autorange: false } : { autorange: true }),
    title: { text: title, font: { size: 12.5, color: t.muted } },
    gridcolor: t.grid,
    linecolor: t.axis,
    zerolinecolor: t.axis,
    tickfont: { size: 11.5, color: t.muted },
    automargin: true,
    fixedrange: true,
  });

  const layout = {
    height: model.height ?? 420,
    margin: { l: 8, r: 12, t: 36, b: 8 },
    paper_bgcolor: t.surface,
    plot_bgcolor: t.surface,
    font: { family: t.font, color: t.ink },
    separators: ",.",
    xaxis: axis(model.xLabel, model.xRange),
    yaxis: axis(model.yLabel, model.yRange),
    legend: { orientation: "h", x: 0, y: 1.02, yanchor: "bottom", font: { size: 12, color: t.muted }, itemclick: false, itemdoubleclick: false },
    hovermode: "closest",
    hoverlabel: { bgcolor: t.surface, bordercolor: t.axis, font: { color: t.ink, family: t.font, size: 12.5 } },
    dragmode: false,
    annotations,
  };

  const config = { displayModeBar: false, responsive: true, scrollZoom: false, doubleClick: false };
  const first = !el.dataset.plotted;
  const p = Plotly.react(el, traces, layout, config);
  if (first) {
    el.dataset.plotted = "1";
    el.on("plotly_click", (ev) => {
      const cd = ev.points?.[0]?.customdata;
      if (Array.isArray(cd) && typeof cd[2] === "number") el._onSelect?.(cd[2]);
    });
  }
  el._onSelect = onSelect;
  return p;
}
