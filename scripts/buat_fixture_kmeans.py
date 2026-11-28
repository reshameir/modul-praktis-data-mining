"""Buat fixture validasi K-Means dari scikit-learn.

Hasilnya tests/fixtures/kmeans-sklearn.json, dibaca oleh tests/kmeans.test.mjs
dan tests/evaluation.test.mjs. Tiap kasus menyimpan data mentah, centroid awal
(sebagai indeks baris), dan hasil scikit-learn (StandardScaler + KMeans
algoritma Lloyd + silhouette). Test JS lalu menjalankan src/lib/ dengan
centroid awal yang sama dan mencocokkan label, centroid, inertia, jumlah
iterasi, dan silhouette (skor rata-rata + nilai 20 titik pertama).

Jalankan dari root repo (butuh uv, tidak mengubah Python global):

    npm run fixture:kmeans

Fixture hanya perlu dibuat ulang kalau daftar kasus di bawah berubah.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import sklearn
from sklearn.cluster import KMeans
from sklearn.datasets import load_iris
from sklearn.metrics import silhouette_samples, silhouette_score
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "referensi" / "kmeans"))
from lab.datasets import MAHASISWA, MALL, generate  # noqa: E402


def lab_data(spec, n, seed, features):
    df, _ = generate(spec, n, seed)
    return df[features].to_numpy(dtype=float)


def iris_data():
    return load_iris().data.astype(float)


# (nama, data mentah, standardisasi?, K, seed pemilih centroid awal)
CASES = [
    ("mall-2d", lab_data(MALL, 200, 42, ["Pendapatan", "Skor Belanja"]), True, 5, 7),
    ("mall-3d", lab_data(MALL, 200, 1, ["Usia", "Pendapatan", "Skor Belanja"]), True, 3, 11),
    ("mall-2d-k8", lab_data(MALL, 300, 5, ["Pendapatan", "Skor Belanja"]), True, 8, 2),
    ("mahasiswa-6d-tanpa-skala", lab_data(MAHASISWA, 150, 3, [f.name for f in MAHASISWA.features]), False, 4, 4),
    ("iris-4d", iris_data(), True, 3, 0),
]


def build_case(name, X_raw, scale, k, init_seed):
    if scale:
        scaler = StandardScaler().fit(X_raw)
        mean, std = scaler.mean_, scaler.scale_
        X = scaler.transform(X_raw)
    else:
        mean, std = np.zeros(X_raw.shape[1]), np.ones(X_raw.shape[1])
        X = X_raw.copy()

    init_idx = np.random.default_rng(init_seed).choice(len(X), size=k, replace=False)
    km = KMeans(n_clusters=k, init=X[init_idx], n_init=1, max_iter=300, tol=0.0, algorithm="lloyd")
    km.fit(X)

    counts = np.bincount(km.labels_, minlength=k)
    if (counts == 0).any():
        raise SystemExit(f"{name}: ada cluster kosong, ganti seed centroid awal.")

    return {
        "name": name,
        "k": k,
        "scale": scale,
        "X": X_raw.tolist(),
        "initIndices": init_idx.tolist(),
        "expected": {
            "mean": mean.tolist(),
            "std": std.tolist(),
            "labels": km.labels_.tolist(),
            "centroids": km.cluster_centers_.tolist(),
            "inertia": float(km.inertia_),
            "nIter": int(km.n_iter_),
            "silhouette": float(silhouette_score(X, km.labels_)),
            "silhouetteSamples": silhouette_samples(X, km.labels_)[:20].tolist(),
        },
    }


def main():
    out = ROOT / "tests" / "fixtures" / "kmeans-sklearn.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    data = {
        "generatedBy": "scripts/buat_fixture_kmeans.py",
        "sklearn": sklearn.__version__,
        "numpy": np.__version__,
        "cases": [build_case(*c) for c in CASES],
    }
    out.write_text(json.dumps(data), encoding="utf-8")
    for c in data["cases"]:
        print(f"{c['name']:<26} n={len(c['X']):<4} K={c['k']}  iterasi={c['expected']['nIter']:<3} "
              f"inertia={c['expected']['inertia']:.4f}  silhouette={c['expected']['silhouette']:.4f}")
    print(f"Tersimpan: {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
