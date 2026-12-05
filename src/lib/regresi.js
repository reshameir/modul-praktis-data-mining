/* Regresi linier sederhana (satu fitur) dan metrik error, tanpa akses DOM.
   Dipakai widget regresi-garis; divalidasi terhadap scikit-learn lewat
   tests/fixtures/regresi-sklearn.json (scripts/buat_fixture_regresi.py).

   Konvensi residual sama dengan modul: e = y − ŷ. */

/* Contoh slide kuliah: suhu gudang (°C) vs jumlah produk cacat, 10 hari.
   outlierDay/outlierY = versi outlier dari file Excel pertemuan teori. */
export const SLIDE_SUHU = {
  title: "Suhu gudang vs produk cacat",
  xLabel: "Suhu (°C)",
  yLabel: "Cacat (barang)",
  x: [24, 22, 21, 20, 22, 19, 20, 23, 24, 25],
  y: [10, 5, 6, 3, 6, 4, 5, 9, 11, 13],
  outlierIndex: 2, // hari ke-3
  outlierY: 14, // 6 → 14
};

const mean = (v) => v.reduce((s, t) => s + t, 0) / v.length;

/* Garis least squares: b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², a = ȳ − b·x̄.
   Kalau semua x sama (Sxx = 0) garisnya tidak tunggal: dikembalikan garis datar di ȳ. */
export function fitLine(x, y) {
  if (x.length !== y.length || x.length === 0) throw new Error("x dan y harus sama panjang dan tidak kosong");
  const mx = mean(x);
  const my = mean(y);
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
  }
  const b = sxx === 0 ? 0 : sxy / sxx;
  return { a: my - b * mx, b };
}

export const predict = (line, x) => x.map((v) => line.a + line.b * v);

/* Garis lewat dua titik (x1, y1) dan (x2, y2), x1 ≠ x2. */
export function lineThrough(x1, y1, x2, y2) {
  const b = (y2 - y1) / (x2 - x1);
  return { a: y1 - b * x1, b };
}

/* Metrik dari nilai asli y dan prediksi yhat.
     sse  Σe²           sst  Σ(y − ȳ)²
     mae, mse, rmse, r2 = 1 − sse/sst
   sst = 0 (semua y sama): r2 = 1 kalau sse juga 0, selain itu 0 (seperti scikit-learn). */
export function metrics(y, yhat) {
  const n = y.length;
  const my = mean(y);
  let sse = 0;
  let sae = 0;
  let sst = 0;
  for (let i = 0; i < n; i++) {
    const e = y[i] - yhat[i];
    sse += e * e;
    sae += Math.abs(e);
    sst += (y[i] - my) ** 2;
  }
  const mse = sse / n;
  const r2 = sst === 0 ? (sse === 0 ? 1 : 0) : 1 - sse / sst;
  return { n, sse, sst, mae: sae / n, mse, rmse: Math.sqrt(mse), r2 };
}
