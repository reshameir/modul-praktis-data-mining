/* Evaluasi clustering: Silhouette, scan WCSS per K, dan deteksi siku (Elbow).
   Port dari referensi/kmeans/lab/tab_eval.py. Tanpa DOM, diuji di Node.
   Silhouette divalidasi terhadap sklearn.metrics.silhouette_score lewat fixture. */
import { runKMeans, euclidean } from "./kmeans.js";

/* Nilai silhouette tiap titik.
     a(i) = rata-rata jarak i ke anggota lain di cluster-nya sendiri
     b(i) = rata-rata jarak i ke anggota cluster lain yang paling dekat
     s(i) = (b - a) / max(a, b)
   Titik yang sendirian di cluster-nya diberi s = 0 (sama dengan scikit-learn). */
export function silhouetteSamples(X, labels) {
  const n = X.length;
  const k = Math.max(...labels) + 1;
  const counts = new Array(k).fill(0);
  labels.forEach((l) => counts[l]++);
  const used = counts.filter((c) => c > 0).length;
  if (used < 2 || used > n - 1) {
    throw new Error(`Silhouette butuh 2 sampai n-1 cluster berisi, dapat ${used} (n = ${n}).`);
  }

  // Jumlah jarak tiap titik ke tiap cluster: O(n² · d), cukup cepat untuk n <= 500.
  const sums = Array.from({ length: n }, () => new Array(k).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = euclidean(X[i], X[j]);
      sums[i][labels[j]] += d;
      sums[j][labels[i]] += d;
    }
  }

  return sums.map((row, i) => {
    const own = labels[i];
    if (counts[own] === 1) return 0;
    const a = row[own] / (counts[own] - 1);
    let b = Infinity;
    for (let c = 0; c < k; c++) {
      if (c !== own && counts[c] > 0) b = Math.min(b, row[c] / counts[c]);
    }
    const m = Math.max(a, b);
    return m === 0 ? 0 : (b - a) / m;
  });
}

export function silhouetteScore(X, labels) {
  const s = silhouetteSamples(X, labels);
  return s.reduce((t, v) => t + v, 0) / s.length;
}

/* Jalankan K-Means untuk K = 1..kMax dan catat WCSS + silhouette.
   Tiap K dijalankan nInit kali dengan seed berbeda, lalu diambil inertia
   terkecil (sama seperti n_init di scikit-learn), supaya kurva tidak
   bergerigi karena centroid awal yang sial.
   Hasil: [{ k, wcss, silhouette (null untuk K = 1), labels }] */
export function scanK(X, kMax, { init = "k-means++", seed = 0, nInit = 10 } = {}) {
  const top = Math.min(kMax, X.length - 1);
  const rows = [];
  for (let k = 1; k <= top; k++) {
    let best = null;
    for (let r = 0; r < nInit; r++) {
      const run = runKMeans(X, k, { init, seed: seed * 1000 + k * 37 + r, maxIter: 100, trace: false });
      if (!best || run.inertia < best.inertia) best = run;
    }
    const usedClusters = new Set(best.labels).size;
    rows.push({
      k,
      wcss: best.inertia,
      silhouette: k >= 2 && usedClusters >= 2 && usedClusters <= X.length - 1 ? silhouetteScore(X, best.labels) : null,
      labels: best.labels,
    });
  }
  return rows;
}

/* Titik siku = titik terjauh dari garis lurus antara K pertama dan K terakhir
   (metode "kneedle" sederhana, sama dengan _elbow_k() di versi Python).
   rows: [{ k, wcss }] terurut menurut k. */
export function elbowK(rows) {
  if (rows.length < 3) return null;
  const xs = rows.map((r) => r.k);
  const ys = rows.map((r) => r.wcss);
  const [xMin, xMax] = [Math.min(...xs), Math.max(...xs)];
  const [yMin, yMax] = [Math.min(...ys), Math.max(...ys)];
  let best = 0;
  let bestDist = -Infinity;
  rows.forEach((r, i) => {
    const xn = (r.k - xMin) / (xMax - xMin);
    const yn = (r.wcss - yMin) / (yMax - yMin || 1);
    const dist = Math.abs(yn - (1 - xn)); // garis dari (0,1) ke (1,0)
    if (dist > bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return rows[best].k;
}

/* K dengan silhouette tertinggi. */
export function bestSilhouetteK(rows) {
  const valid = rows.filter((r) => r.silhouette != null);
  if (!valid.length) return null;
  return valid.reduce((a, b) => (b.silhouette > a.silhouette ? b : a)).k;
}
