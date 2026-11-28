/* Komponen bersama: grafik garis satu seri terhadap K (Elbow, Silhouette,
   dan nanti akurasi KNN per K). Satu seri, jadi tanpa legenda: judul HTML di
   atas grafik yang menamai serinya.

   model:
     ks, values      sumbu X (K) dan Y; nilai null dilewati
     yLabel
     suggestedK      K yang disarankan: diberi cincin + label (opsional)
     currentK        K yang sedang dipakai: garis putus-putus (opsional)
     decimals        pembulatan di hover
     height
   Klik titik memanggil onPick(k). */
import { vizTheme } from "./scatter2d.js";

export function renderKChart(Plotly, el, model, onPick) {
  const t = vizTheme(el.closest(".viz") ?? el);
  const color = t.series[0];
  const pts = model.ks.map((k, i) => [k, model.values[i]]).filter(([, v]) => v != null);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d = model.decimals ?? 2;
  const fmt = (v) => v.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

  const traces = [
    {
      type: "scatter",
      mode: "lines+markers",
      x: xs,
      y: ys,
      customdata: ys.map(fmt),
      line: { color, width: 2 },
      marker: { color, size: 9, line: { color: t.surface, width: 2 } },
      hovertemplate: `K = %{x}<br>${model.yLabel} %{customdata}<extra></extra>`,
      showlegend: false,
    },
  ];

  const shapes = [];
  const annotations = [];
  if (model.currentK != null && xs.includes(model.currentK)) {
    shapes.push({
      type: "line",
      x0: model.currentK,
      x1: model.currentK,
      yref: "paper",
      y0: 0,
      y1: 1,
      line: { color: t.muted, width: 1, dash: "dash" },
    });
    annotations.push({
      x: model.currentK,
      yref: "paper",
      y: 0,
      text: "K dipakai",
      showarrow: false,
      xanchor: "left",
      yanchor: "bottom",
      xshift: 4,
      font: { size: 11, color: t.muted },
    });
  }
  if (model.suggestedK != null) {
    const i = xs.indexOf(model.suggestedK);
    if (i >= 0) {
      traces.push({
        type: "scatter",
        mode: "markers+text",
        x: [xs[i]],
        y: [ys[i]],
        text: [`K = ${xs[i]}`],
        textposition: "top center",
        textfont: { size: 12, color: t.ink, family: t.font },
        marker: { size: 20, color: "rgba(0,0,0,0)", line: { color: t.ink, width: 2 } },
        hoverinfo: "skip",
        showlegend: false,
        cliponaxis: false,
      });
    }
  }

  const axisBase = {
    gridcolor: t.grid,
    linecolor: t.axis,
    zerolinecolor: t.axis,
    tickfont: { size: 11.5, color: t.muted },
    automargin: true,
    fixedrange: true,
  };
  const layout = {
    height: model.height ?? 280,
    margin: { l: 8, r: 12, t: 34, b: 8 },
    paper_bgcolor: t.surface,
    plot_bgcolor: t.surface,
    font: { family: t.font, color: t.ink },
    separators: ",.",
    xaxis: { ...axisBase, title: { text: "Jumlah cluster (K)", font: { size: 12, color: t.muted } }, dtick: 1 },
    yaxis: { ...axisBase, title: { text: model.yLabel, font: { size: 12, color: t.muted } } },
    hovermode: "closest",
    hoverlabel: { bgcolor: t.surface, bordercolor: t.axis, font: { color: t.ink, family: t.font, size: 12.5 } },
    dragmode: false,
    shapes,
    annotations,
  };
  const config = { displayModeBar: false, responsive: true, scrollZoom: false, doubleClick: false };

  const first = !el.dataset.plotted;
  Plotly.react(el, traces, layout, config);
  if (first) {
    el.dataset.plotted = "1";
    el.on("plotly_click", (ev) => {
      const k = ev.points?.[0]?.x;
      if (typeof k === "number") el._onPick?.(k);
    });
  }
  el._onPick = onPick;
}
