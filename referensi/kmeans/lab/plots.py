"""Helper visualisasi Plotly dengan warna & simbol cluster yang konsisten.

Warna cluster selalu mengikuti nomor cluster (C1 = biru, C2 = oranye, ...),
dan setiap cluster juga punya simbol marker berbeda supaya tetap terbaca
oleh pembaca buta warna.
"""

from __future__ import annotations

import numpy as np
import plotly.graph_objects as go

PALETTE = [
    "#257de0",  # biru
    "#f47230",  # oranye
    "#00b894",  # aqua
    "#f2a600",  # kuning
    "#ee7fac",  # magenta
    "#008a17",  # hijau
    "#6a4ce2",  # ungu
    "#ec4647",  # merah
]
SYMBOLS_2D = ["circle", "square", "diamond", "triangle-up", "cross", "star", "hexagon", "triangle-down"]
SYMBOLS_3D = ["circle", "square", "diamond", "cross", "x", "circle-open", "square-open", "diamond-open"]
UNASSIGNED = "#a0a0a0"
INK = "#191919"

# Diverging biru <-> merah dengan titik tengah abu-abu netral
DIVERGING = [
    [0.0, "#1757ac"],
    [0.25, "#84b9f3"],
    [0.5, "#efefef"],
    [0.75, "#f59a9a"],
    [1.0, "#c42b2c"],
]

MAX_K = len(PALETTE)


def cname(j: int) -> str:
    return f"C{j + 1}"


def color(j: int) -> str:
    return PALETTE[j % len(PALETTE)]


def color_map(k: int) -> dict:
    return {cname(j): color(j) for j in range(k)}


def padded_range(values: np.ndarray, pad: float = 0.06) -> list:
    lo, hi = float(np.min(values)), float(np.max(values))
    span = hi - lo if hi > lo else 1.0
    return [lo - span * pad, hi + span * pad]


def _hover(ids, extra_cols: dict | None = None):
    """customdata + hovertemplate untuk menampilkan ID dan nilai asli."""
    cols = [np.asarray(ids)]
    lines = ["<b>%{customdata[0]}</b>"]
    if extra_cols:
        for i, (name, vals) in enumerate(extra_cols.items(), start=1):
            cols.append(np.asarray(vals))
            lines.append(f"{name}: %{{customdata[{i}]}}")
    return np.stack(cols, axis=1), "<br>".join(lines) + "<extra></extra>"


def base_layout(fig: go.Figure, title: str, x_label: str, y_label: str, height: int = 520):
    fig.update_layout(
        title=dict(text=title, x=0, xanchor="left"),
        height=height,
        margin=dict(l=10, r=10, t=50, b=10),
        legend=dict(orientation="h", yanchor="bottom", y=1.0, xanchor="right", x=1),
        hovermode="closest",
    )
    fig.update_xaxes(title=x_label)
    fig.update_yaxes(title=y_label)
    return fig


def scatter_state_2d(
    xy: np.ndarray,
    ids,
    labels: np.ndarray | None,
    k: int,
    centroids: np.ndarray | None,
    *,
    ghost_centroids: np.ndarray | None = None,
    highlight: int | None = None,
    lines_from_highlight: bool = False,
    title: str = "",
    x_label: str = "",
    y_label: str = "",
    x_range=None,
    y_range=None,
    extra_hover: dict | None = None,
    height: int = 520,
) -> go.Figure:
    """Scatter 2D satu "keadaan" algoritma K-Means."""
    fig = go.Figure()
    hover_cols = {x_label: np.round(xy[:, 0], 3), y_label: np.round(xy[:, 1], 3)}
    if extra_hover:
        hover_cols.update(extra_hover)
    customdata, hovertemplate = _hover(ids, hover_cols)

    if labels is None:
        fig.add_trace(
            go.Scatter(
                x=xy[:, 0],
                y=xy[:, 1],
                mode="markers",
                name="Belum ada cluster",
                marker=dict(color=UNASSIGNED, size=8, line=dict(color="white", width=1)),
                customdata=customdata,
                hovertemplate=hovertemplate,
            )
        )
    else:
        for j in range(k):
            mask = labels == j
            fig.add_trace(
                go.Scatter(
                    x=xy[mask, 0],
                    y=xy[mask, 1],
                    mode="markers",
                    name=cname(j),
                    marker=dict(
                        color=color(j),
                        symbol=SYMBOLS_2D[j % len(SYMBOLS_2D)],
                        size=8,
                        opacity=0.85,
                        line=dict(color="white", width=1),
                    ),
                    customdata=customdata[mask],
                    hovertemplate=hovertemplate,
                )
            )

    # garis dari titik terpilih ke setiap centroid (ilustrasi perhitungan jarak)
    if highlight is not None and lines_from_highlight and centroids is not None:
        px_, py_ = xy[highlight]
        for j in range(k):
            fig.add_trace(
                go.Scatter(
                    x=[px_, centroids[j, 0]],
                    y=[py_, centroids[j, 1]],
                    mode="lines",
                    line=dict(color=color(j), width=2, dash="dot"),
                    hoverinfo="skip",
                    showlegend=False,
                )
            )

    if ghost_centroids is not None:
        fig.add_trace(
            go.Scatter(
                x=ghost_centroids[:, 0],
                y=ghost_centroids[:, 1],
                mode="markers",
                name="Centroid lama",
                marker=dict(
                    symbol="x-thin-open",
                    size=14,
                    color="#888888",
                    line=dict(color="#888888", width=2),
                ),
                hovertemplate="Centroid lama<extra></extra>",
            )
        )
        if centroids is not None:
            for j in range(k):
                x0, y0 = ghost_centroids[j]
                x1, y1 = centroids[j]
                if np.hypot(x1 - x0, y1 - y0) > 0:
                    fig.add_annotation(
                        x=x1, y=y1, ax=x0, ay=y0,
                        xref="x", yref="y", axref="x", ayref="y",
                        showarrow=True, arrowhead=3, arrowsize=1.2,
                        arrowwidth=2, arrowcolor=color(j), text="",
                    )

    if centroids is not None:
        fig.add_trace(
            go.Scatter(
                x=centroids[:, 0],
                y=centroids[:, 1],
                mode="markers+text",
                name="Centroid",
                text=[cname(j) for j in range(k)],
                textposition="top center",
                textfont=dict(size=13, color=INK),
                marker=dict(
                    symbol="x",
                    size=18,
                    color=[color(j) for j in range(k)],
                    line=dict(color=INK, width=2),
                ),
                hovertemplate="%{text}<br>(%{x:.2f}, %{y:.2f})<extra></extra>",
            )
        )

    if highlight is not None:
        fig.add_trace(
            go.Scatter(
                x=[xy[highlight, 0]],
                y=[xy[highlight, 1]],
                mode="markers",
                name=f"Titik {ids[highlight]}",
                marker=dict(size=20, color="rgba(0,0,0,0)", line=dict(color=INK, width=3)),
                hoverinfo="skip",
            )
        )

    base_layout(fig, title, x_label, y_label, height=height)
    if x_range is not None:
        fig.update_xaxes(range=x_range)
    if y_range is not None:
        fig.update_yaxes(range=y_range)
    return fig


def scatter_state_3d(
    xyz: np.ndarray,
    ids,
    labels: np.ndarray | None,
    k: int,
    centroids: np.ndarray | None,
    *,
    centroid_paths: list | None = None,
    ghost_centroids: np.ndarray | None = None,
    highlight: int | None = None,
    lines_from_highlight: bool = False,
    axis_labels=("x", "y", "z"),
    title: str = "",
    height: int = 620,
    extra_hover: dict | None = None,
) -> go.Figure:
    fig = go.Figure()
    hover_cols = {axis_labels[i]: xyz[:, i] for i in range(3)}
    if extra_hover:
        hover_cols.update(extra_hover)
    customdata, hovertemplate = _hover(ids, hover_cols)

    if labels is None:
        fig.add_trace(
            go.Scatter3d(
                x=xyz[:, 0], y=xyz[:, 1], z=xyz[:, 2], mode="markers",
                name="Belum ada cluster",
                marker=dict(size=4, color=UNASSIGNED),
                customdata=customdata, hovertemplate=hovertemplate,
            )
        )
    else:
        for j in range(k):
            mask = labels == j
            fig.add_trace(
                go.Scatter3d(
                    x=xyz[mask, 0], y=xyz[mask, 1], z=xyz[mask, 2], mode="markers",
                    name=cname(j),
                    marker=dict(size=4, color=color(j), symbol=SYMBOLS_3D[j % len(SYMBOLS_3D)], opacity=0.8),
                    customdata=customdata[mask], hovertemplate=hovertemplate,
                )
            )

    if centroid_paths:
        for j in range(k):
            path = np.array([c[j] for c in centroid_paths])
            fig.add_trace(
                go.Scatter3d(
                    x=path[:, 0], y=path[:, 1], z=path[:, 2],
                    mode="lines+markers",
                    line=dict(color=color(j), width=5),
                    marker=dict(size=3, color=color(j)),
                    name=f"Jejak {cname(j)}",
                    showlegend=False,
                    hoverinfo="skip",
                )
            )

    if highlight is not None and lines_from_highlight and centroids is not None:
        p = xyz[highlight]
        for j in range(k):
            fig.add_trace(
                go.Scatter3d(
                    x=[p[0], centroids[j, 0]], y=[p[1], centroids[j, 1]], z=[p[2], centroids[j, 2]],
                    mode="lines", line=dict(color=color(j), width=4, dash="dash"),
                    showlegend=False, hoverinfo="skip",
                )
            )

    if ghost_centroids is not None:
        fig.add_trace(
            go.Scatter3d(
                x=ghost_centroids[:, 0], y=ghost_centroids[:, 1], z=ghost_centroids[:, 2],
                mode="markers", name="Centroid lama",
                marker=dict(size=6, symbol="diamond-open", color="#888888"),
                hovertemplate="Centroid lama<extra></extra>",
            )
        )

    if highlight is not None:
        p = xyz[highlight]
        fig.add_trace(
            go.Scatter3d(
                x=[p[0]], y=[p[1]], z=[p[2]], mode="markers", name=f"Titik {ids[highlight]}",
                marker=dict(size=10, symbol="circle-open", color=INK, line=dict(width=4)),
                hoverinfo="skip",
            )
        )

    if centroids is not None:
        fig.add_trace(
            go.Scatter3d(
                x=centroids[:, 0], y=centroids[:, 1], z=centroids[:, 2],
                mode="markers+text",
                name="Centroid",
                text=[cname(j) for j in range(k)],
                textposition="top center",
                marker=dict(size=9, symbol="diamond", color=[color(j) for j in range(k)],
                            line=dict(color=INK, width=2)),
                hovertemplate="%{text}<extra></extra>",
            )
        )

    fig.update_layout(
        title=dict(text=title, x=0, xanchor="left"),
        height=height,
        margin=dict(l=0, r=0, t=50, b=0),
        legend=dict(orientation="h", yanchor="bottom", y=1.0, xanchor="right", x=1),
        uirevision="keep-camera",  # sudut kamera tidak reset saat pindah langkah
        scene=dict(
            xaxis_title=axis_labels[0],
            yaxis_title=axis_labels[1],
            zaxis_title=axis_labels[2],
        ),
    )
    return fig


def animation_2d(
    xy: np.ndarray,
    run,
    k: int,
    x_label: str,
    y_label: str,
    x_range,
    y_range,
    frame_ms: int = 900,
) -> go.Figure:
    """Animasi seluruh iterasi yang diputar langsung di browser (tanpa rerun)."""

    def traces_for(labels, centroids):
        out = []
        for j in range(k):
            mask = labels == j
            out.append(
                go.Scatter(
                    x=xy[mask, 0], y=xy[mask, 1], mode="markers", name=cname(j),
                    marker=dict(color=color(j), symbol=SYMBOLS_2D[j % len(SYMBOLS_2D)], size=8,
                                opacity=0.85, line=dict(color="white", width=1)),
                )
            )
        out.append(
            go.Scatter(
                x=centroids[:, 0], y=centroids[:, 1], mode="markers", name="Centroid",
                marker=dict(symbol="x", size=18, color=[color(j) for j in range(k)],
                            line=dict(color=INK, width=2)),
            )
        )
        return out

    frames = []
    for it in run.iterations:
        frames.append(
            go.Frame(
                data=traces_for(it.labels, it.centroids_after),
                name=str(it.number),
                layout=go.Layout(title_text=f"Iterasi {it.number} | WCSS = {it.inertia:,.2f}"),
            )
        )

    first = run.iterations[0]
    fig = go.Figure(data=traces_for(first.labels, first.centroids_after), frames=frames)
    base_layout(fig, f"Iterasi 1 | WCSS = {first.inertia:,.2f}", x_label, y_label)
    fig.update_xaxes(range=x_range)
    fig.update_yaxes(range=y_range)
    fig.update_layout(
        updatemenus=[
            dict(
                type="buttons",
                direction="left",
                x=0, y=-0.12, xanchor="left", yanchor="top",
                buttons=[
                    dict(label="▶ Putar", method="animate",
                         args=[None, dict(frame=dict(duration=frame_ms, redraw=True),
                                          transition=dict(duration=400), fromcurrent=True)]),
                    dict(label="⏸ Jeda", method="animate",
                         args=[[None], dict(frame=dict(duration=0, redraw=False), mode="immediate")]),
                ],
            )
        ],
        sliders=[
            dict(
                active=0,
                x=0.18, y=-0.12, len=0.8, xanchor="left", yanchor="top",
                currentvalue=dict(prefix="Iterasi: "),
                steps=[
                    dict(method="animate", label=f.name,
                         args=[[f.name], dict(mode="immediate", frame=dict(duration=0, redraw=True))])
                    for f in frames
                ],
            )
        ],
        margin=dict(l=10, r=10, t=50, b=90),
        height=580,
    )
    return fig
