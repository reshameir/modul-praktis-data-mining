"""Konfigurasi bersama + model K-Means tunggal yang dipakai semua tab."""

from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np
import pandas as pd
import streamlit as st

from . import plots
from .datasets import DatasetSpec
from .kmeans import KMeansRun, run_kmeans


@dataclass
class Scaler:
    """Standardisasi z = (x - mean) / std. Kalau nonaktif, mean=0 & std=1."""

    mean: np.ndarray
    std: np.ndarray
    active: bool

    def transform(self, X: np.ndarray) -> np.ndarray:
        return (X - self.mean) / self.std

    def inverse(self, Z: np.ndarray) -> np.ndarray:
        return Z * self.std + self.mean


def make_scaler(X: np.ndarray, active: bool) -> Scaler:
    d = X.shape[1]
    if not active:
        return Scaler(np.zeros(d), np.ones(d), False)
    std = X.std(axis=0)  # ddof=0, sama seperti sklearn StandardScaler
    std[std == 0] = 1.0
    return Scaler(X.mean(axis=0), std, True)


@dataclass
class Ctx:
    """Semua yang dibutuhkan tab: data, konfigurasi, dan hasil K-Means."""

    spec: DatasetSpec
    df: pd.DataFrame  # kolom "ID" + fitur numerik
    truth: pd.Series | None  # segmen asli (hanya dataset sintetis)
    features: list  # fitur yang dipakai untuk clustering
    k: int
    init: str
    init_seed: int
    scale: bool
    # diisi oleh fit_model()
    X_orig: np.ndarray | None = None
    scaler: Scaler | None = None
    Xm: np.ndarray | None = None  # data yang benar-benar dipakai algoritma
    run: KMeansRun | None = None
    error: str | None = None
    ids: np.ndarray = field(default_factory=lambda: np.array([]))

    def label(self, col: str) -> str:
        try:
            return self.spec.feature(col).label
        except KeyError:
            return col

    @property
    def d(self) -> int:
        return len(self.features)

    @property
    def total_phases(self) -> int:
        return 1 + 2 * len(self.run.iterations)

    def guard(self) -> bool:
        """Tampilkan pesan kalau model belum bisa dijalankan. True = aman lanjut."""
        if self.error:
            st.warning(self.error)
            return False
        return True


@st.cache_data(show_spinner=False)
def cached_kmeans(Xm: np.ndarray, k: int, init: str, seed: int) -> KMeansRun:
    return run_kmeans(Xm, k, init=init, seed=seed)


def fit_model(ctx: Ctx) -> Ctx:
    if ctx.d < 2:
        ctx.error = "Pilih minimal 2 fitur di sidebar."
        return ctx
    if len(ctx.df) <= ctx.k:
        ctx.error = f"Butuh minimal {ctx.k + 1} titik data untuk K = {ctx.k}. Saat ini ada {len(ctx.df)} titik."
        return ctx

    ctx.ids = ctx.df["ID"].to_numpy()
    ctx.X_orig = ctx.df[ctx.features].to_numpy(dtype=float)
    ctx.scaler = make_scaler(ctx.X_orig, ctx.scale)
    ctx.Xm = ctx.scaler.transform(ctx.X_orig)
    ctx.run = cached_kmeans(ctx.Xm, ctx.k, ctx.init, ctx.init_seed)

    # data / konfigurasi berubah → kembali ke langkah 0
    sig = (hash(ctx.Xm.tobytes()), tuple(ctx.features), ctx.k, ctx.init, ctx.init_seed, ctx.scale)
    if st.session_state.get("model_sig") != sig:
        st.session_state.model_sig = sig
        st.session_state.phase = 0
        st.session_state.st_point = ctx.ids[0]
        st.session_state.st_last_sel = None
    st.session_state.phase = min(st.session_state.get("phase", 0), ctx.total_phases - 1)
    if st.session_state.get("st_point") not in set(ctx.ids):
        st.session_state.st_point = ctx.ids[0]
    return ctx


# ------------------------------------------------------------- langkah bersama
def phase_info(phase: int):
    """phase 0 = inisialisasi; ganjil = assignment; genap = update."""
    if phase == 0:
        return None, "init"
    return (phase - 1) // 2, ("assign" if (phase - 1) % 2 == 0 else "update")


STAGE_NAME = {"init": "Inisialisasi", "assign": "Assignment", "update": "Update centroid"}


def nav(ctx: Ctx, prefix: str):
    """Tombol & slider langkah. Posisi langkah disimpan di st.session_state.phase,
    jadi semua tab yang memanggil nav() selalu sinkron."""
    total = ctx.total_phases

    def go(delta: int | None = None, to: int | None = None):
        p = st.session_state.get("phase", 0)
        p = to if to is not None else p + delta
        st.session_state.phase = max(0, min(total - 1, p))

    def from_slider():
        st.session_state.phase = st.session_state[f"{prefix}_slider"]

    p = st.session_state.phase
    c1, c2, c3, c4 = st.columns(4)
    c1.button("⏮ Awal", key=f"{prefix}_first", on_click=go, kwargs=dict(to=0), disabled=p == 0, width="stretch")
    c2.button("◀ Sebelumnya", key=f"{prefix}_prev", on_click=go, kwargs=dict(delta=-1), disabled=p == 0,
              width="stretch")
    c3.button("Berikutnya ▶", key=f"{prefix}_next", on_click=go, kwargs=dict(delta=1), disabled=p >= total - 1,
              type="primary", width="stretch")
    c4.button("Akhir ⏭", key=f"{prefix}_last", on_click=go, kwargs=dict(to=total - 1), disabled=p >= total - 1,
              width="stretch")
    if total > 1:
        st.session_state[f"{prefix}_slider"] = p
        st.slider("Lompat ke langkah", 0, total - 1, key=f"{prefix}_slider", on_change=from_slider)

    it_idx, kind = phase_info(p)
    head = f"Langkah {p}/{total - 1}"
    if it_idx is not None:
        head += f" · Iterasi {it_idx + 1}"
    st.progress(p / max(total - 1, 1), text=f"{head} · {STAGE_NAME[kind]}")
    return p, it_idx, kind


def phase_state(ctx: Ctx, it_idx, kind):
    """(labels, centroid_aktif, centroid_lama) dalam ruang model untuk satu langkah."""
    run = ctx.run
    if kind == "init":
        return None, run.initial_centroids, None
    it = run.iterations[it_idx]
    if kind == "assign":
        return it.labels, it.centroids_before, None
    return it.labels, it.centroids_after, it.centroids_before


def view_axes(ctx: Ctx, n: int, label_prefix: str, defaults: tuple) -> list:
    """Pilih fitur yang ditampilkan di grafik (hanya tampilan, tidak mengubah perhitungan)."""
    chosen = []
    cols = st.columns(n)
    for i, axis in enumerate("XYZ"[:n]):
        opts = [f for f in ctx.features if f not in chosen]
        pref = [f for f in list(defaults) + ctx.features if f in opts]
        chosen.append(cols[i].selectbox(f"{label_prefix} {axis}", opts, index=opts.index(pref[0])))
    return chosen


def fmt(v: float, decimals: int = 2) -> str:
    """Format angka untuk LaTeX: negatif diberi kurung."""
    s = f"{v:.{decimals}f}"
    return f"({s})" if v < 0 else s


SUB = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")


def sub(i: int) -> str:
    return str(i).translate(SUB)


INIT_OPTIONS = {
    "k-means++ (disarankan)": "k-means++",
    "Random (acak murni)": "random",
}

INIT_EXPLAIN = {
    "random": (
        "**Random**: pilih K titik data secara acak sebagai centroid awal. "
        "Sederhana, tapi bisa menghasilkan cluster jelek kalau dua centroid awal "
        "berdekatan."
    ),
    "k-means++": (
        "**k-means++**: centroid pertama dipilih acak. Centroid berikutnya dipilih "
        "dengan peluang sebanding kuadrat jarak ke centroid terdekat, jadi centroid "
        "awal cenderung saling berjauhan. Ini default di scikit-learn."
    ),
}

MAX_K = plots.MAX_K
