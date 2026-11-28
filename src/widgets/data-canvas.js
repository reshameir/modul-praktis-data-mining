/* Komponen bersama: kanvas untuk menggambar titik data sendiri.
   Pointer Events, jadi jalan dengan mouse, sentuhan, dan pena.

   const cv = createDataCanvas(root, { onChange, getAxes });
     onChange(points)  dipanggil saat satu goresan selesai (bukan tiap gerakan)
     getAxes()         -> { fx, fy } fitur yang memberi arti sumbu (label & rentang)
   cv.getPoints() / cv.setPoints(points) / cv.redraw()

   Titik disimpan ternormalisasi: { u, v } di [0, 1], u kiri→kanan, v bawah→atas.
   Ubah ke Dataset dengan fromCanvasPoints() di lib/datasets.js.

   Saat ini hanya mode tanpa label (untuk clustering). Mode berlabel (tiap titik
   punya kelas, untuk KNN/klasifikasi) menyusul saat case klasifikasi dibuat. */

export const MAX_POINTS = 500;
const UNDO_LIMIT = 30;
const PAD = { l: 58, r: 12, t: 12, b: 36 };
const SPRAY_STEP = 16; // px jarak gerak per semprotan
const SPRAY_COUNT = 1; // titik per semprotan

const TOOLS = [
  { id: "brush", label: "Kuas" },
  { id: "point", label: "Titik" },
  { id: "erase", label: "Hapus" },
];

export function createDataCanvas(root, { onChange, getAxes }) {
  root.classList.add("viz-canvas");
  root.innerHTML =
    '<div class="viz-canvas-bar">' +
    '<div class="viz-seg" role="radiogroup" aria-label="Alat gambar">' +
    TOOLS.map((t, i) => `<button type="button" role="radio" class="viz-seg-btn" data-tool="${t.id}" aria-checked="${i === 0}">${t.label}</button>`).join("") +
    "</div>" +
    '<label class="viz-canvas-size"><span>Ukuran</span><input type="range" min="10" max="60" value="28" aria-label="Ukuran kuas"></label>' +
    '<button type="button" class="viz-btn" data-act="sample">Contoh acak</button>' +
    '<button type="button" class="viz-btn" data-act="undo" aria-label="Urungkan">↶ Urungkan</button>' +
    '<button type="button" class="viz-btn" data-act="clear">Hapus semua</button>' +
    '<span class="viz-canvas-count" aria-live="polite"></span>' +
    "</div>" +
    '<canvas class="viz-canvas-area" aria-label="Kanvas untuk menggambar titik data. Gunakan tombol Contoh acak kalau tidak memakai mouse atau layar sentuh."></canvas>';

  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const sizeInput = root.querySelector('input[type="range"]');
  const countEl = root.querySelector(".viz-canvas-count");

  let points = [];
  let tool = "brush";
  let undo = [];
  let stroke = null; // { last: {x, y}, travelled, changed }
  let cssW = 0;
  let cssH = 0;

  /* ---------------------------------------------------------------- geometri */
  const area = () => ({ x: PAD.l, y: PAD.t, w: cssW - PAD.l - PAD.r, h: cssH - PAD.t - PAD.b });
  const toUV = (x, y) => {
    const a = area();
    return { u: (x - a.x) / a.w, v: 1 - (y - a.y) / a.h };
  };
  const toXY = (p) => {
    const a = area();
    return { x: a.x + p.u * a.w, y: a.y + (1 - p.v) * a.h };
  };
  const inside = (p) => p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1;
  const radius = () => Number(sizeInput.value);

  function resize() {
    cssW = canvas.clientWidth;
    cssH = Math.round(Math.min(380, Math.max(240, cssW * 0.6)));
    canvas.style.height = cssH + "px";
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  /* ---------------------------------------------------------------- gambar */
  function redraw() {
    if (!cssW) return;
    const cs = getComputedStyle(root.closest(".viz") ?? root);
    const v = (n) => cs.getPropertyValue(n).trim();
    const font = v("--font") || "system-ui, sans-serif";
    const a = area();
    const { fx, fy } = getAxes();

    ctx.clearRect(0, 0, cssW, cssH);
    ctx.fillStyle = v("--viz-surface");
    ctx.fillRect(0, 0, cssW, cssH);

    // Grid 4x4 + label nilai di tepi.
    ctx.strokeStyle = v("--viz-grid");
    ctx.lineWidth = 1;
    ctx.fillStyle = v("--viz-muted");
    ctx.font = `11px ${font}`;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const gx = Math.round(a.x + t * a.w) + 0.5;
      const gy = Math.round(a.y + (1 - t) * a.h) + 0.5;
      ctx.beginPath();
      ctx.moveTo(gx, a.y);
      ctx.lineTo(gx, a.y + a.h);
      ctx.moveTo(a.x, gy);
      ctx.lineTo(a.x + a.w, gy);
      ctx.stroke();
      ctx.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center";
      ctx.textBaseline = "top";
      ctx.fillText(fmtTick(fx, t), gx, a.y + a.h + 4);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(fmtTick(fy, t), a.x - 6, gy);
    }
    ctx.strokeStyle = v("--viz-axis");
    ctx.strokeRect(a.x + 0.5, a.y + 0.5, a.w, a.h);

    // Judul sumbu.
    ctx.fillStyle = v("--viz-muted");
    ctx.font = `600 11.5px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(fx.label, a.x + a.w / 2, cssH - 2);
    ctx.save();
    ctx.translate(11, a.y + a.h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = "middle";
    ctx.fillText(fy.label, 0, 0);
    ctx.restore();

    // Titik.
    ctx.fillStyle = v("--viz-unassigned");
    ctx.strokeStyle = v("--viz-surface");
    ctx.lineWidth = 1.5;
    for (const p of points) {
      const { x, y } = toXY(p);
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (!points.length) {
      ctx.fillStyle = v("--viz-muted");
      ctx.font = `500 14px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Gambar titik di sini", a.x + a.w / 2, a.y + a.h / 2);
    }

    countEl.textContent = `${points.length}/${MAX_POINTS} titik`;
    root.querySelector('[data-act="undo"]').disabled = undo.length === 0;
    root.querySelector('[data-act="clear"]').disabled = points.length === 0;
  }

  /* ---------------------------------------------------------------- edit titik */
  function pushUndo() {
    undo.push(points.slice());
    if (undo.length > UNDO_LIMIT) undo.shift();
  }

  function spray(x, y, count) {
    const r = radius();
    for (let i = 0; i < count && points.length < MAX_POINTS; i++) {
      // Titik acak merata di dalam lingkaran kuas.
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * r;
      const p = toUV(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist);
      if (inside(p)) points.push(p);
    }
  }

  function erase(x, y) {
    const r2 = radius() ** 2;
    const before = points.length;
    points = points.filter((p) => {
      const q = toXY(p);
      return (q.x - x) ** 2 + (q.y - y) ** 2 > r2;
    });
    return points.length !== before;
  }

  function apply(x, y, first) {
    if (tool === "brush") spray(x, y, first ? SPRAY_COUNT + 1 : SPRAY_COUNT);
    else if (tool === "point") {
      if (first && points.length < MAX_POINTS) {
        const p = toUV(x, y);
        if (inside(p)) points.push(p);
      }
    } else erase(x, y);
    redraw();
  }

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    pushUndo();
    const p = pos(e);
    stroke = { last: p, travelled: 0, id: e.pointerId };
    apply(p.x, p.y, true);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!stroke || e.pointerId !== stroke.id || tool === "point") return;
    const p = pos(e);
    stroke.travelled += Math.hypot(p.x - stroke.last.x, p.y - stroke.last.y);
    stroke.last = p;
    if (tool === "erase") return apply(p.x, p.y, false);
    while (stroke.travelled >= SPRAY_STEP) {
      stroke.travelled -= SPRAY_STEP;
      spray(p.x, p.y, SPRAY_COUNT);
    }
    redraw();
  });
  const end = (e) => {
    if (!stroke || e.pointerId !== stroke.id) return;
    stroke = null;
    const prev = undo[undo.length - 1];
    if (prev && prev.length === points.length && prev.every((p, i) => p === points[i])) undo.pop(); // goresan tanpa perubahan
    redraw();
    onChange(points.slice());
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  /* ---------------------------------------------------------------- toolbar */
  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tool]");
    if (t) {
      tool = t.dataset.tool;
      root.querySelectorAll("[data-tool]").forEach((b) => b.setAttribute("aria-checked", String(b === t)));
      return;
    }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "undo" && undo.length) points = undo.pop();
    else if (act === "clear" && points.length) {
      pushUndo();
      points = [];
    } else if (act === "sample") {
      pushUndo();
      points = sampleBlobs();
    } else return;
    redraw();
    onChange(points.slice());
  });

  new ResizeObserver(() => {
    if (canvas.clientWidth !== cssW) resize();
  }).observe(canvas);
  resize();

  return {
    getPoints: () => points.slice(),
    setPoints(p) {
      points = p.slice(0, MAX_POINTS);
      undo = [];
      redraw();
    },
    redraw,
  };
}

/* 3-4 gumpalan acak, untuk contoh cepat (dan untuk pengguna tanpa mouse/sentuh). */
function sampleBlobs() {
  const k = 3 + Math.floor(Math.random() * 2);
  const out = [];
  for (let c = 0; c < k; c++) {
    const cu = 0.15 + Math.random() * 0.7;
    const cv = 0.15 + Math.random() * 0.7;
    const s = 0.04 + Math.random() * 0.05;
    for (let i = 0; i < 30; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * s; // sebaran normal
      const p = { u: cu + Math.cos(ang) * r, v: cv + Math.sin(ang) * r };
      if (p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1) out.push(p);
    }
  }
  return out;
}

function fmtTick(f, t) {
  const val = f.low + t * (f.high - f.low);
  return val.toLocaleString("id-ID", { maximumFractionDigits: f.decimals > 0 ? 1 : 0 });
}
