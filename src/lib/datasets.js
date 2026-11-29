/* Dataset sintetis bertema + kamus data (penjelasan tiap kolom).
   Port dari referensi/kmeans/lab/datasets.py.

   Data dibangkitkan dari beberapa "segmen asli" dengan rata-rata dan simpangan
   baku berbeda per fitur, sehingga hasil clustering bisa diinterpretasikan.
   RNG-nya beda dengan numpy, jadi angkanya tidak sama persis dengan versi
   Streamlit, tapi sebarannya sama.

   Format Dataset (dipakai semua widget, apa pun sumbernya: bawaan, kanvas, CSV):
     {
       key, title, entity, context,
       features: [{ name, unit, desc, low, high, decimals, label }],
       ids:   ["P001", ...],
       rows:  [[...nilai per fitur], ...],   // urutan kolom = features
       truth: ["Pelajar Hemat", ...] | null  // segmen asli, hanya data sintetis
     } */
import { createRng } from "./kmeans.js";

const feature = (name, unit, desc, low, high, decimals = 0) => ({
  name,
  unit,
  desc,
  low,
  high,
  decimals,
  label: unit ? `${name} (${unit})` : name,
});

/* Spesifikasi: segments[].mean/std mengikuti urutan features. */
export const MALL = {
  key: "mall",
  title: "Pelanggan Mall",
  entity: "pelanggan",
  idPrefix: "P",
  context:
    "Sebuah mall ingin mengelompokkan pelanggan pemegang kartu member agar program promosi lebih tepat sasaran. Setiap baris adalah satu pelanggan.",
  features: [
    feature("Usia", "tahun", "Usia pelanggan saat data diambil.", 17, 70),
    feature("Pendapatan", "juta Rp/tahun", "Perkiraan pendapatan tahunan dari formulir pendaftaran member.", 15, 400),
    feature("Skor Belanja", "1-100", "Skor dari mall berdasarkan perilaku & nilai belanja. Makin tinggi = makin royal berbelanja.", 1, 100),
    feature("Frekuensi Kunjungan", "kali/bulan", "Rata-rata jumlah kunjungan (tap kartu member) per bulan.", 0, 25),
    feature("Rata-rata Transaksi", "ribu Rp", "Rata-rata nilai belanja dalam sekali kunjungan.", 20, 3500),
    feature("Lama Member", "bulan", "Berapa lama pelanggan sudah terdaftar sebagai member.", 1, 120),
  ],
  segments: [
    //                                 Usia Pend Skor Frek Trx  Lama
    { name: "Pelajar Hemat", weight: 0.2, mean: [21, 30, 35, 6, 80, 12], std: [2.5, 8, 10, 2, 30, 8] },
    { name: "Muda Konsumtif", weight: 0.2, mean: [27, 90, 82, 10, 450, 24], std: [4, 20, 8, 3, 120, 12] },
    { name: "Mapan Hemat", weight: 0.2, mean: [46, 220, 22, 3, 350, 60], std: [7, 35, 9, 1.5, 120, 20] },
    { name: "Pelanggan Premium", weight: 0.15, mean: [38, 270, 85, 8, 1500, 72], std: [6, 35, 7, 2, 350, 24] },
    { name: "Keluarga Rutin", weight: 0.25, mean: [40, 120, 55, 14, 600, 48], std: [6, 25, 10, 3, 150, 20] },
  ],
  default2d: ["Pendapatan", "Skor Belanja"],
};

export const MAHASISWA = {
  key: "mahasiswa",
  title: "Performa Mahasiswa",
  entity: "mahasiswa",
  idPrefix: "M",
  context:
    "Bagian akademik ingin mengelompokkan mahasiswa berdasarkan pola belajar dan aktivitas, untuk menentukan program pendampingan. Setiap baris adalah satu mahasiswa.",
  features: [
    feature("IPK", "0-4", "Indeks Prestasi Kumulatif.", 1.5, 4.0, 2),
    feature("Jam Belajar", "jam/minggu", "Waktu belajar mandiri di luar kelas.", 0, 40),
    feature("Kehadiran", "%", "Persentase kehadiran kuliah satu semester.", 40, 100),
    feature("Jam Organisasi", "jam/minggu", "Waktu untuk kegiatan organisasi/UKM/kepanitiaan.", 0, 25),
    feature("Jam Hiburan", "jam/minggu", "Waktu bermain game & media sosial (dari survei mandiri).", 0, 50),
    feature("Nilai Tugas", "0-100", "Rata-rata nilai tugas semua mata kuliah.", 0, 100),
  ],
  segments: [
    //                                    IPK  Bljr Hadir Org Hibur Tugas
    { name: "Akademis Tekun", weight: 0.25, mean: [3.6, 22, 96, 3, 8, 88], std: [0.2, 4, 3, 2, 4, 5] },
    { name: "Aktivis Organisasi", weight: 0.25, mean: [3.2, 10, 85, 15, 10, 78], std: [0.25, 3, 6, 4, 4, 6] },
    { name: "Seimbang", weight: 0.3, mean: [3.3, 14, 90, 6, 18, 80], std: [0.25, 4, 5, 3, 5, 6] },
    { name: "Berisiko", weight: 0.2, mean: [2.4, 5, 65, 2, 32, 58], std: [0.3, 3, 10, 2, 7, 10] },
  ],
  default2d: ["Jam Belajar", "IPK"],
};

/* Contoh hitung tangan dari slide kuliah topik 10 (clustering tingkat dasar):
   7 objek 2D, K = 2, centroid awal tetap C1(3, 4) dan C2(6, 4), tanpa
   standardisasi. Data tetap (bukan dibangkitkan), jadi rows langsung ditulis. */
export const SLIDE = {
  key: "slide",
  title: "Contoh kelas (M1–M7)",
  entity: "objek",
  idPrefix: "M",
  context: "Contoh dari slide kuliah: 7 objek data 2D dikelompokkan menjadi 2 cluster dengan titik pusat awal C1(3, 4) dan C2(6, 4).",
  features: [feature("X", "", "Koordinat horizontal objek.", 0, 8, 1), feature("Y", "", "Koordinat vertikal objek.", 0, 7, 1)],
  rows: [[2, 5.0], [2, 5.5], [5, 3.5], [6.5, 2.2], [7, 3.3], [3.5, 4.8], [4, 4.5]],
  initialCentroids: [[3, 4], [6, 4]],
  default2d: ["X", "Y"],
};

export const DATASETS = { mall: MALL, mahasiswa: MAHASISWA, slide: SLIDE };

/* Normal baku via Box-Muller. */
function normal(rand) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

const round = (v, decimals) => {
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
};

const clip = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* Bangkitkan n baris dari spesifikasi. Deterministik per seed.
   Spesifikasi dengan data tetap (rows) dikembalikan apa adanya; n dan seed diabaikan. */
export function generate(spec, n, seed = 42) {
  if (spec.rows) {
    return {
      key: spec.key,
      title: spec.title,
      entity: spec.entity,
      context: spec.context,
      features: spec.features,
      default2d: spec.default2d,
      ids: spec.rows.map((_, i) => spec.idPrefix + (i + 1)),
      rows: spec.rows.map((r) => r.slice()),
      truth: null,
    };
  }
  const rand = createRng(seed);
  const total = spec.segments.reduce((s, g) => s + g.weight, 0);
  const pickSegment = () => {
    let r = rand() * total;
    for (let i = 0; i < spec.segments.length; i++) {
      r -= spec.segments[i].weight;
      if (r < 0) return i;
    }
    return spec.segments.length - 1;
  };

  const ids = [];
  const rows = [];
  const truth = [];
  for (let i = 0; i < n; i++) {
    const s = spec.segments[pickSegment()];
    rows.push(spec.features.map((f, j) => round(clip(s.mean[j] + s.std[j] * normal(rand), f.low, f.high), f.decimals)));
    ids.push(spec.idPrefix + String(i + 1).padStart(3, "0"));
    truth.push(s.name);
  }
  return {
    key: spec.key,
    title: spec.title,
    entity: spec.entity,
    context: spec.context,
    features: spec.features,
    default2d: spec.default2d,
    ids,
    rows,
    truth,
  };
}

/* Dataset dari titik yang digambar di kanvas.
   points: [{ u, v }] dengan u, v di [0, 1] (u kiri→kanan, v bawah→atas).
   fx, fy: fitur yang memberi arti sumbu (rentang low..high dan pembulatan).
   Titik disimpan ternormalisasi, jadi arti sumbu bisa diganti tanpa menggambar ulang. */
export function fromCanvasPoints(points, fx, fy) {
  const toValue = (t, f) => round(f.low + t * (f.high - f.low), f.decimals);
  return {
    key: "canvas",
    title: "Gambar sendiri",
    entity: "titik",
    context: `Titik digambar sendiri. Posisi horizontal dibaca sebagai ${fx.name}, posisi vertikal sebagai ${fy.name}.`,
    features: [fx, fy],
    default2d: [fx.name, fy.name],
    ids: points.map((_, i) => "T" + String(i + 1).padStart(3, "0")),
    rows: points.map((p) => [toValue(p.u, fx), toValue(p.v, fy)]),
    truth: null,
  };
}

/* Ambil kolom tertentu (berdasarkan nama fitur) dari dataset. */
export function selectColumns(dataset, names) {
  const idx = names.map((name) => {
    const j = dataset.features.findIndex((f) => f.name === name);
    if (j < 0) throw new Error(`Fitur tidak ada: ${name}`);
    return j;
  });
  return dataset.rows.map((row) => idx.map((j) => row[j]));
}
