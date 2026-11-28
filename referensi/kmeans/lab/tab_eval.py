"""Tab mencari K optimal: Elbow (WCSS) dan Silhouette."""

from __future__ import annotations

import numpy as np
import pandas as pd
import plotly.graph_objects as go
import streamlit as st
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from . import plots
from .common import Ctx


@st.cache_data(show_spinner="Menghitung WCSS & silhouette untuk beberapa K...")
def scan_k(Xm: np.ndarray, k_max: int, seed: int) -> pd.DataFrame:
    rows = []
    for k in range(1, k_max + 1):
        km = KMeans(n_clusters=k, n_init=10, random_state=seed).fit(Xm)
        sil = silhouette_score(Xm, km.labels_) if k >= 2 else np.nan
        rows.append({"K": k, "WCSS": km.inertia_, "Silhouette": sil})
    return pd.DataFrame(rows)


def _line(df: pd.DataFrame, y: str, title: str, best_k: int | None, color: str, current_k: int) -> go.Figure:
    fig = go.Figure()
    fig.add_vline(x=current_k, line=dict(color="#888888", width=1, dash="dash"),
                  annotation_text=f"K dipakai = {current_k}", annotation_position="top right")
    fig.add_scatter(x=df["K"], y=df[y], mode="lines+markers", line=dict(color=color, width=2),
                    marker=dict(size=9), name=y, hovertemplate="K=%{x}<br>" + y + "=%{y:.3f}<extra></extra>")
    if best_k is not None:
        row = df[df["K"] == best_k].iloc[0]
        fig.add_scatter(x=[best_k], y=[row[y]], mode="markers+text", text=[f"K = {best_k}"],
                        textposition="top center", marker=dict(size=16, color="rgba(0,0,0,0)",
                                                               line=dict(color=plots.INK, width=2)),
                        showlegend=False, hoverinfo="skip")
    fig.update_layout(title=dict(text=title, x=0), height=360, showlegend=False,
                      margin=dict(l=10, r=10, t=40, b=10))
    fig.update_xaxes(title="Jumlah cluster (K)", dtick=1)
    fig.update_yaxes(title=y)
    return fig


def _elbow_k(df: pd.DataFrame) -> int:
    """Titik siku = titik terjauh dari garis lurus K=1 ke K=max (metode 'kneedle' sederhana)."""
    x = df["K"].to_numpy(float)
    y = df["WCSS"].to_numpy(float)
    xn = (x - x.min()) / (x.max() - x.min())
    yn = (y - y.min()) / (y.max() - y.min() or 1)
    dist = np.abs(yn - (1 - xn))  # garis dari (0,1) ke (1,0)
    return int(x[np.argmax(dist)])


def render(ctx: Ctx):
    st.markdown(
        "K-Means butuh nilai **K** sejak awal. Dua cara populer untuk memilih K: "
        "**Elbow Method** dan **Silhouette Score**. Pakai keduanya, lalu pertimbangkan juga "
        "apakah cluster yang dihasilkan masuk akal secara bisnis."
    )
    if not ctx.guard():
        return
    st.caption(
        f"Memakai {ctx.d} fitur dari sidebar ({', '.join(ctx.features)}). Garis putus-putus = K yang "
        "sedang dipakai. Ubah K di sidebar setelah melihat grafik ini."
    )
    res = scan_k(ctx.Xm, min(10, len(ctx.Xm) - 1), ctx.init_seed)

    k_elbow = _elbow_k(res)
    k_sil = int(res.loc[res["Silhouette"].idxmax(), "K"])

    c1, c2 = st.columns(2)
    with c1:
        st.plotly_chart(_line(res, "WCSS", "Elbow Method", k_elbow, plots.PALETTE[0], ctx.k),
                        width="stretch", key="ev_elbow")
        st.markdown(
            "**WCSS** (Within-Cluster Sum of Squares) = total kuadrat jarak titik ke centroidnya. "
            "WCSS selalu turun saat K bertambah. Cari titik **siku**, yaitu saat penurunannya mulai "
            f"melandai. Deteksi otomatis: **K = {k_elbow}**."
        )
    with c2:
        st.plotly_chart(_line(res.dropna(), "Silhouette", "Silhouette Score", k_sil, plots.PALETTE[2], ctx.k),
                        width="stretch", key="ev_sil")
        st.markdown(
            "**Silhouette** mengukur seberapa dekat titik dengan clusternya sendiri dibanding "
            "cluster tetangga. Rentang -1 sampai 1, makin tinggi makin baik. "
            f"Nilai tertinggi di **K = {k_sil}**."
        )
    st.latex(r"s(i) = \frac{b(i) - a(i)}{\max\{a(i),\, b(i)\}}")
    st.caption(
        "a(i) = rata-rata jarak titik i ke anggota cluster sendiri. b(i) = rata-rata jarak titik i "
        "ke anggota cluster terdekat lainnya."
    )

    if k_elbow == k_sil:
        st.success(f"Kedua metode sepakat: **K = {k_sil}**.")
    else:
        st.info(
            f"Elbow menyarankan K = {k_elbow}, Silhouette menyarankan K = {k_sil}. "
            "Coba keduanya lewat sidebar, lalu pilih yang profil clusternya (tab 🧬) paling mudah "
            "dijelaskan."
        )
    with st.expander("Lihat tabel angka"):
        st.dataframe(res.style.format({"WCSS": "{:,.2f}", "Silhouette": "{:.3f}"}),
                     hide_index=True, width="stretch")
