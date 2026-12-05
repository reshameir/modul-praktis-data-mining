/* Widget garis regresi: geser garis sendiri, lihat residual dan kotak e².
   Dipasang lewat <div data-widget="regresi-garis"></div> di content.html.

   Atribut:
     data-metrics="sse"  (bawaan) tabel a, b, Σe, Σe²: untuk A3 (least squares)
     data-metrics="all"  tabel a, b, Σe², MAE, MSE, RMSE, R²: untuk A4 (metrik)

   Data: contoh slide suhu vs cacat (lib/regresi.js), bisa diberi outlier
   hari ke-3 dan titik tambahan dari klik. Grafik SVG murni (tanpa Plotly)
   supaya ujung garis bisa diseret dengan Pointer Events, juga di HP.
   Garis mulai datar di ȳ (tebak rata-rata, R² = 0). */
import { SLIDE_SUHU, fitLine, predict, metrics, lineThrough } from "../lib/regresi.js";

const XD = [17.5, 26.5]; // domain sumbu X
const YD = [-2, 20]; // domain sumbu Y
const HX = [18, 26]; // posisi x kedua pegangan garis
const MAX_EXTRA = 15;
const NS = "http://www.w3.org/2000/svg";

const fmt = (v, d = 2) =>
  (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-", "−");
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round1 = (v) => Math.round(v * 10) / 10;

export function mount(el) {
  el.classList.add("viz");
  const mode = el.dataset.metrics === "all" ? "all" : "sse";
  const state = {
    outlier: false,
    squares: true,
    showBest: false,
    extra: [], // titik tambahan [{x, y}]
    h: [0, 0], // nilai ŷ di kedua pegangan (x = HX[0], HX[1])
  };

  el.innerHTML =
    '<div class="viz-controls">' +
    '<label class="viz-field inline"><input type="checkbox" data-k="squares"><span>Kotak e²</span></label>' +
    '<label class="viz-field inline"><input type="checkbox" data-k="showBest"><span>Garis terbaik (putus-putus)</span></label>' +
    '<label class="viz-field inline"><input type="checkbox" data-k="outlier"><span>Hari 3 jadi outlier (6 → 14)</span></label>' +
    '<div class="viz-field rg-btns">' +
    '<button type="button" class="viz-btn primary" data-act="best">Pakai garis terbaik</button>' +
    '<button type="button" class="viz-btn" data-act="reset">Mulai ulang</button>' +
    "</div></div>" +
    '<div class="rg-plot"></div>' +
    '<p class="viz-hint">Seret bulatan di kedua ujung garis (atau fokuskan lalu tekan panah atas/bawah). ' +
    "Klik atau ketuk area kosong untuk menambah titik; klik titik tambahan (◆) untuk menghapusnya.</p>" +
    '<div class="viz-info"><p class="rg-msg" aria-live="polite"></p><div class="viz-table-wrap"><table class="viz-table rg-table"></table></div></div>';

  const q = (s) => el.querySelector(s);
  const host = q(".rg-plot");
  const msg = q(".rg-msg");
  const table = q(".rg-table");
  let geo = null; // ukuran & skala, dibuat ulang saat lebar berubah
  let g = {}; // grup SVG dinamis
  let dragging = -1;
  let justDragged = false;

  /* ---------- data & model ---------- */
  function points() {
    const pts = SLIDE_SUHU.x.map((x, i) => ({
      x,
      y: state.outlier && i === SLIDE_SUHU.outlierIndex ? SLIDE_SUHU.outlierY : SLIDE_SUHU.y[i],
      id: "H" + (i + 1),
      kind: state.outlier && i === SLIDE_SUHU.outlierIndex ? "out" : "base",
    }));
    state.extra.forEach((p, j) => pts.push({ ...p, id: "T" + (j + 1), kind: "extra", j }));
    return pts;
  }
  const yMean = () => {
    const ys = points().map((p) => p.y);
    return ys.reduce((s, v) => s + v, 0) / ys.length;
  };
  const userLine = () => lineThrough(HX[0], state.h[0], HX[1], state.h[1]);

  function resetLine() {
    const m = round1(yMean());
    state.h = [m, m];
  }

  /* ---------- kerangka SVG ---------- */
  function build() {
    const W = Math.round(clamp(host.clientWidth || 600, 300, 760));
    const narrow = W < 520;
    const H = Math.round(narrow ? W * 0.95 : W * 0.56);
    const m = { l: narrow ? 40 : 48, r: 14, t: 14, b: 42 };
    const pw = W - m.l - m.r;
    const ph = H - m.t - m.b;
    const sx = (x) => m.l + ((x - XD[0]) / (XD[1] - XD[0])) * pw;
    const sy = (y) => m.t + ((YD[1] - y) / (YD[1] - YD[0])) * ph;
    const ix = (px) => XD[0] + ((px - m.l) / pw) * (XD[1] - XD[0]);
    const iy = (py) => YD[1] - ((py - m.t) / ph) * (YD[1] - YD[0]);
    geo = { W, H, m, pw, ph, sx, sy, ix, iy };

    const uid = "rg" + Math.random().toString(36).slice(2, 8);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Scatter suhu gudang terhadap jumlah produk cacat dengan garis yang bisa digeser, residual, dan kotak kuadrat residual">`;
    s += `<defs><clipPath id="${uid}"><rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/></clipPath></defs>`;
    for (let x = 18; x <= 26; x++) {
      s += `<line class="gr" x1="${sx(x)}" x2="${sx(x)}" y1="${m.t}" y2="${m.t + ph}"/>`;
      s += `<text class="mut sm" x="${sx(x)}" y="${m.t + ph + 16}" text-anchor="middle">${x}</text>`;
    }
    for (let y = 0; y <= 20; y += narrow ? 4 : 2) {
      s += `<line class="gr" x1="${m.l}" x2="${m.l + pw}" y1="${sy(y)}" y2="${sy(y)}"/>`;
      s += `<text class="mut sm" x="${m.l - 6}" y="${sy(y) + 4}" text-anchor="end">${y}</text>`;
    }
    s += `<line class="ax" x1="${m.l}" x2="${m.l + pw}" y1="${sy(0)}" y2="${sy(0)}"/>`;
    s += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${m.t + ph}"/>`;
    s += `<text class="mut sm" x="${m.l + pw / 2}" y="${H - 6}" text-anchor="middle">${SLIDE_SUHU.xLabel}</text>`;
    s += `<text class="mut sm" transform="translate(12 ${m.t + ph / 2}) rotate(-90)" text-anchor="middle">${SLIDE_SUHU.yLabel}</text>`;
    s += `<rect class="rg-bg" x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/>`;
    s += `<g clip-path="url(#${uid})"><g data-g="sq"></g><g data-g="res"></g><g data-g="best"></g><g data-g="line"></g></g>`;
    s += '<g data-g="pts"></g><g data-g="handles"></g></svg>';
    host.innerHTML = s;
    const svg = host.querySelector("svg");
    for (const k of ["sq", "res", "best", "line", "pts", "handles"]) g[k] = svg.querySelector(`[data-g="${k}"]`);
    g.svg = svg;

    // Pegangan: elemen tetap (tidak dibuat ulang saat diseret, supaya pointer capture tidak hilang).
    HX.forEach((hx, i) => {
      const grp = document.createElementNS(NS, "g");
      grp.setAttribute("class", "rg-handle");
      grp.setAttribute("tabindex", "0");
      grp.setAttribute("role", "slider");
      grp.setAttribute("aria-label", `Ujung ${i ? "kanan" : "kiri"} garis, ŷ saat suhu ${hx} °C`);
      grp.setAttribute("aria-valuemin", String(YD[0]));
      grp.setAttribute("aria-valuemax", String(YD[1]));
      grp.dataset.h = String(i);
      grp.innerHTML = '<circle class="rg-hit" r="22"/><circle class="rg-knob" r="8"/>';
      g.handles.appendChild(grp);
    });
    update();
  }

  /* ---------- gambar ulang bagian dinamis ---------- */
  function update() {
    if (!geo) return;
    const { sx, sy } = geo;
    const pts = points();
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const line = userLine();
    const best = fitLine(xs, ys);
    const yhat = predict(line, xs);

    // kotak e²: sisi = |e| dalam piksel, ditempel di kanan garis residual
    let sq = "";
    let res = "";
    pts.forEach((p, i) => {
      const y1 = sy(p.y);
      const y2 = sy(yhat[i]);
      const side = Math.abs(y1 - y2);
      if (state.squares && side > 0.5)
        sq += `<rect class="sq" x="${sx(p.x)}" y="${Math.min(y1, y2)}" width="${side}" height="${side}"/>`;
      res += `<line class="res" x1="${sx(p.x)}" x2="${sx(p.x)}" y1="${y1}" y2="${y2}"/>`;
    });
    g.sq.innerHTML = sq;
    g.res.innerHTML = res;

    const seg = (l, cls) =>
      `<line class="${cls}" x1="${sx(XD[0])}" x2="${sx(XD[1])}" y1="${sy(l.a + l.b * XD[0])}" y2="${sy(l.a + l.b * XD[1])}"/>`;
    g.best.innerHTML = state.showBest ? seg(best, "dash") : "";
    g.line.innerHTML = seg(line, "acc-ln");

    g.pts.innerHTML = pts
      .map((p) => {
        const cx = sx(p.x);
        const cy = sy(p.y);
        if (p.kind === "extra")
          return `<path class="pt s3 rg-extra" data-j="${p.j}" d="M${cx} ${cy - 7}L${cx + 7} ${cy}L${cx} ${cy + 7}L${cx - 7} ${cy}Z"><title>Titik tambahan ${p.id} (klik untuk menghapus)</title></path>`;
        const lab = p.kind === "out" ? `<text class="sm b" x="${cx + 9}" y="${cy + 4}">H3 (outlier)</text>` : "";
        return `<circle class="pt ${p.kind === "out" ? "s2" : "s1"}" cx="${cx}" cy="${cy}" r="5.5"><title>${p.id}: ${fmt(p.x, 0)} °C, ${fmt(p.y, 0)} cacat</title></circle>${lab}`;
      })
      .join("");

    const mu = metrics(ys, yhat);
    const mb = metrics(ys, predict(best, xs));
    g.handles.querySelectorAll(".rg-handle").forEach((h, i) => {
      h.setAttribute("transform", `translate(${sx(HX[i])} ${sy(state.h[i])})`);
      h.setAttribute("aria-valuenow", String(state.h[i]));
      h.setAttribute("aria-valuetext", `ŷ ${fmt(state.h[i], 1)}; Σe² ${fmt(mu.sse, 1)}`);
    });
    renderStats(line, best, mu, mb, ys, yhat);
  }

  function renderStats(line, best, mu, mb, ys, yhat) {
    const sumE = ys.reduce((s, v, i) => s + v - yhat[i], 0);
    const rows = [
      ["a (intercept)", fmt(line.a), fmt(best.a)],
      ["b (slope)", fmt(line.b, 3), fmt(best.b, 3)],
    ];
    if (mode === "sse") rows.push(["Σe", fmt(sumE), fmt(0)]);
    rows.push(["Σe²", fmt(mu.sse), fmt(mb.sse)]);
    if (mode === "all")
      rows.push(["MAE", fmt(mu.mae), fmt(mb.mae)], ["MSE", fmt(mu.mse), fmt(mb.mse)], ["RMSE", fmt(mu.rmse), fmt(mb.rmse)], ["R²", fmt(mu.r2), fmt(mb.r2)]);
    table.innerHTML =
      "<thead><tr><th>Ukuran</th><th>Garismu</th><th>Garis terbaik</th></tr></thead><tbody>" +
      rows.map((r) => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td class="num">${r[2]}</td></tr>`).join("") +
      "</tbody>";

    const ratio = mb.sse > 0 ? mu.sse / mb.sse : mu.sse > 0 ? Infinity : 1;
    msg.innerHTML =
      ratio <= 1.005
        ? "<b>Garismu sudah setara garis least squares.</b> Tidak ada garis lain dengan Σe² lebih kecil."
        : `Σe² garismu <b>${fmt(ratio, 1)}×</b> Σe² garis terbaik. Kecilkan total luas kotaknya.`;
  }

  /* ---------- interaksi ---------- */
  const toData = (ev) => {
    const pt = g.svg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const p = pt.matrixTransform(g.svg.getScreenCTM().inverse());
    return { px: p.x, py: p.y, x: geo.ix(p.x), y: geo.iy(p.y) };
  };

  host.addEventListener("pointerdown", (ev) => {
    const h = ev.target.closest(".rg-handle");
    if (!h) return;
    ev.preventDefault();
    dragging = Number(h.dataset.h);
    h.setPointerCapture(ev.pointerId);
    h.classList.add("on");
  });
  host.addEventListener("pointermove", (ev) => {
    if (dragging < 0) return;
    state.h[dragging] = round1(clamp(toData(ev).y, YD[0], YD[1]));
    update();
  });
  const endDrag = (ev) => {
    if (dragging < 0) return;
    const h = g.handles.querySelector(`[data-h="${dragging}"]`);
    h?.classList.remove("on");
    if (h?.hasPointerCapture(ev.pointerId)) h.releasePointerCapture(ev.pointerId);
    dragging = -1;
    justDragged = true;
    setTimeout(() => (justDragged = false), 0);
  };
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", endDrag);
  // touch-action pada elemen SVG tidak dihormati semua browser: cegah gulir halaman
  // hanya saat jari menyentuh pegangan. Di bagian grafik lain, halaman tetap bisa digulir.
  const stopScroll = (ev) => {
    if (dragging >= 0 || ev.target.closest?.(".rg-handle")) ev.preventDefault();
  };
  host.addEventListener("touchstart", stopScroll, { passive: false });
  host.addEventListener("touchmove", stopScroll, { passive: false });

  host.addEventListener("click", (ev) => {
    if (justDragged || ev.target.closest(".rg-handle")) return;
    const ex = ev.target.closest(".rg-extra");
    if (ex) {
      state.extra.splice(Number(ex.dataset.j), 1);
      update();
      return;
    }
    if (!ev.target.closest(".rg-bg, [data-g]") || ev.target.closest('[data-g="pts"]')) return;
    if (state.extra.length >= MAX_EXTRA) {
      msg.textContent = `Maksimal ${MAX_EXTRA} titik tambahan. Hapus salah satu dulu.`;
      return;
    }
    const d = toData(ev);
    state.extra.push({ x: round1(clamp(d.x, XD[0], XD[1])), y: round1(clamp(d.y, YD[0], YD[1])) });
    update();
  });

  host.addEventListener("keydown", (ev) => {
    const h = ev.target.closest(".rg-handle");
    if (!h) return;
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[ev.key];
    if (!step) return;
    ev.preventDefault();
    const i = Number(h.dataset.h);
    state.h[i] = round1(clamp(state.h[i] + step * (ev.shiftKey ? 1 : 0.1), YD[0], YD[1]));
    update();
  });

  el.querySelectorAll("[data-k]").forEach((inp) => {
    inp.checked = state[inp.dataset.k];
    inp.addEventListener("change", () => {
      state[inp.dataset.k] = inp.checked;
      update();
    });
  });
  q('[data-act="best"]').addEventListener("click", () => {
    const pts = points();
    const best = fitLine(pts.map((p) => p.x), pts.map((p) => p.y));
    state.h = HX.map((x) => best.a + best.b * x); // tidak dibulatkan: tepat garis terbaik
    update();
  });
  q('[data-act="reset"]').addEventListener("click", () => {
    state.extra = [];
    resetLine();
    update();
  });

  resetLine();
  build();
  let lastW = host.clientWidth;
  new ResizeObserver(() => {
    const w = host.clientWidth;
    if (Math.abs(w - lastW) < 8 || dragging >= 0) return;
    lastW = w;
    build();
  }).observe(host);
}
