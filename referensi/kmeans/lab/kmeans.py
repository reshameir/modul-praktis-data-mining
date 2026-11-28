"""Implementasi K-Means manual (numpy) yang menyimpan setiap langkah.

sklearn menyembunyikan proses internal, jadi untuk keperluan belajar kita
tulis sendiri algoritma Lloyd:
    1. Inisialisasi K centroid.
    2. Assignment (E-step): tiap titik masuk ke centroid terdekat.
    3. Update (M-step): centroid baru = rata-rata anggota cluster.
    4. Ulangi 2-3 sampai centroid tidak bergeser (konvergen).
"""

from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np


@dataclass
class Iteration:
    number: int
    centroids_before: np.ndarray  # (k, d)
    distances: np.ndarray  # (n, k) jarak Euclidean titik ke centroid lama
    labels: np.ndarray  # (n,)
    counts: np.ndarray  # (k,)
    centroids_after: np.ndarray  # (k, d)
    shift: np.ndarray  # (k,) jarak pergeseran centroid
    inertia: float  # WCSS memakai centroid baru
    changed: int  # jumlah titik yang pindah cluster dibanding iterasi sebelumnya
    empty_clusters: list = field(default_factory=list)


@dataclass
class KMeansRun:
    init_method: str
    init_indices: np.ndarray
    initial_centroids: np.ndarray
    iterations: list
    converged: bool

    @property
    def labels(self) -> np.ndarray:
        return self.iterations[-1].labels

    @property
    def centroids(self) -> np.ndarray:
        return self.iterations[-1].centroids_after

    @property
    def inertia(self) -> float:
        return self.iterations[-1].inertia


def euclidean(X: np.ndarray, C: np.ndarray) -> np.ndarray:
    """Matriks jarak (n, k)."""
    return np.sqrt(((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=-1))


def init_centroids(X: np.ndarray, k: int, method: str, rng: np.random.Generator):
    n = len(X)
    if method == "random":
        idx = rng.choice(n, size=k, replace=False)
        return X[idx].copy(), idx

    # k-means++: titik pertama acak, titik berikutnya dipilih dengan peluang
    # sebanding kuadrat jarak ke centroid terdekat yang sudah ada.
    idx = [int(rng.integers(n))]
    d2 = ((X - X[idx[0]]) ** 2).sum(axis=1)
    for _ in range(1, k):
        total = d2.sum()
        probs = d2 / total if total > 0 else np.full(n, 1 / n)
        j = int(rng.choice(n, p=probs))
        idx.append(j)
        d2 = np.minimum(d2, ((X - X[j]) ** 2).sum(axis=1))
    idx = np.array(idx)
    return X[idx].copy(), idx


def run_kmeans(
    X: np.ndarray,
    k: int,
    init: str = "k-means++",
    seed: int = 0,
    max_iter: int = 50,
    tol: float = 1e-9,
) -> KMeansRun:
    X = np.asarray(X, dtype=float)
    rng = np.random.default_rng(seed)
    C, init_idx = init_centroids(X, k, init, rng)
    initial = C.copy()

    iterations = []
    prev_labels = None
    converged = False
    for it in range(1, max_iter + 1):
        D = euclidean(X, C)
        labels = D.argmin(axis=1)
        counts = np.bincount(labels, minlength=k)

        new_C = C.copy()
        empty = []
        for j in range(k):
            if counts[j] > 0:
                new_C[j] = X[labels == j].mean(axis=0)
            else:
                empty.append(j)  # cluster kosong: centroid dibiarkan di tempat

        shift = np.sqrt(((new_C - C) ** 2).sum(axis=1))
        inertia = float(((X - new_C[labels]) ** 2).sum())
        changed = len(X) if prev_labels is None else int((labels != prev_labels).sum())

        iterations.append(
            Iteration(
                number=it,
                centroids_before=C.copy(),
                distances=D,
                labels=labels,
                counts=counts,
                centroids_after=new_C,
                shift=shift,
                inertia=inertia,
                changed=changed,
                empty_clusters=empty,
            )
        )
        C = new_C
        prev_labels = labels
        if shift.max() <= tol:
            converged = True
            break

    return KMeansRun(init, init_idx, initial, iterations, converged)
