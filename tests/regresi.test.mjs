/* Test src/lib/regresi.js. Jalankan: npm test
   Dibandingkan dengan scikit-learn lewat tests/fixtures/regresi-sklearn.json
   (dibuat scripts/buat_fixture_regresi.py). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fitLine, predict, metrics, lineThrough, SLIDE_SUHU } from "../src/lib/regresi.js";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/regresi-sklearn.json", import.meta.url), "utf8"));

function close(actual, expected, label, tol = 1e-9) {
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(Math.abs(actual - expected) <= tol * scale, `${label}: ${actual} ≠ ${expected}`);
}

function checkMetrics(m, exp, label) {
  for (const k of ["mae", "mse", "rmse", "r2"]) close(m[k], exp[k], `${label}.${k}`);
}

for (const c of fixture.cases) {
  test(`sama dengan scikit-learn ${fixture.sklearn}: ${c.name}`, () => {
    const line = fitLine(c.x, c.y);
    close(line.a, c.fit.a, "intercept");
    close(line.b, c.fit.b, "slope");
    checkMetrics(metrics(c.y, predict(line, c.x)), c.best, "garis terbaik");
    if (c.line) checkMetrics(metrics(c.y, predict(c.line, c.x)), c.lineMetrics, "garis tetap");
  });
}

test("angka contoh slide di modul (A3/A4)", () => {
  const { x, y } = SLIDE_SUHU;
  const line = fitLine(x, y);
  close(line.b, 560 / 360, "b");
  close(line.a, -9728 / 360, "a");
  const m = metrics(y, predict(line, x));
  assert.equal(m.sst.toFixed(1), "99.6");
  assert.equal(m.sse.toFixed(1), "12.5");
  assert.equal(m.r2.toFixed(2), "0.87");
  // garis least squares: jumlah residual 0
  const sumE = y.reduce((s, v, i) => s + v - (line.a + line.b * x[i]), 0);
  close(sumE, 0, "Σe", 1e-12);

  const yo = y.slice();
  yo[SLIDE_SUHU.outlierIndex] = SLIDE_SUHU.outlierY;
  const mo = metrics(yo, predict(fitLine(x, yo), x));
  assert.equal(mo.r2.toFixed(2), "0.46");
  assert.equal(mo.mae.toFixed(2), "1.73");
});

test("lineThrough dan kasus tepi", () => {
  const l = lineThrough(18, 1, 26, 13);
  close(l.b, 1.5, "b");
  close(l.a, -26, "a");
  assert.deepEqual(fitLine([3, 3, 3], [1, 2, 3]), { a: 2, b: 0 }); // semua x sama
  const m = metrics([5, 5], [5, 5]);
  assert.equal(m.r2, 1);
  assert.equal(metrics([5, 5], [4, 6]).r2, 0);
});
