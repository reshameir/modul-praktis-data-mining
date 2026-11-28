"""Dataset sintetis bertema + kamus data (penjelasan tiap kolom).

Data dibangkitkan dari beberapa "segmen asli" (ground truth) dengan rata-rata
dan simpangan baku berbeda per fitur, sehingga hasil clustering bisa
diinterpretasikan secara realistis dan dibandingkan dengan segmen aslinya.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd


@dataclass(frozen=True)
class Feature:
    name: str
    unit: str
    desc: str
    low: float
    high: float
    decimals: int = 0

    @property
    def label(self) -> str:
        return f"{self.name} ({self.unit})" if self.unit else self.name


@dataclass(frozen=True)
class Segment:
    name: str
    weight: float
    mean: tuple  # urutan sama dengan DatasetSpec.features
    std: tuple


@dataclass(frozen=True)
class DatasetSpec:
    key: str
    title: str
    entity: str  # sebutan untuk satu baris data, mis. "pelanggan"
    id_prefix: str
    context: str
    features: tuple
    segments: tuple
    default_2d: tuple
    default_3d: tuple

    def feature(self, name: str) -> Feature:
        for f in self.features:
            if f.name == name:
                return f
        raise KeyError(name)


MALL = DatasetSpec(
    key="mall",
    title="Pelanggan Mall",
    entity="pelanggan",
    id_prefix="P",
    context=(
        "Sebuah mall ingin mengelompokkan pelanggan pemegang kartu member agar "
        "program promosi lebih tepat sasaran. Setiap baris adalah satu pelanggan."
    ),
    features=(
        Feature("Usia", "tahun", "Usia pelanggan saat data diambil.", 17, 70),
        Feature(
            "Pendapatan",
            "juta Rp/tahun",
            "Perkiraan pendapatan tahunan dari formulir pendaftaran member.",
            15,
            400,
        ),
        Feature(
            "Skor Belanja",
            "1-100",
            "Skor dari mall berdasarkan perilaku & nilai belanja. "
            "Makin tinggi = makin royal berbelanja.",
            1,
            100,
        ),
        Feature(
            "Frekuensi Kunjungan",
            "kali/bulan",
            "Rata-rata jumlah kunjungan (tap kartu member) per bulan.",
            0,
            25,
        ),
        Feature(
            "Rata-rata Transaksi",
            "ribu Rp",
            "Rata-rata nilai belanja dalam sekali kunjungan.",
            20,
            3500,
        ),
        Feature(
            "Lama Member",
            "bulan",
            "Berapa lama pelanggan sudah terdaftar sebagai member.",
            1,
            120,
        ),
    ),
    segments=(
        #        Usia Pend Skor Frek Trx  Lama
        Segment("Pelajar Hemat", 0.20, (21, 30, 35, 6, 80, 12), (2.5, 8, 10, 2, 30, 8)),
        Segment("Muda Konsumtif", 0.20, (27, 90, 82, 10, 450, 24), (4, 20, 8, 3, 120, 12)),
        Segment("Mapan Hemat", 0.20, (46, 220, 22, 3, 350, 60), (7, 35, 9, 1.5, 120, 20)),
        Segment("Pelanggan Premium", 0.15, (38, 270, 85, 8, 1500, 72), (6, 35, 7, 2, 350, 24)),
        Segment("Keluarga Rutin", 0.25, (40, 120, 55, 14, 600, 48), (6, 25, 10, 3, 150, 20)),
    ),
    default_2d=("Pendapatan", "Skor Belanja"),
    default_3d=("Usia", "Pendapatan", "Skor Belanja"),
)

MAHASISWA = DatasetSpec(
    key="mahasiswa",
    title="Performa Mahasiswa",
    entity="mahasiswa",
    id_prefix="M",
    context=(
        "Bagian akademik ingin mengelompokkan mahasiswa berdasarkan pola belajar "
        "dan aktivitas, untuk menentukan program pendampingan. Setiap baris "
        "adalah satu mahasiswa."
    ),
    features=(
        Feature("IPK", "0-4", "Indeks Prestasi Kumulatif.", 1.5, 4.0, 2),
        Feature("Jam Belajar", "jam/minggu", "Waktu belajar mandiri di luar kelas.", 0, 40),
        Feature("Kehadiran", "%", "Persentase kehadiran kuliah satu semester.", 40, 100),
        Feature(
            "Jam Organisasi",
            "jam/minggu",
            "Waktu untuk kegiatan organisasi/UKM/kepanitiaan.",
            0,
            25,
        ),
        Feature(
            "Jam Hiburan",
            "jam/minggu",
            "Waktu bermain game & media sosial (dari survei mandiri).",
            0,
            50,
        ),
        Feature("Nilai Tugas", "0-100", "Rata-rata nilai tugas semua mata kuliah.", 0, 100),
    ),
    segments=(
        #        IPK  Bljr Hadir Org Hibur Tugas
        Segment("Akademis Tekun", 0.25, (3.6, 22, 96, 3, 8, 88), (0.2, 4, 3, 2, 4, 5)),
        Segment("Aktivis Organisasi", 0.25, (3.2, 10, 85, 15, 10, 78), (0.25, 3, 6, 4, 4, 6)),
        Segment("Seimbang", 0.30, (3.3, 14, 90, 6, 18, 80), (0.25, 4, 5, 3, 5, 6)),
        Segment("Berisiko", 0.20, (2.4, 5, 65, 2, 32, 58), (0.3, 3, 10, 2, 7, 10)),
    ),
    default_2d=("Jam Belajar", "IPK"),
    default_3d=("Jam Belajar", "Jam Hiburan", "IPK"),
)

DATASETS = {MALL.key: MALL, MAHASISWA.key: MAHASISWA}


def generate(spec: DatasetSpec, n: int, seed: int) -> tuple[pd.DataFrame, pd.Series]:
    """Bangkitkan data. Mengembalikan (df, segmen_asli)."""
    rng = np.random.default_rng(seed)
    weights = np.array([s.weight for s in spec.segments], dtype=float)
    weights /= weights.sum()
    seg_idx = rng.choice(len(spec.segments), size=n, p=weights)

    data = {}
    for j, f in enumerate(spec.features):
        mu = np.array([s.mean[j] for s in spec.segments])[seg_idx]
        sd = np.array([s.std[j] for s in spec.segments])[seg_idx]
        values = np.clip(rng.normal(mu, sd), f.low, f.high)
        data[f.name] = np.round(values, f.decimals)

    df = pd.DataFrame(data)
    df.insert(0, "ID", [f"{spec.id_prefix}{i + 1:03d}" for i in range(n)])
    truth = pd.Series([spec.segments[i].name for i in seg_idx], name="Segmen Asli")
    return df, truth


def spec_from_upload(df: pd.DataFrame, name: str) -> DatasetSpec:
    """Buat spesifikasi seadanya untuk data CSV upload (kolom numerik saja)."""
    num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
    features = tuple(
        Feature(
            str(c),
            "",
            "Kolom dari file upload.",
            float(df[c].min()),
            float(df[c].max()),
            2,
        )
        for c in num_cols
    )
    d2 = tuple(num_cols[:2])
    d3 = tuple(num_cols[:3])
    return DatasetSpec(
        key="upload",
        title=name,
        entity="baris",
        id_prefix="R",
        context="Data dari file CSV yang kamu upload.",
        features=features,
        segments=(),
        default_2d=d2,
        default_3d=d3,
    )


def canvas_spec(theme: DatasetSpec, fx: str, fy: str) -> DatasetSpec:
    """Spesifikasi untuk titik yang digambar sendiri: 2 fitur dipinjam dari dataset tema."""
    return DatasetSpec(
        key="canvas",
        title=f"Gambar sendiri ({theme.title})",
        entity=theme.entity,
        id_prefix="T",
        context=(
            f"Titik digambar sendiri di kanvas. Posisi horizontal dibaca sebagai **{fx}** dan "
            f"posisi vertikal sebagai **{fy}**, memakai rentang nilai dari dataset {theme.title}."
        ),
        features=(theme.feature(fx), theme.feature(fy)),
        segments=(),
        default_2d=(fx, fy),
        default_3d=(),
    )


def data_dictionary(spec: DatasetSpec, df: pd.DataFrame, used: list | None = None) -> pd.DataFrame:
    rows = []
    for f in spec.features:
        col = df[f.name]
        row = {
            "Kolom": f.name,
            "Satuan": f.unit or "-",
            "Penjelasan": f.desc,
            "Min": col.min() if len(col) else None,
            "Rata-rata": round(col.mean(), 2) if len(col) else None,
            "Maks": col.max() if len(col) else None,
        }
        if used is not None:
            row = {"Dipakai": f.name in used, **row}
        rows.append(row)
    return pd.DataFrame(rows)
