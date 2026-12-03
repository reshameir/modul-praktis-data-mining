/* Test src/lib/datasets.js: generator dataset bawaan. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATASETS, SLIDE, generate, selectColumns, fromCanvasPoints } from "../src/lib/datasets.js";
import { runKMeans } from "../src/lib/kmeans.js";

/* Dataset sintetis (dibangkitkan dari segmen). Dataset dengan data tetap diuji terpisah. */
for (const spec of Object.values(DATASETS).filter((s) => !s.rows)) {
  test(`${spec.key}: deterministik, dalam rentang, desimal sesuai`, () => {
    const a = generate(spec, 300, 42);
    const b = generate(spec, 300, 42);
    assert.deepEqual(a.rows, b.rows);
    assert.equal(a.rows.length, 300);
    assert.equal(a.ids[0], spec.idPrefix + "001");
    assert.equal(new Set(a.ids).size, 300);
    a.rows.forEach((row) =>
      row.forEach((v, j) => {
        const f = spec.features[j];
        assert.ok(v >= f.low && v <= f.high, `${f.name} = ${v} di luar [${f.low}, ${f.high}]`);
        assert.equal(v, Math.round(v * 10 ** f.decimals) / 10 ** f.decimals, `${f.name} desimal`);
      }),
    );
    // Semua segmen muncul untuk n = 300.
    assert.equal(new Set(a.truth).size, spec.segments.length);
  });
}

test("seed berbeda menghasilkan data berbeda", () => {
  assert.notDeepEqual(generate(DATASETS.mall, 50, 1).rows, generate(DATASETS.mall, 50, 2).rows);
});

test("selectColumns mengambil kolom sesuai nama", () => {
  const ds = generate(DATASETS.mall, 5, 42);
  const cols = selectColumns(ds, ["Skor Belanja", "Usia"]);
  assert.deepEqual(cols[0], [ds.rows[0][2], ds.rows[0][0]]);
  assert.throws(() => selectColumns(ds, ["Tidak Ada"]), /Fitur tidak ada/);
});

test("fromCanvasPoints: posisi kanvas jadi nilai fitur sesuai rentang", () => {
  const [usia, pend] = [DATASETS.mall.features[0], DATASETS.mall.features[1]];
  const ds = fromCanvasPoints([{ u: 0, v: 1 }, { u: 0.5, v: 0 }, { u: 1, v: 0.5 }], usia, pend);
  assert.deepEqual(ds.rows, [[17, 400], [44, 15], [70, 208]]); // 17+0.5*53=43.5 -> 44
  assert.deepEqual(ds.ids, ["T001", "T002", "T003"]);
  assert.deepEqual(ds.features.map((f) => f.name), ["Usia", "Pendapatan"]);
  assert.equal(ds.truth, null);
  assert.deepEqual(selectColumns(ds, ["Usia", "Pendapatan"]), ds.rows);
});

test("fromCanvasPoints: kanvas kosong menghasilkan dataset kosong", () => {
  const ds = fromCanvasPoints([], DATASETS.mall.features[0], DATASETS.mall.features[1]);
  assert.equal(ds.rows.length, 0);
});

test("contoh slide M1–M7: data tetap dan hasil sama dengan slide kuliah", () => {
  const ds = generate(SLIDE, 999, 1); // n dan seed diabaikan untuk data tetap
  assert.deepEqual(ds.ids, ["M1", "M2", "M3", "M4", "M5", "M6", "M7"]);
  assert.deepEqual(ds.rows, SLIDE.rows);
  const run = runKMeans(ds.rows, 2, { initialCentroids: SLIDE.initialCentroids });
  // Slide: C1 = {M1, M2, M6, M7}, C2 = {M3, M4, M5}, berhenti di iterasi 2.
  assert.deepEqual(run.labels, [0, 0, 1, 1, 1, 0, 0]);
  assert.equal(run.iterations.length, 2);
  // Jarak iterasi 1 ke C1(3, 4), dibulatkan 2 desimal seperti di slide.
  assert.deepEqual(run.iterations[0].distances.map((d) => +d[0].toFixed(2)), [1.41, 1.8, 2.06, 3.94, 4.06, 0.94, 1.12]);
  assert.deepEqual(run.centroids.map((c) => c.map((v) => +v.toFixed(3))), [[2.875, 4.95], [6.167, 3]]);
});

/* Dataset regresi (tiket helpdesk): dipakai CSV praktik, jadi harus deterministik
   dan cocok dengan angka di docs/modul-regresi.md. */
import { generateTiket } from "../src/lib/regresi-data.js";

test("tiket: deterministik, rentang kolom benar, 9 tiket menunggu vendor (seed 42)", () => {
  const a = generateTiket(300, 42);
  assert.deepEqual(a.rows, generateTiket(300, 42).rows);
  assert.deepEqual(a.columns, ["Antrean", "Teknisi", "Prioritas", "Durasi"]);
  assert.equal(a.ids[0], "T001");
  for (const [antrean, teknisi, prioritas, durasi] of a.rows) {
    assert.ok(Number.isInteger(antrean) && antrean >= 0 && antrean <= 30);
    assert.ok(Number.isInteger(teknisi) && teknisi >= 2 && teknisi <= 6);
    assert.ok(["Rendah", "Sedang", "Tinggi"].includes(prioritas));
    assert.ok(durasi >= 0.3 && durasi <= 48);
  }
  assert.equal(a.vendor.filter(Boolean).length, 9);
});
