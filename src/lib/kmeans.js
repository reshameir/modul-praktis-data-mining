/* K-Means (algoritma Lloyd) yang menyimpan state setiap langkah.
   Port dari referensi/kmeans/lab/kmeans.py. Tidak bergantung pada DOM,
   jadi bisa dipakai widget di browser dan diuji di Node.

     1. Inisialisasi K centroid (random atau k-means++).
     2. Assignment: tiap titik masuk ke centroid terdekat (jarak Euclidean).
     3. Update: centroid baru = rata-rata anggota cluster.
     4. Ulangi 2-3 sampai centroid tidak bergeser (konvergen).

   Format data: X = array baris, tiap baris array angka (number[][]).
   Hasil divalidasi terhadap scikit-learn: lihat tests/kmeans.test.mjs. */

/* ------------------------------------------------------------------ RNG */

/* PRNG mulberry32: cepat, deterministik per seed. Hasil acaknya TIDAK sama
   dengan numpy, jadi centroid awal dari seed yang sama akan berbeda dengan
   versi Python. Yang divalidasi adalah algoritmanya, bukan urutan acaknya. */
export function createRng(seed = 0) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Bilangan bulat acak di [0, n). */
const randInt = (rand, n) => Math.floor(rand() * n);

/* ------------------------------------------------------------------ jarak */

export function sqDist(a, b) {
  let s = 0;
  for (let j = 0; j < a.length; j++) {
    const d = a[j] - b[j];
    s += d * d;
  }
  return s;
}

export const euclidean = (a, b) => Math.sqrt(sqDist(a, b));

/* ------------------------------------------------------------------ inisialisasi */

/* Kembalikan { centroids, indices }: centroid awal (salinan baris X) dan
   indeks baris yang dipilih. */
export function initCentroids(X, k, method, rand) {
  const n = X.length;
  if (k > n) throw new Error(`K = ${k} lebih besar dari jumlah titik (${n}).`);

  if (method === "random") {
    // Fisher-Yates parsial: k indeks berbeda tanpa pengulangan.
    const pool = Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < k; i++) {
      const j = i + randInt(rand, n - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const indices = pool.slice(0, k);
    return { centroids: indices.map((i) => X[i].slice()), indices };
  }

  if (method !== "k-means++") throw new Error(`Metode inisialisasi tidak dikenal: ${method}`);

  // k-means++: titik pertama acak, titik berikutnya dipilih dengan peluang
  // sebanding kuadrat jarak ke centroid terdekat yang sudah ada.
  const indices = [randInt(rand, n)];
  const d2 = X.map((x) => sqDist(x, X[indices[0]]));
  for (let c = 1; c < k; c++) {
    const total = d2.reduce((s, v) => s + v, 0);
    let j;
    if (total > 0) {
      let r = rand() * total;
      j = 0;
      while (j < n - 1 && (r -= d2[j]) >= 0) j++;
      // Kalau pembulatan float membuat pilihan jatuh di titik berjarak 0
      // (sudah jadi centroid / duplikat), ambil titik terakhir yang jaraknya > 0.
      if (d2[j] === 0) j = d2.findLastIndex((v) => v > 0);
    } else {
      j = randInt(rand, n); // semua titik identik: pilih acak
    }
    indices.push(j);
    for (let i = 0; i < n; i++) d2[i] = Math.min(d2[i], sqDist(X[i], X[j]));
  }
  return { centroids: indices.map((i) => X[i].slice()), indices };
}

/* ------------------------------------------------------------------ Lloyd */

/* Jalankan K-Means dan simpan setiap iterasi.

   options:
     init              "k-means++" (bawaan) atau "random"
     seed              seed RNG untuk inisialisasi (bawaan 0)
     initialCentroids  centroid awal yang dipaksakan (melewati init/seed);
                       dipakai untuk validasi terhadap scikit-learn
     maxIter           batas iterasi (bawaan 50)
     tol               berhenti kalau pergeseran centroid terbesar <= tol
     trace             false = jangan simpan matriks jarak tiap iterasi
                       (hemat memori saat K-Means dijalankan berkali-kali)

   Hasil:
     {
       initMethod, initIndices, initialCentroids,
       iterations: [{
         number,            // 1, 2, ...
         centroidsBefore,   // (k, d) centroid yang dipakai assignment
         distances,         // (n, k) jarak Euclidean titik ke centroidsBefore
         labels,            // (n) cluster tiap titik, 0..k-1
         counts,            // (k) jumlah anggota tiap cluster
         centroidsAfter,    // (k, d) centroid baru = rata-rata anggota
         shift,             // (k) jarak pergeseran tiap centroid
         inertia,           // WCSS memakai centroidsAfter
         changed,           // titik yang pindah cluster dari iterasi sebelumnya
         emptyClusters,     // indeks cluster tanpa anggota
       }],
       converged, labels, centroids, inertia   // ringkasan iterasi terakhir
     }

   Cluster kosong: centroid dibiarkan di tempat (sama dengan versi Python).
   scikit-learn berbeda di sini: ia memindahkan centroid kosong ke titik
   terjauh. Jadi hasil hanya dijamin sama dengan scikit-learn selama tidak
   ada cluster kosong. */
export function runKMeans(X, k, options = {}) {
  const { init = "k-means++", seed = 0, initialCentroids, maxIter = 50, tol = 1e-9, trace = true } = options;
  const n = X.length;
  if (n === 0) throw new Error("Data kosong.");
  if (!Number.isInteger(k) || k < 1) throw new Error(`K harus bilangan bulat >= 1, dapat ${k}.`);
  if (k > n) throw new Error(`Butuh minimal ${k} titik untuk K = ${k}. Saat ini ada ${n} titik.`);
  const d = X[0].length;

  let C, initIndices, initMethod;
  if (initialCentroids) {
    if (initialCentroids.length !== k) throw new Error("Jumlah initialCentroids harus sama dengan K.");
    C = initialCentroids.map((c) => c.slice());
    initIndices = null;
    initMethod = "manual";
  } else {
    const r = initCentroids(X, k, init, createRng(seed));
    C = r.centroids;
    initIndices = r.indices;
    initMethod = init;
  }
  const initial = C.map((c) => c.slice());

  const iterations = [];
  let prevLabels = null;
  let converged = false;

  for (let it = 1; it <= maxIter; it++) {
    // Assignment: jarak ke tiap centroid, ambil yang terkecil.
    // Kalau seri, cluster dengan indeks terkecil menang (sama dengan numpy argmin).
    const distances = new Array(n);
    const labels = new Array(n);
    const counts = new Array(k).fill(0);
    for (let i = 0; i < n; i++) {
      const row = new Array(k);
      let best = 0;
      for (let j = 0; j < k; j++) {
        row[j] = euclidean(X[i], C[j]);
        if (row[j] < row[best]) best = j;
      }
      distances[i] = row;
      labels[i] = best;
      counts[best]++;
    }

    // Update: rata-rata anggota tiap cluster.
    const sums = Array.from({ length: k }, () => new Array(d).fill(0));
    for (let i = 0; i < n; i++) {
      const s = sums[labels[i]];
      for (let f = 0; f < d; f++) s[f] += X[i][f];
    }
    const emptyClusters = [];
    const newC = C.map((c, j) => {
      if (counts[j] === 0) {
        emptyClusters.push(j);
        return c.slice();
      }
      return sums[j].map((v) => v / counts[j]);
    });

    const shift = newC.map((c, j) => euclidean(c, C[j]));
    let inertia = 0;
    for (let i = 0; i < n; i++) inertia += sqDist(X[i], newC[labels[i]]);
    const changed = prevLabels === null ? n : labels.reduce((s, l, i) => s + (l !== prevLabels[i] ? 1 : 0), 0);

    iterations.push({
      number: it,
      centroidsBefore: C,
      distances: trace ? distances : null,
      labels,
      counts,
      centroidsAfter: newC,
      shift,
      inertia,
      changed,
      emptyClusters,
    });

    C = newC;
    prevLabels = labels;
    if (Math.max(...shift) <= tol) {
      converged = true;
      break;
    }
  }

  const last = iterations[iterations.length - 1];
  return {
    initMethod,
    initIndices,
    initialCentroids: initial,
    iterations,
    converged,
    labels: last.labels,
    centroids: last.centroidsAfter,
    inertia: last.inertia,
  };
}

/* ------------------------------------------------------------------ langkah */

/* Urutan langkah untuk pemutar: 0 = inisialisasi, lalu tiap iterasi punya
   dua langkah (assign, update). Sama dengan phase_info() di versi Python. */
export const totalPhases = (run) => 1 + 2 * run.iterations.length;

export function phaseInfo(phase) {
  if (phase === 0) return { iteration: null, kind: "init" };
  return { iteration: Math.floor((phase - 1) / 2), kind: (phase - 1) % 2 === 0 ? "assign" : "update" };
}

/* State yang digambar pada satu langkah:
   { labels, centroids, previousCentroids } (labels null di langkah 0). */
export function phaseState(run, phase) {
  const { iteration, kind } = phaseInfo(phase);
  if (kind === "init") return { kind, iteration, labels: null, centroids: run.initialCentroids, previousCentroids: null };
  const it = run.iterations[iteration];
  if (kind === "assign") return { kind, iteration, labels: it.labels, centroids: it.centroidsBefore, previousCentroids: null };
  return { kind, iteration, labels: it.labels, centroids: it.centroidsAfter, previousCentroids: it.centroidsBefore };
}
