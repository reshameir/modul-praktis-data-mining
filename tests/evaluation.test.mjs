/* Test src/lib/evaluation.js. Silhouette dibandingkan dengan scikit-learn
   lewat fixture yang sama dengan test K-Means. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { silhouetteSamples, silhouetteScore, scanK, elbowK, bestSilhouetteK } from "../src/lib/evaluation.js";
import { fitScaler } from "../src/lib/scaler.js";
import { createRng } from "../src/lib/kmeans.js";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/kmeans-sklearn.json", import.meta.url), "utf8"));
const close = (a, b, tol, label) => assert.ok(Math.abs(a - b) <= tol, `${label}: ${a} ≠ ${b}`);

for (const c of fixture.cases) {
  test(`silhouette sama dengan scikit-learn ${fixture.sklearn}: ${c.name}`, () => {
    const X = fitScaler(c.X, c.scale).transform(c.X);
    close(silhouetteScore(X, c.expected.labels), c.expected.silhouette, 1e-10, "skor");
    const s = silhouetteSamples(X, c.expected.labels);
    c.expected.silhouetteSamples.forEach((v, i) => close(s[i], v, 1e-10, `titik ${i}`));
  });
}

test("silhouette: contoh kecil yang bisa dihitung tangan", () => {
  // Titik 0 (x=0):  a = 1, b = rata-rata(10, 11) = 10,5 -> s = 9,5/10,5
  // Titik 1 (x=1):  a = 1, b = rata-rata(9, 10)  = 9,5  -> s = 8,5/9,5
  // Titik 2 dan 3 simetris dengan titik 1 dan 0.
  const X = [[0], [1], [10], [11]];
  const s = silhouetteSamples(X, [0, 0, 1, 1]);
  close(s[0], 9.5 / 10.5, 1e-12, "s0");
  close(s[1], 8.5 / 9.5, 1e-12, "s1");
  close(silhouetteScore(X, [0, 0, 1, 1]), (2 * (9.5 / 10.5) + 2 * (8.5 / 9.5)) / 4, 1e-12, "rata-rata");
});

test("silhouette: titik sendirian di cluster-nya bernilai 0", () => {
  const s = silhouetteSamples([[0], [1], [10]], [0, 0, 1]);
  assert.equal(s[2], 0);
});

test("silhouette: satu cluster saja ditolak", () => {
  assert.throws(() => silhouetteScore([[0], [1], [2]], [0, 0, 0]), /2 sampai n-1/);
});

test("elbowK: siku pada kurva yang jelas", () => {
  const rows = [100, 40, 12, 10, 9, 8.5, 8].map((wcss, i) => ({ k: i + 1, wcss }));
  assert.equal(elbowK(rows), 3);
  assert.equal(elbowK(rows.slice(0, 2)), null);
});

test("scanK menemukan 3 gumpalan yang jelas", () => {
  const rand = createRng(5);
  const centers = [[0, 0], [10, 0], [5, 9]];
  const X = [];
  centers.forEach(([cx, cy]) => {
    for (let i = 0; i < 40; i++) X.push([cx + (rand() - 0.5) * 2, cy + (rand() - 0.5) * 2]);
  });
  const rows = scanK(X, 8, { seed: 1, nInit: 5 });
  assert.equal(rows.length, 8);
  assert.equal(rows[0].silhouette, null);
  rows.slice(1).forEach((r, i) => assert.ok(r.wcss <= rows[i].wcss + 1e-9, "WCSS tidak naik saat K bertambah"));
  assert.equal(elbowK(rows), 3);
  assert.equal(bestSilhouetteK(rows), 3);
});

test("scanK: K maksimum dibatasi n - 1", () => {
  const rows = scanK([[0, 0], [1, 1], [5, 5], [6, 6]], 8, { nInit: 2 });
  assert.equal(rows.length, 3);
});
