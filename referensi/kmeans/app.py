"""K-Means Interactive Lab.

Semua tab membaca SATU konfigurasi dari sidebar (sumber data, fitur, K, inisialisasi,
seed, standardisasi) dan SATU hasil K-Means yang sama.
"""

from io import BytesIO

import pandas as pd
import streamlit as st

from lab import tab_3d, tab_data, tab_eval, tab_multi, tab_steps
from lab.common import INIT_OPTIONS, MAX_K, Ctx, fit_model
from lab.datasets import DATASETS, canvas_spec, generate, spec_from_upload

st.set_page_config(page_title="K-Means Interactive Lab", page_icon="🧪", layout="wide")

SOURCES = {spec.title: key for key, spec in DATASETS.items()}
SOURCES["Gambar titik sendiri"] = "canvas"
SOURCES["Upload CSV sendiri"] = "upload"


@st.cache_data(show_spinner=False)
def load_synthetic(key: str, n: int, seed: int):
    return generate(DATASETS[key], n, seed)


@st.cache_data(show_spinner=False)
def load_upload(raw: bytes) -> pd.DataFrame:
    return pd.read_csv(BytesIO(raw))


# ------------------------------------------------------------------ sidebar: data
with st.sidebar:
    st.header("1. Data")
    src = SOURCES[st.selectbox("Sumber data", list(SOURCES), key="src")]
    seed = int(st.number_input("Random seed", 0, 9999, 42, help="Mengatur data acak & centroid awal."))

    if src in DATASETS:
        n = st.slider(f"Jumlah {DATASETS[src].entity}", 50, 500, 200, step=10)
    elif src == "canvas":
        theme_key = {s.title: k for k, s in DATASETS.items()}[
            st.selectbox("Tema sumbu", [s.title for s in DATASETS.values()], key="cv_theme")
        ]
        theme = DATASETS[theme_key]
        names = [f.name for f in theme.features]
        cv_x = st.selectbox("Arti sumbu horizontal", names, index=names.index(theme.default_2d[0]),
                            key=f"cv_x_{theme_key}")
        y_opts = [c for c in names if c != cv_x]
        cv_y = st.selectbox("Arti sumbu vertikal", y_opts,
                            index=y_opts.index(theme.default_2d[1]) if theme.default_2d[1] in y_opts else 0,
                            key=f"cv_y_{theme_key}_{cv_x}")
        st.caption("Gambar titiknya di tab **📖 Data**.")
    else:
        file = st.file_uploader("File CSV", type="csv")
        st.caption("Kolom numerik dipakai sebagai fitur. Kolom teks diabaikan.")

# ------------------------------------------------------------------ siapkan data
truth = None
df = None
if src in DATASETS:
    spec = DATASETS[src]
    df, truth = load_synthetic(src, n, seed)
elif src == "canvas":
    spec = canvas_spec(theme, cv_x, cv_y)
else:
    if file is None:
        st.title("🧪 K-Means Clustering Interactive Lab")
        st.info("👈 Upload file CSV di sidebar untuk mulai.")
        st.stop()
    raw = load_upload(file.getvalue())
    spec = spec_from_upload(raw, file.name)
    if len(spec.features) < 2:
        st.error("CSV butuh minimal 2 kolom numerik.")
        st.stop()
    df = raw[[f.name for f in spec.features]].dropna().reset_index(drop=True)
    df.insert(0, "ID", [f"R{i + 1:03d}" for i in range(len(df))])

# ------------------------------------------------------------------ sidebar: model
names = [f.name for f in spec.features]
with st.sidebar:
    st.header("2. Model K-Means")
    if src == "canvas":
        features = names
        st.markdown(f"Fitur: **{names[0]}**, **{names[1]}** (dari kanvas)")
    else:
        default_feats = [f for f in spec.default_3d if f in names] or names[:3]
        features = st.multiselect(
            "Fitur untuk clustering", names, default=default_feats,
            key=f"feats_{src}_{spec.title}",
            help="2 fitur = cukup untuk tab 2D. 3 fitur = tab 3D aktif. Lebih dari 3 = pakai tab PCA.",
        )
        features = [f for f in names if f in features]  # urutan konsisten

    default_k = len(spec.segments) if spec.segments else 3
    k = int(st.number_input("Jumlah cluster (K)", 2, MAX_K, min(default_k, MAX_K), key=f"k_{src}"))
    init = INIT_OPTIONS[st.selectbox("Metode inisialisasi", list(INIT_OPTIONS), key="init")]
    if "seed_offset" not in st.session_state:
        st.session_state.seed_offset = 0
    if st.button("🎲 Acak ulang centroid awal", width="stretch"):
        st.session_state.seed_offset += 1
    scale = st.toggle(
        "Standardisasi (z-score)", value=True,
        help="Samakan skala semua fitur sebelum menghitung jarak. Sangat disarankan.",
    )

    st.divider()
    st.markdown(
        "**Alur belajar yang disarankan**\n"
        "1. **Data**: kenali kolomnya\n"
        "2. **Step-by-Step**: pahami algoritmanya\n"
        "3. **3D**: lihat langkah yang sama dalam 3 dimensi\n"
        "4. **Cari K Optimal**: cek apakah K sudah tepat\n"
        "5. **PCA + Profiling**: tambah fitur, artikan tiap cluster"
    )

# ------------------------------------------------------------------ main
st.title("🧪 K-Means Clustering Interactive Lab")
caption = st.empty()
tabs = st.tabs(["📖 Data", "🧮 Step-by-Step", "🧊 3D", "📈 Cari K Optimal", "🧬 PCA + Profiling"])

if src == "canvas":
    with tabs[0]:
        df = tab_data.render_canvas(spec)
        st.divider()

ctx = fit_model(
    Ctx(spec=spec, df=df, truth=truth, features=features, k=k, init=init,
        init_seed=seed + st.session_state.seed_offset, scale=scale)
)
status = f"{len(df)} {spec.entity} · {ctx.d} fitur · K = {k}"
if ctx.run is not None:
    status += f" · konvergen dalam {len(ctx.run.iterations)} iterasi" if ctx.run.converged else ""
caption.caption(f"**{spec.title}** · {status}")

with tabs[0]:
    tab_data.render(ctx)
with tabs[1]:
    tab_steps.render(ctx)
with tabs[2]:
    tab_3d.render(ctx)
with tabs[3]:
    tab_eval.render(ctx)
with tabs[4]:
    tab_multi.render(ctx)
