/* Konfigurasi case K-Means: daftar isi sidebar dan konfigurasi klien. */
import type { TocGroup, ModulConfig } from "../../layouts/types";

export const toc: TocGroup[] = [
  {
    title: "Mulai",
    items: [{ href: "#mulai", num: "•", label: "Pengantar & sebelum mulai" }],
  },
  {
    title: "Bagian A · Konsep",
    items: [
      { href: "#a1", num: "A1", label: "Promo yang salah sasaran" },
      { href: "#a2", num: "A2", label: "Langkah K-Means & jarak Euclidean" },
      { href: "#a3", num: "A3", label: "Kenapa perlu standardisasi" },
      { href: "#a4", num: "A4", label: "Centroid awal: random / k-means++" },
      { href: "#a5", num: "A5", label: "Memilih K: Elbow & Silhouette" },
    ],
  },
  {
    title: "Bagian B · Praktik di Colab",
    items: [
      { href: "#langkah-1", num: "1", label: "Buka template & simpan salinan" },
      { href: "#langkah-2", num: "2", label: "Muat data pelanggan" },
      { href: "#langkah-3", num: "3", label: "Pilih fitur & standardisasi" },
      { href: "#langkah-4", num: "4", label: "Elbow Method" },
      { href: "#langkah-5", num: "5", label: "Silhouette Score" },
      { href: "#langkah-6", num: "6", label: "Model akhir" },
      { href: "#langkah-7", num: "7", label: "Visualisasi dengan PCA" },
      { href: "#langkah-8", num: "8", label: "Profil & nama cluster" },
      { href: "#langkah-9", num: "9", label: "Self-check" },
    ],
  },
  {
    title: "Penutup",
    items: [
      { href: "#checklist", num: "✔", label: "Checklist akhir sesi" },
      { href: "#tantangan", num: "+", label: "Tantangan tambahan" },
      { href: "#troubleshooting", num: "?", label: "Troubleshooting" },
      { href: "#kode-lengkap", num: "{}", label: "Kode lengkap" },
    ],
  },
];

export const config: ModulConfig = {
  colabUrl: "https://colab.research.google.com/github/reshameir/modul-praktis-data-mining/blob/main/notebooks/kmeans-praktik.ipynb",
};
