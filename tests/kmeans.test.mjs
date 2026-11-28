/* Test src/lib/kmeans.js dan src/lib/scaler.js. Jalankan: npm test
   Bagian pertama membandingkan dengan scikit-learn lewat fixture
   (tests/fixtures/kmeans-sklearn.json, dibuat scripts/buat_fixture_kmeans.py). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runKMeans, initCentroids, createRng, totalPhases, phaseInfo, phaseState } from "../src/lib/kmeans.js";
import { fitScaler } from "../src/lib/scaler.js";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/kmeans-sklearn.json", import.meta.url), "utf8"));

function assertClose(actual, expected, tol, label) {
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(Math.abs(actual - expected) <= tol * scale, `${label}: ${actual} ≠ ${expected}`);
}

function assertMatrixClose(A, B, tol, label) {
  assert.equal(A.length, B.length, `${label}: jumlah baris`);
  A.forEach((row, i) => row.forEach((v, j) => assertClose(v, B[i][j], tol, `${label}[${i}][${j}]`)));
}

/* ------------------------------------------------------------------ scikit-learn */

for (const c of fixture.cases) {
  test(`sama dengan scikit-learn ${fixture.sklearn}: ${c.name}`, () => {
    const scaler = fitScaler(c.X, c.scale);
    c.expected.mean.forEach((v, j) => assertClose(scaler.mean[j], v, 1e-12, `mean[${j}]`));
    c.expected.std.forEach((v, j) => assertClose(scaler.std[j], v, 1e-12, `std[${j}]`));

    const X = scaler.transform(c.X);
    const run = runKMeans(X, c.k, {
      initialCentroids: c.initIndices.map((i) => X[i]),
      maxIter: 300,
      tol: 0,
    });

    assert.ok(run.converged, "harus konvergen");
    assert.deepEqual(run.labels, c.expected.labels, "label cluster");
    assertMatrixClose(run.centroids, c.expected.centroids, 1e-9, "centroid");
    assertClose(run.inertia, c.expected.inertia, 1e-9, "inertia");
    assert.equal(run.iterations.length, c.expected.nIter, "jumlah iterasi");
  });
}

/* ------------------------------------------------------------------ contoh hitung tangan */

test("contoh kecil yang bisa dihitung tangan", () => {
  const X = [[0, 0], [0, 1], [10, 10], [10, 11]];
  const run = runKMeans(X, 2, { initialCentroids: [[0, 0], [10, 10]] });
  assert.deepEqual(run.labels, [0, 0, 1, 1]);
  assert.deepEqual(run.centroids, [[0, 0.5], [10, 10.5]]);
  assert.equal(run.inertia, 1); // 4 titik × 0.5²
  assert.equal(run.iterations.length, 2); // iterasi 2 tidak menggeser centroid
  assert.deepEqual(run.iterations[0].distances[1], [1, Math.sqrt(10 * 10 + 9 * 9)]);
  assert.deepEqual(run.iterations[0].shift, [0.5, 0.5]);
  assert.equal(run.iterations[1].changed, 0);
});

/* ------------------------------------------------------------------ inisialisasi */

const blob = Array.from({ length: 60 }, (_, i) => [Math.cos(i) * (i % 3) * 5, Math.sin(i) * (i % 5)]);

for (const method of ["random", "k-means++"]) {
  test(`${method}: indeks unik dan deterministik per seed`, () => {
    const a = initCentroids(blob, 6, method, createRng(42));
    const b = initCentroids(blob, 6, method, createRng(42));
    assert.equal(new Set(a.indices).size, 6);
    assert.deepEqual(a.indices, b.indices);
    assert.deepEqual(a.centroids, a.indices.map((i) => blob[i]));
  });
}

test("k-means++ tidak memilih titik kembar walau data banyak duplikat", () => {
  const X = [...Array(20).fill([0, 0]), ...Array(20).fill([5, 5]), ...Array(20).fill([9, 0])];
  for (let seed = 0; seed < 50; seed++) {
    const { centroids } = initCentroids(X, 3, "k-means++", createRng(seed));
    assert.equal(new Set(centroids.map(String)).size, 3, `seed ${seed}`);
  }
});

test("runKMeans dengan seed yang sama menghasilkan hal yang sama", () => {
  const a = runKMeans(blob, 4, { seed: 7 });
  const b = runKMeans(blob, 4, { seed: 7 });
  assert.deepEqual(a.labels, b.labels);
  assert.deepEqual(a.initIndices, b.initIndices);
  assert.equal(a.initMethod, "k-means++");
});

/* ------------------------------------------------------------------ kasus tepi */

test("K lebih besar dari jumlah titik ditolak", () => {
  assert.throws(() => runKMeans([[0, 0], [1, 1]], 3), /minimal 3 titik/);
});

test("cluster kosong: centroid tetap di tempat dan dilaporkan", () => {
  const X = [[0, 0], [0, 1], [1, 0]];
  const run = runKMeans(X, 2, { initialCentroids: [[0, 0], [100, 100]] });
  assert.deepEqual(run.iterations[0].emptyClusters, [1]);
  assert.deepEqual(run.centroids[1], [100, 100]);
  assert.deepEqual(run.iterations[0].counts, [3, 0]);
});

test("standardisasi: kolom konstan tidak membuat NaN", () => {
  const s = fitScaler([[1, 5], [2, 5], [3, 5]]);
  assert.equal(s.std[1], 1);
  assert.deepEqual(s.transform([[2, 5]]), [[0, 0]]);
  assert.deepEqual(s.inverse(s.transform([[3, 5]])), [[3, 5]]);
});

test("standardisasi nonaktif: data tidak berubah", () => {
  const s = fitScaler([[1, 2], [3, 4]], false);
  assert.equal(s.active, false);
  assert.deepEqual(s.transform([[1, 2]]), [[1, 2]]);
});

/* ------------------------------------------------------------------ langkah pemutar */

test("pemetaan langkah: init, lalu assign/update per iterasi", () => {
  const X = [[0, 0], [0, 1], [10, 10], [10, 11]];
  const run = runKMeans(X, 2, { initialCentroids: [[0, 0], [0, 1]] });
  assert.equal(totalPhases(run), 1 + 2 * run.iterations.length);
  assert.deepEqual(phaseInfo(0), { iteration: null, kind: "init" });
  assert.deepEqual(phaseInfo(1), { iteration: 0, kind: "assign" });
  assert.deepEqual(phaseInfo(2), { iteration: 0, kind: "update" });
  assert.deepEqual(phaseInfo(3), { iteration: 1, kind: "assign" });

  assert.equal(phaseState(run, 0).labels, null);
  assert.deepEqual(phaseState(run, 0).centroids, [[0, 0], [0, 1]]);
  const assign = phaseState(run, 1);
  assert.deepEqual(assign.centroids, run.iterations[0].centroidsBefore);
  const update = phaseState(run, 2);
  assert.deepEqual(update.centroids, run.iterations[0].centroidsAfter);
  assert.deepEqual(update.previousCentroids, run.iterations[0].centroidsBefore);
});
