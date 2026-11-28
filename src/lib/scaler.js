/* Standardisasi z-score: z = (x - mean) / std, per kolom.
   Sama dengan sklearn StandardScaler: std memakai ddof=0 (dibagi n, bukan n-1),
   dan kolom dengan std 0 dibiarkan (std dianggap 1).
   Port dari make_scaler() di referensi/kmeans/lab/common.py. */

export function fitScaler(X, active = true) {
  const n = X.length;
  const d = n ? X[0].length : 0;
  if (!active || n === 0) {
    return makeScaler(new Array(d).fill(0), new Array(d).fill(1), false);
  }
  const mean = new Array(d).fill(0);
  for (const row of X) for (let j = 0; j < d; j++) mean[j] += row[j];
  for (let j = 0; j < d; j++) mean[j] /= n;

  const std = new Array(d).fill(0);
  for (const row of X) for (let j = 0; j < d; j++) std[j] += (row[j] - mean[j]) ** 2;
  for (let j = 0; j < d; j++) {
    std[j] = Math.sqrt(std[j] / n);
    if (std[j] === 0) std[j] = 1;
  }
  return makeScaler(mean, std, true);
}

function makeScaler(mean, std, active) {
  return {
    mean,
    std,
    active,
    transform: (X) => X.map((row) => row.map((v, j) => (v - mean[j]) / std[j])),
    inverse: (Z) => Z.map((row) => row.map((v, j) => v * std[j] + mean[j])),
  };
}
