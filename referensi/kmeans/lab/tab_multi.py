"""Tab multi-fitur: K-Means pada banyak kolom, visualisasi PCA, dan profiling."""

from __future__ import annotations

import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score, silhouette_score

from . import plots
from .common import Ctx


@st.cache_data(show_spinner="Menghitung PCA...")
def fit_pca(Xm: np.ndarray, labels: np.ndarray, centers: np.ndarray) -> dict:
    pca = PCA().fit(Xm)
    return dict(
        silhouette=float(silhouette_score(Xm, labels)) if len(set(labels)) > 1 else float("nan"),
        components=pca.components_,
        evr=pca.explained_variance_ratio_,
        pcs=pca.transform(Xm),
        center_pcs=pca.transform(centers),
    )


def _describe(zrow: pd.Series) -> str:
    parts = []
    for feat, z in zrow.reindex(zrow.abs().sort_values(ascending=False).index).items():
        if abs(z) < 0.5:
            continue
        level = ("sangat " if abs(z) >= 1 else "") + ("tinggi" if z > 0 else "rendah")
        parts.append(f"{feat} {level}")
        if len(parts) == 3:
            break
    return ", ".join(parts) if parts else "mendekati rata-rata di semua fitur"


def render(ctx: Ctx):
    st.markdown(
        "Data nyata biasanya punya **banyak kolom**. K-Means tetap bisa dipakai (rumus jarak "
        "dijumlahkan untuk semua fitur), tapi hasilnya tidak bisa digambar langsung. Solusinya: "
        "**PCA** untuk visualisasi, dan **profiling** untuk memahami arti tiap cluster."
    )

    if not ctx.guard():
        return
    feats, k, df = ctx.features, ctx.k, ctx.df
    st.caption(
        f"Hasil di bawah adalah hasil akhir (konvergen) dari proses K-Means yang sama dengan tab "
        f"Step-by-Step: **{ctx.d} fitur**, **K = {k}**. Tambah fitur di sidebar untuk kasus yang "
        "lebih realistis."
    )
    dim_opts = ["2D (PC1 vs PC2)"] + (["3D (PC1, PC2, PC3)"] if ctx.d >= 3 else [])
    dim = st.radio("Visualisasi PCA", dim_opts, horizontal=True, key="mf_dim")

    if not ctx.scale:
        st.warning(
            "Standardisasi sedang **nonaktif**. Fitur dengan angka besar akan mendominasi jarak "
            "dan PCA. Aktifkan lagi di sidebar untuk hasil yang lebih adil."
        )

    res = fit_pca(ctx.Xm, ctx.run.labels, ctx.run.centroids)
    res["inertia"] = ctx.run.inertia
    labels = ctx.run.labels
    cl_names = np.array([plots.cname(j) for j in labels])
    order = [plots.cname(j) for j in range(int(k))]
    cmap = plots.color_map(int(k))

    m1, m2, m3, m4 = st.columns(4)
    m1.metric(f"Jumlah {ctx.spec.entity}", len(df))
    m2.metric("Fitur dipakai", len(feats))
    m3.metric("WCSS (inertia)", f"{res['inertia']:,.1f}")
    m4.metric("Silhouette score", f"{res['silhouette']:.3f}", help="-1 sampai 1. Makin tinggi makin baik.")

    # ------------------------------------------------------------- 1. PCA
    st.subheader("1. Visualisasi dengan PCA")
    with st.expander("Apa itu PCA dan kenapa dipakai?"):
        st.markdown(
            f"**Principal Component Analysis** memadatkan {len(feats)} fitur menjadi beberapa "
            "**komponen utama** (PC) baru. Tiap PC adalah kombinasi linear dari fitur asli, dipilih "
            "agar menangkap variasi data sebanyak mungkin. PC1 menangkap variasi terbesar, PC2 "
            "terbesar berikutnya, dan seterusnya.\n\n"
            "Penting: **clustering tetap dilakukan pada semua fitur asli**. PCA hanya dipakai untuk "
            "*menggambar* hasilnya. Jadi cluster yang tampak sedikit tumpang tindih di grafik PCA "
            "belum tentu tumpang tindih di ruang aslinya."
        )

    evr = res["evr"]
    pc_lab = [f"PC{i + 1} ({evr[i] * 100:.1f}%)" for i in range(len(evr))]
    hover_extra = {ctx.label(f): df[f].to_numpy() for f in feats}
    col_plot, col_side = st.columns([1.6, 1])
    with col_plot:
        if dim.startswith("2D"):
            fig = plots.scatter_state_2d(
                res["pcs"][:, :2], df["ID"].to_numpy(), labels, int(k), res["center_pcs"][:, :2],
                title=f"Cluster di ruang PCA (PC1+PC2 = {evr[:2].sum() * 100:.1f}% variasi)",
                x_label=pc_lab[0], y_label=pc_lab[1], extra_hover=hover_extra, height=560,
            )
        else:
            fig = plots.scatter_state_3d(
                res["pcs"][:, :3], df["ID"].to_numpy(), labels, int(k), res["center_pcs"][:, :3],
                axis_labels=tuple(pc_lab[:3]),
                title=f"Cluster di ruang PCA (PC1-PC3 = {evr[:3].sum() * 100:.1f}% variasi)",
                extra_hover=hover_extra, height=560,
            )
        st.plotly_chart(fig, width="stretch", key="mf_pca")

    with col_side:
        var_df = pd.DataFrame({"Komponen": [f"PC{i + 1}" for i in range(len(evr))],
                               "Variasi (%)": evr * 100, "Kumulatif (%)": np.cumsum(evr) * 100})
        fig_v = go.Figure()
        fig_v.add_bar(x=var_df["Komponen"], y=var_df["Variasi (%)"], name="Per komponen",
                      marker_color=plots.PALETTE[0])
        fig_v.add_scatter(x=var_df["Komponen"], y=var_df["Kumulatif (%)"], name="Kumulatif",
                          mode="lines+markers", line=dict(color=plots.PALETTE[1], width=2),
                          marker=dict(size=8))
        fig_v.update_layout(title=dict(text="Variasi yang dijelaskan tiap PC", x=0), height=260,
                            margin=dict(l=10, r=10, t=40, b=10), yaxis_title="%",
                            legend=dict(orientation="h", y=-0.25))
        st.plotly_chart(fig_v, width="stretch", key="mf_var")

        n_show = min(3, len(feats))
        load = pd.DataFrame(res["components"][:n_show].T, index=feats,
                            columns=[f"PC{i + 1}" for i in range(n_show)])
        fig_l = px.imshow(load, text_auto=".2f", aspect="auto", color_continuous_scale=plots.DIVERGING,
                          zmin=-1, zmax=1)
        fig_l.update_layout(title=dict(text="Loading: kontribusi fitur ke tiap PC", x=0), height=300,
                            margin=dict(l=10, r=10, t=40, b=10), coloraxis_showscale=False)
        st.plotly_chart(fig_l, width="stretch", key="mf_load")
        top1 = load["PC1"].abs().sort_values(ascending=False).index[:2]
        st.caption(
            f"PC1 paling dipengaruhi **{top1[0]}** dan **{top1[1]}**. Nilai mendekati ±1 = "
            "pengaruh besar; tanda +/- menunjukkan arah."
        )

    # ------------------------------------------------------------- 2. Profiling
    st.subheader("2. Profiling cluster")
    st.markdown(
        "Profiling menjawab pertanyaan: *apa yang membedakan tiap cluster?* Bandingkan rata-rata "
        "tiap fitur di dalam cluster dengan rata-rata keseluruhan."
    )

    df_lab = df.copy()
    df_lab["Cluster"] = cl_names
    means = df_lab.groupby("Cluster")[feats].mean().reindex(order)
    overall_mean, overall_std = df[feats].mean(), df[feats].std(ddof=0).replace(0, 1)
    z = (means - overall_mean) / overall_std
    sizes = df_lab["Cluster"].value_counts().reindex(order, fill_value=0)

    # persona otomatis
    cols = st.columns(min(int(k), 4))
    for j, cl in enumerate(order):
        with cols[j % len(cols)]:
            with st.container(border=True):
                st.markdown(
                    f"<span style='color:{cmap[cl]};font-size:1.3em'>●</span> **{cl}** · "
                    f"{sizes[cl]} {ctx.spec.entity} ({sizes[cl] / len(df) * 100:.0f}%)",
                    unsafe_allow_html=True,
                )
                st.caption(_describe(z.loc[cl]).capitalize() + ".")

    st.markdown("**Rata-rata tiap fitur per cluster (satuan asli)**")
    table = means.copy()
    table.columns = [ctx.label(c) for c in feats]
    table.insert(0, "Anggota", sizes)
    overall_row = pd.DataFrame([[len(df)] + list(overall_mean.values)], columns=table.columns,
                               index=["Semua data"])
    st.dataframe(pd.concat([table, overall_row]).style.format(precision=1), width="stretch")

    c_heat, c_radar = st.columns(2)
    with c_heat:
        lim = max(1.0, float(np.abs(z.values).max()))
        fig_h = px.imshow(
            z, text_auto=".2f", aspect="auto", color_continuous_scale=plots.DIVERGING, zmin=-lim, zmax=lim,
            labels=dict(x="Fitur", y="Cluster", color="z-score"),
        )
        fig_h.update_layout(title=dict(text="Heatmap profil (z-score rata-rata cluster)", x=0),
                            height=380, margin=dict(l=10, r=10, t=40, b=10))
        st.plotly_chart(fig_h, width="stretch", key="mf_heat")
        st.caption("Merah = di atas rata-rata keseluruhan, biru = di bawah, abu-abu = mendekati rata-rata.")

    with c_radar:
        lo, hi = df[feats].min(), df[feats].max()
        norm = (means - lo) / (hi - lo).replace(0, 1)
        show = st.multiselect("Cluster di radar", order, default=order[: min(4, len(order))], key="mf_radar")
        fig_r = go.Figure()
        for cl in show:
            r = norm.loc[cl].tolist()
            fig_r.add_trace(go.Scatterpolar(
                r=r + r[:1], theta=feats + feats[:1], name=cl, fill="toself", opacity=0.55,
                line=dict(color=cmap[cl], width=2),
                hovertemplate="%{theta}: %{r:.2f}<extra>" + cl + "</extra>",
            ))
        fig_r.update_layout(polar=dict(radialaxis=dict(range=[0, 1], showticklabels=False)),
                            title=dict(text="Radar profil (0 = minimum data, 1 = maksimum)", x=0),
                            height=380, margin=dict(l=40, r=40, t=50, b=20),
                            legend=dict(orientation="h", y=-0.1))
        st.plotly_chart(fig_r, width="stretch", key="mf_radar_plot")

    feat_box = st.selectbox("Lihat sebaran satu fitur per cluster", feats, key="mf_box")
    fig_b = px.box(df_lab, x="Cluster", y=feat_box, color="Cluster", points="outliers",
                   category_orders={"Cluster": order}, color_discrete_map=cmap,
                   labels={feat_box: ctx.label(feat_box)})
    fig_b.update_layout(height=360, showlegend=False, margin=dict(l=10, r=10, t=10, b=10))
    st.plotly_chart(fig_b, width="stretch", key="mf_boxplot")

    # ------------------------------------------------------------- 3. Validasi
    if ctx.truth is not None:
        st.subheader("3. Bandingkan dengan segmen asli")
        st.markdown(
            "Karena data ini **sintetis**, kita tahu segmen aslinya. Di dunia nyata label ini "
            "biasanya *tidak ada*, jadi bagian ini hanya untuk mengecek apakah K-Means berhasil "
            "menemukan pola yang memang ada."
        )
        ari = adjusted_rand_score(ctx.truth, labels)
        ct = pd.crosstab(pd.Categorical(cl_names, categories=order), ctx.truth.to_numpy(),
                         rownames=["Cluster"], colnames=["Segmen asli"])
        c_a, c_b = st.columns([1, 2.5])
        c_a.metric("Adjusted Rand Index", f"{ari:.3f}", help="1 = sama persis dengan segmen asli, 0 = acak.")
        fig_ct = px.imshow(ct, text_auto=True, aspect="auto",
                           color_continuous_scale=["#f4f8fd", "#84b9f3", "#1757ac"])
        fig_ct.update_layout(height=300, margin=dict(l=10, r=10, t=10, b=10), coloraxis_showscale=False)
        c_b.plotly_chart(fig_ct, width="stretch", key="mf_ct")

    out = df_lab.copy()
    st.download_button(
        "⬇ Unduh data + label cluster (CSV)",
        out.to_csv(index=False).encode("utf-8"),
        file_name=f"hasil_cluster_{ctx.spec.key}_k{k}.csv",
        mime="text/csv",
    )
