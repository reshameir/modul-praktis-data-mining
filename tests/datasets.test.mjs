/* Test src/lib/datasets.js: generator dataset bawaan. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATASETS, generate, selectColumns, fromCanvasPoints } from "../src/lib/datasets.js";

for (const spec of Object.values(DATASETS)) {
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
