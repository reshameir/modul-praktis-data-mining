"""Tab Step-by-Step: K-Means langkah demi langkah (Next/Prev) lengkap dengan perhitungan.

Perhitungan memakai SEMUA fitur yang dipilih di sidebar. Grafik 2D hanya
menampilkan dua di antaranya.
"""

from __future__ import annotations

from types import SimpleNamespace

import numpy as np
import pandas as pd
import plotly.express as px
import streamlit as st

from . import plots
from .common import INIT_EXPLAIN, Ctx, fmt, nav, phase_state, sub, view_axes

LATEX_MAX_D = 3  # di atas ini, perhitungan jarak ditampilkan sebagai tabel


def _feature_legend(ctx: Ctx) -> str:
    return ", ".join(f"x{sub(i + 1)} = {f}" for i, f in enumerate(ctx.features))


# ---------------------------------------------------------------- explanations
def _explain_init(ctx: Ctx):
    run = ctx.run
    st.markdown("#### Langkah 0: Inisialisasi centroid")
    st.markdown(INIT_EXPLAIN[run.init_method])
    rows = []
    for j, idx in enumerate(run.init_indices):
        row = {"Centroid": plots.cname(j), "Dari titik": ctx.ids[idx]}
        for f, name in enumerate(ctx.features):
            row[name] = ctx.X_orig[idx, f]
        rows.append(row)
    st.dataframe(pd.DataFrame(rows), hide_index=True, width="stretch")
    st.info("Klik **Berikutnya ▶** untuk menghitung jarak setiap titik ke centroid.")


def _explain_assign(ctx: Ctx, it, sel: int):
    d, k, Xm, sc = ctx.d, ctx.k, ctx.Xm, ctx.scaler
    st.markdown(f"#### Iterasi {it.number} · Tahap 1: Assignment (hitung jarak)")
    st.markdown("Setiap titik dimasukkan ke cluster dengan centroid **terdekat** (jarak Euclidean):")
    if d <= 4:
        terms = " + ".join(rf"(x_{{{f + 1}}} - c_{{j{f + 1}}})^2" for f in range(d))
        st.latex(rf"d(x, c_j) = \sqrt{{{terms}}}")
    else:
        st.latex(rf"d(x, c_j) = \sqrt{{\sum_{{f=1}}^{{{d}}} (x_f - c_{{jf}})^2}}")
    space = "z-score" if sc.active else "nilai asli"
    st.caption(f"{_feature_legend(ctx)}. Perhitungan memakai {space}.")

    pid = ctx.ids[sel]
    st.markdown(f"**Contoh perhitungan untuk titik `{pid}`** (klik titik lain di grafik untuk mengganti):")
    if sc.active:
        lines = [
            rf"z_{{{f + 1}}} &= \frac{{{ctx.X_orig[sel, f]:g} - {sc.mean[f]:.2f}}}{{{sc.std[f]:.2f}}} "
            rf"= {fmt(Xm[sel, f], 3)}"
            for f in range(d)
        ]
        st.latex(r"\begin{aligned}" + r"\\".join(lines) + r"\end{aligned}")

    C = it.centroids_before
    best = int(it.labels[sel])
    if d <= LATEX_MAX_D:
        lines = []
        for j in range(k):
            inside = " + ".join(rf"({fmt(Xm[sel, f], 3)} - {fmt(C[j, f], 3)})^2" for f in range(d))
            mark = r"\;\checkmark\ \text{terdekat}" if j == best else ""
            lines.append(
                rf"d(\text{{{pid}}}, C_{{{j + 1}}}) &= \sqrt{{{inside}}} = \mathbf{{{it.distances[sel, j]:.3f}}}{mark}"
            )
        st.latex(r"\begin{aligned}" + r"\\".join(lines) + r"\end{aligned}")
    else:
        sq = (Xm[sel][None, :] - C) ** 2
        tbl = pd.DataFrame(sq, columns=[f"(x{sub(f + 1)}−c{sub(f + 1)})²" for f in range(d)])
        tbl.insert(0, "Centroid", [plots.cname(j) for j in range(k)])
        tbl["Jumlah"] = sq.sum(axis=1)
        tbl["Jarak = √Jumlah"] = it.distances[sel]
        st.dataframe(
            tbl.style.highlight_min(subset=["Jarak = √Jumlah"], props="font-weight:bold; "
                                    "background-color: rgba(37,125,224,0.25)").format(precision=3),
            hide_index=True, width="stretch",
        )
    st.success(f"Titik `{pid}` masuk **{plots.cname(best)}**.")

    with st.expander(f"Tabel jarak semua {len(ctx.ids)} titik", expanded=False):
        dist_cols = [f"d→{plots.cname(j)}" for j in range(k)]
        table = pd.DataFrame(it.distances, columns=dist_cols)
        table.insert(0, "ID", ctx.ids)
        if d <= LATEX_MAX_D:
            for f in range(d):
                table.insert(1 + f, f"x{sub(f + 1)}", Xm[:, f])
        table["Cluster"] = [plots.cname(j) for j in it.labels]
        styled = table.style.highlight_min(
            axis=1, subset=dist_cols, props="font-weight:bold; background-color: rgba(37,125,224,0.25)"
        ).format(precision=3)
        st.dataframe(styled, hide_index=True, width="stretch", height=320)
        st.caption("Sel yang disorot = jarak terkecil = cluster tujuan titik tersebut.")

    counts = ", ".join(f"{plots.cname(j)}: {c}" for j, c in enumerate(it.counts))
    msg = f"Jumlah anggota → {counts}."
    if it.number > 1:
        msg += f" **{it.changed} titik pindah cluster** dibanding iterasi sebelumnya."
    st.markdown(msg)
    if it.empty_clusters:
        names = ", ".join(plots.cname(j) for j in it.empty_clusters)
        st.warning(f"Cluster kosong: {names}. Centroidnya tidak digeser.")


def _explain_update(ctx: Ctx, it_idx: int, sel: int):
    run, d, k, Xm = ctx.run, ctx.d, ctx.k, ctx.Xm
    it = run.iterations[it_idx]
    st.markdown(f"#### Iterasi {it.number} · Tahap 2: Update centroid")
    st.markdown("Centroid baru = **rata-rata** semua anggota cluster, dihitung per fitur:")
    st.latex(r"c_{jf} = \frac{1}{|C_j|} \sum_{x \in C_j} x_f")

    rows = []
    for j in range(k):
        mask = it.labels == j
        n = int(mask.sum())
        s = Xm[mask].sum(axis=0) if n else np.zeros(d)
        row = {"Cluster": plots.cname(j), "|Cⱼ|": n}
        for f in range(d):
            row[f"Σx{sub(f + 1)}"] = s[f]
        for f in range(d):
            row[f"c{sub(f + 1)} baru"] = it.centroids_after[j, f]
        row["Geser"] = it.shift[j]
        rows.append(row)
    st.dataframe(pd.DataFrame(rows).style.format(precision=3), hide_index=True, width="stretch")
    st.caption(f"{_feature_legend(ctx)}. c baru = Σx / |Cⱼ|.")

    j = int(it.labels[sel])
    mask = it.labels == j
    n = int(mask.sum())
    if n:
        s = Xm[mask].sum(axis=0)
        st.markdown(f"Contoh untuk **{plots.cname(j)}** (cluster titik `{ctx.ids[sel]}`):")
        lines = [
            rf"c_{{{j + 1},{f + 1}}} &= \frac{{{s[f]:.3f}}}{{{n}}} = {fmt(it.centroids_after[j, f], 3)}"
            for f in range(d)
        ]
        st.latex(r"\begin{aligned}" + r"\\".join(lines) + r"\end{aligned}")
    if ctx.scaler.active:
        C_orig = pd.DataFrame(ctx.scaler.inverse(it.centroids_after), columns=ctx.features)
        C_orig.insert(0, "Cluster", [plots.cname(c) for c in range(k)])
        st.markdown("Posisi centroid baru dalam **satuan asli**:")
        st.dataframe(C_orig.style.format(precision=1), hide_index=True, width="stretch")

    st.markdown("**Fungsi objektif (WCSS / inertia)**, makin kecil makin rapat clusternya:")
    st.latex(rf"J = \sum_{{j=1}}^{{K}} \sum_{{x \in C_j}} \lVert x - c_j \rVert^2 = {it.inertia:.3f}")
    hist = pd.DataFrame(
        {"Iterasi": [r.number for r in run.iterations[: it_idx + 1]],
         "WCSS": [r.inertia for r in run.iterations[: it_idx + 1]]}
    )
    if len(hist) > 1:
        fig = px.line(hist, x="Iterasi", y="WCSS", markers=True, height=220)
        fig.update_traces(line=dict(color=plots.PALETTE[0], width=2), marker=dict(size=8))
        fig.update_layout(margin=dict(l=10, r=10, t=10, b=10))
        fig.update_xaxes(dtick=1)
        st.plotly_chart(fig, width="stretch", key="st_wcss")

    if it.shift.max() <= 1e-9:
        st.success(
            f"Semua centroid **tidak bergeser** → algoritma **konvergen** di iterasi {it.number}. "
            "Tidak ada titik yang berpindah cluster lagi."
        )
    elif it_idx == len(run.iterations) - 1:
        st.warning("Batas maksimal iterasi tercapai sebelum konvergen.")
    else:
        st.info(f"Centroid bergeser maksimal {it.shift.max():.3f}. Ulangi tahap assignment di iterasi berikutnya.")


# ---------------------------------------------------------------- main render
def _sync_clicked_point(ctx: Ctx):
    """Titik yang diklik di grafik → jadi titik contoh perhitungan."""
    plot_state = st.session_state.get("st_plot")
    try:
        pts = plot_state["selection"]["points"] if plot_state else []
    except (KeyError, TypeError):
        pts = []
    clicked = None
    for p in pts:
        cd = p.get("customdata")
        if cd:
            clicked = cd[0] if isinstance(cd, (list, tuple)) else cd
            break
    if clicked is not None and clicked != st.session_state.get("st_last_sel") and clicked in set(ctx.ids):
        st.session_state.st_point = clicked
    st.session_state.st_last_sel = clicked


def render(ctx: Ctx):
    st.markdown(
        "Ikuti K-Means **satu langkah demi satu langkah**. Setiap iterasi terdiri dari dua tahap: "
        "**Assignment** (hitung jarak, tentukan cluster) lalu **Update** (geser centroid ke rata-rata "
        "anggotanya). Klik titik di grafik untuk melihat perhitungannya."
    )
    if not ctx.guard():
        return

    fx, fy = view_axes(ctx, 2, "Sumbu tampilan", ctx.spec.default_2d)
    if ctx.d > 2:
        st.caption(
            f"Perhitungan memakai **{ctx.d} fitur** ({', '.join(ctx.features)}). Grafik hanya menampilkan "
            "2 di antaranya, jadi titik bisa terlihat lebih dekat ke centroid lain. Lihat tab 🧊 3D atau "
            "🧬 PCA untuk sudut pandang lain."
        )

    _sync_clicked_point(ctx)
    st.divider()
    phase, it_idx, kind = nav(ctx, "st")

    col_plot, col_calc = st.columns([1.15, 1])
    with col_calc:
        sel_id = st.selectbox("Titik contoh perhitungan", list(ctx.ids), key="st_point")
    sel = int(np.where(ctx.ids == sel_id)[0][0])

    ia, ib = ctx.features.index(fx), ctx.features.index(fy)
    xy = ctx.X_orig[:, [ia, ib]]
    inv = lambda C: None if C is None else ctx.scaler.inverse(C)[:, [ia, ib]]  # noqa: E731
    labels, C, C_old = phase_state(ctx, it_idx, kind)
    titles = {
        "init": "Centroid awal dipilih",
        "assign": f"Iterasi {it_idx + 1 if it_idx is not None else ''}: tiap titik ikut centroid terdekat",
        "update": f"Iterasi {it_idx + 1 if it_idx is not None else ''}: centroid pindah ke rata-rata anggota",
    }
    fig = plots.scatter_state_2d(
        xy, ctx.ids, labels, ctx.k, inv(C),
        ghost_centroids=inv(C_old),
        highlight=sel,
        lines_from_highlight=kind == "assign",
        title=titles[kind],
        x_label=ctx.label(fx), y_label=ctx.label(fy),
        x_range=plots.padded_range(xy[:, 0]), y_range=plots.padded_range(xy[:, 1]),
    )

    with col_plot:
        st.plotly_chart(fig, width="stretch", key="st_plot", on_select="rerun", selection_mode="points")
        if ctx.scaler.active:
            st.caption(
                "Grafik memakai satuan asli agar mudah dibaca. Perhitungan jarak memakai z-score "
                "(lihat tab **Data** untuk alasannya)."
            )

    with col_calc:
        if kind == "init":
            _explain_init(ctx)
        elif kind == "assign":
            _explain_assign(ctx, ctx.run.iterations[it_idx], sel)
        else:
            _explain_update(ctx, it_idx, sel)

    with st.expander("🎬 Putar animasi semua iterasi (otomatis)"):
        st.caption("Animasi berjalan di browser. Pakai tombol Putar atau geser slider iterasi.")
        orig_run = SimpleNamespace(
            iterations=[
                SimpleNamespace(number=it.number, labels=it.labels, inertia=it.inertia,
                                centroids_after=inv(it.centroids_after))
                for it in ctx.run.iterations
            ]
        )
        st.plotly_chart(
            plots.animation_2d(xy, orig_run, ctx.k, ctx.label(fx), ctx.label(fy),
                               plots.padded_range(xy[:, 0]), plots.padded_range(xy[:, 1])),
            width="stretch", key="st_anim",
        )
