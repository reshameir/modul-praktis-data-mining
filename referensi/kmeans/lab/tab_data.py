"""Tab Data: kanvas gambar titik (jika dipilih), kamus data, dan alasan standardisasi."""

from __future__ import annotations

import pandas as pd
import plotly.express as px
import streamlit as st

from . import plots
from .common import Ctx
from .datasets import DatasetSpec, data_dictionary

try:
    from streamlit_drawable_canvas import st_canvas

    HAS_CANVAS = True
except Exception:  # paket tidak terpasang / tidak kompatibel
    HAS_CANVAS = False

CANVAS_W, CANVAS_H = 700, 420


def render_canvas(spec: DatasetSpec) -> pd.DataFrame:
    """Tampilkan kanvas dan kembalikan titik yang digambar sebagai DataFrame."""
    fx, fy = spec.features[0], spec.features[1]
    empty = pd.DataFrame({"ID": pd.Series(dtype=str), fx.name: pd.Series(dtype=float),
                          fy.name: pd.Series(dtype=float)})
    st.markdown("### ✏️ Gambar titik sendiri")
    if not HAS_CANVAS:
        st.error("Paket `streamlit-drawable-canvas` tidak tersedia. Pilih sumber data lain di sidebar.")
        return empty

    st.caption(
        f"Klik untuk menaruh titik. Horizontal = **{fx.label}** ({fx.low:g} di kiri sampai {fx.high:g} "
        f"di kanan). Vertikal = **{fy.label}** ({fy.low:g} di bawah sampai {fy.high:g} di atas). "
        "Pakai tombol undo/hapus di bawah kanvas untuk koreksi. Semua tab langsung memakai titik ini."
    )
    result = st_canvas(
        fill_color="rgba(37, 125, 224, 0.8)",
        stroke_width=1,
        stroke_color="#1757ac",
        background_color="#f4f6f8",
        height=CANVAS_H,
        width=CANVAS_W,
        drawing_mode="point",
        point_display_radius=5,
        key="canvas",
        display_toolbar=True,
    )
    if result.json_data is None:
        return empty
    rows = []
    for obj in result.json_data.get("objects", []):
        left, top = obj.get("left", 0.0), obj.get("top", 0.0)
        if obj.get("originX") != "center":
            left += obj.get("width", 0.0) * obj.get("scaleX", 1.0) / 2
        if obj.get("originY") != "center":
            top += obj.get("height", 0.0) * obj.get("scaleY", 1.0) / 2
        x_val = fx.low + (left / CANVAS_W) * (fx.high - fx.low)
        y_val = fy.low + (1 - top / CANVAS_H) * (fy.high - fy.low)
        rows.append((round(x_val, max(fx.decimals, 1)), round(y_val, max(fy.decimals, 1))))
    if not rows:
        return empty
    df = pd.DataFrame(rows, columns=[fx.name, fy.name])
    df.insert(0, "ID", [f"T{i + 1:03d}" for i in range(len(df))])
    st.caption(f"{len(df)} titik digambar.")
    return df


def render(ctx: Ctx):
    st.markdown(f"### {ctx.spec.title}")
    st.markdown(ctx.spec.context)

    st.markdown("#### Kamus data")
    st.dataframe(data_dictionary(ctx.spec, ctx.df, ctx.features), hide_index=True, width="stretch")
    if ctx.spec.key == "canvas":
        st.caption("Arti sumbu kanvas bisa diganti di sidebar (Tema sumbu).")
    else:
        st.caption("Kolom **Dipakai** = fitur yang ikut dihitung K-Means. Ubah pilihannya di sidebar.")

    if ctx.df.empty:
        return

    c1, c2 = st.columns([1.4, 1])
    with c1:
        st.markdown(f"#### Data ({len(ctx.df)} {ctx.spec.entity})")
        st.dataframe(ctx.df, hide_index=True, width="stretch", height=300)
    with c2:
        st.markdown("#### Kenapa perlu standardisasi?")
        feats = ctx.features if ctx.d >= 2 else [f.name for f in ctx.spec.features]
        X = ctx.df[feats]
        var = X.var(ddof=0)
        var_share = var / (var.sum() or 1) * 100
        share = pd.DataFrame({"Fitur": var_share.index, "Porsi varians (%)": var_share.values}).sort_values(
            "Porsi varians (%)"
        )
        fig = px.bar(share, x="Porsi varians (%)", y="Fitur", orientation="h", height=240,
                     color_discrete_sequence=[plots.PALETTE[0]], text_auto=".1f")
        fig.update_layout(margin=dict(l=10, r=10, t=10, b=10))
        st.plotly_chart(fig, width="stretch", key="dt_var")
        top = var_share.idxmax()
        st.markdown(
            f"Tanpa standardisasi, **{top}** menyumbang {var_share.max():.0f}% total varians fitur yang "
            "dipakai, sehingga jarak Euclidean didominasi fitur itu. Standardisasi z-score menyamakan "
            "skala semua fitur:"
        )
        st.latex(r"z = \frac{x - \mu}{\sigma}")
        st.caption("μ = rata-rata kolom, σ = simpangan baku kolom. Setelah standardisasi tiap fitur punya μ=0, σ=1.")
        st.markdown(f"Status sekarang: **{'aktif' if ctx.scale else 'nonaktif'}** (atur di sidebar).")

    if ctx.d >= 3:
        with st.expander("🔍 Scatter matrix fitur yang dipakai"):
            fig = px.scatter_matrix(ctx.df, dimensions=ctx.features, height=700, opacity=0.5,
                                    color_discrete_sequence=[plots.PALETTE[0]])
            fig.update_traces(diagonal_visible=False, marker=dict(size=4))
            fig.update_layout(margin=dict(l=10, r=10, t=10, b=10))
            st.plotly_chart(fig, width="stretch", key="dt_matrix")
            st.caption("Gunakan grafik ini untuk menebak pasangan fitur mana yang sudah memperlihatkan kelompok.")
