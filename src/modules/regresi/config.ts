/* Konfigurasi case Regresi Linier: daftar isi sidebar dan konfigurasi klien. */
import type { TocGroup, ModulConfig } from "../../layouts/types";

export const toc: TocGroup[] = [
  {
    title: "Mulai",
    items: [{ href: "#mulai", num: "•", label: "Pengantar & sebelum mulai" }],
  },
  {
    title: "Bagian A · Konsep",
    items: [
      { href: "#a1", num: "A1", label: "Janji satu hari kerja" },
      { href: "#a2", num: "A2", label: "Garis lurus ŷ = a + bx" },
      { href: "#a3", num: "A3", label: "Residual & least squares" },
      { href: "#a4", num: "A4", label: "MAE, MSE, RMSE, R²" },
      { href: "#a5", num: "A5", label: "Regresi berganda & dummy" },
      { href: "#a6", num: "A6", label: "Data latih & data uji" },
    ],
  },
  {
    title: "Bagian B · Praktik di Colab",
    items: [
      { href: "#langkah-1", num: "1", label: "Buka template & simpan salinan" },
      { href: "#langkah-2", num: "2", label: "Muat data tiket" },
      { href: "#langkah-3", num: "3", label: "Hubungan fitur & durasi" },
      { href: "#langkah-4", num: "4", label: "Regresi linier sederhana" },
      { href: "#langkah-5", num: "5", label: "MAE, MSE, RMSE, R²" },
      { href: "#langkah-6", num: "6", label: "Data latih & data uji" },
      { href: "#langkah-7", num: "7", label: "Regresi linier berganda" },
      { href: "#langkah-8", num: "8", label: "Bandingkan dua model" },
      { href: "#langkah-9", num: "9", label: "Prediksi tiket baru" },
      { href: "#langkah-10", num: "10", label: "Self-check" },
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
  colabUrl: "https://colab.research.google.com/github/reshameir/modul-praktis-data-mining/blob/main/notebooks/regresi-praktik.ipynb",
};
