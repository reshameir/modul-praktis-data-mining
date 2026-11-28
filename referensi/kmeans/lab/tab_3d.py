"""Tab 3D: visualisasi 3D dari proses K-Means yang SAMA dengan tab Step-by-Step.

Langkah (Next/Prev) tersinkron dengan tab Step-by-Step.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
import streamlit as st

from . import plots
from .common import Ctx, STAGE_NAME, nav, phase_state, view_axes


def render(ctx: Ctx):
    st.markdown(
        "Visualisasi 3D dari proses K-Means yang **sama persis** dengan tab Step-by-Step. "
        "Posisi langkahnya juga sinkron. Putar grafik dengan drag, zoom dengan scroll."
    )
    if not ctx.guard():
        return
    if ctx.d < 3:
        st.info(
            f"Clustering saat ini memakai {ctx.d} fitur. Tambahkan minimal 1 fitur lagi di sidebar "
            "untuk melihat visualisasi 3D."
            + (" (Data gambar sendiri hanya punya 2 fitur.)" if ctx.spec.key == "canvas" else "")
        )
        return

    axes = view_axes(ctx, 3, "Sumbu 3D", ctx.spec.default_3d)
    if ctx.d > 3:
        st.caption(f"Perhitungan memakai {ctx.d} fitur. Grafik menampilkan 3 di antaranya.")

    st.divider()
    phase, it_idx, kind = nav(ctx, "d3")
    idx = [ctx.features.index(a) for a in axes]
    inv = lambda C: None if C is None else ctx.scaler.inverse(C)[:, idx]  # noqa: E731

    labels, C, C_old = phase_state(ctx, it_idx, kind)
    run = ctx.run
    n_done = 0 if kind == "init" else (it_idx + 1 if kind == "update" else it_idx)
    paths = [inv(run.initial_centroids)] + [inv(it.centroids_after) for it in run.iterations[:n_done]]
    sel = int(np.where(ctx.ids == st.session_state.st_point)[0][0])

    title = "Centroid awal" if kind == "init" else f"Iterasi {it_idx + 1} · {STAGE_NAME[kind]}"
    col_plot, col_info = st.columns([2, 1])
    with col_plot:
        fig = plots.scatter_state_3d(
            ctx.X_orig[:, idx], ctx.ids, labels, ctx.k, inv(C),
            centroid_paths=paths if n_done > 0 else None,
            ghost_centroids=inv(C_old),
            highlight=sel,
            lines_from_highlight=kind == "assign",
            axis_labels=tuple(ctx.label(a) for a in axes),
            title=title,
        )
        st.plotly_chart(fig, width="stretch", key="d3_plot")
        st.caption(
            f"Lingkaran hitam = titik contoh `{ctx.ids[sel]}` (ganti di tab Step-by-Step). "
            "Garis berwarna = jejak perpindahan centroid."
        )

    with col_info:
        st.markdown(f"#### {STAGE_NAME[kind]}")
        if kind == "init":
            st.markdown("Centroid awal sudah dipilih. Belum ada titik yang masuk cluster.")
        else:
            it = run.iterations[it_idx]
            if kind == "assign":
                st.markdown(
                    f"Jarak dihitung dengan {ctx.d} suku (satu per fitur). Titik `{ctx.ids[sel]}` "
                    f"masuk **{plots.cname(int(it.labels[sel]))}**."
                )
                if it.number > 1:
                    st.markdown(f"**{it.changed} titik** pindah cluster di iterasi ini.")
            else:
                st.markdown(
                    f"Centroid bergeser ke rata-rata anggotanya. Pergeseran terbesar: **{it.shift.max():.3f}**. "
                    f"WCSS = **{it.inertia:,.3f}**."
                )
                if it.shift.max() <= 1e-9:
                    st.success(f"Konvergen di iterasi {it.number}.")
            C_tab = pd.DataFrame(ctx.scaler.inverse(C)[:, idx], columns=axes)
            C_tab.insert(0, "Cluster", [plots.cname(j) for j in range(ctx.k)])
            C_tab.insert(1, "Anggota", it.counts)
            st.markdown("**Posisi centroid (satuan asli)**")
            st.dataframe(C_tab.style.format(precision=1), hide_index=True, width="stretch")
        st.caption("Detail perhitungan angka ada di tab 🧮 Step-by-Step.")

    with st.expander("💡 Kenapa perlu 3D?"):
        st.markdown(
            "Dua kelompok bisa terlihat **menumpuk** jika hanya dilihat dari 2 fitur, padahal "
            "terpisah jelas di fitur ketiga. Bandingkan grafik di tab Step-by-Step dengan grafik ini "
            "pada langkah yang sama. Untuk lebih dari 3 fitur, kita tidak bisa menggambar semuanya "
            "sekaligus, jadi dipakai **PCA** (tab 🧬)."
        )
