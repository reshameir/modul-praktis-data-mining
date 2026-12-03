/* Registri case. Portal, topbar, dan halaman case membaca dari sini.

   Situs ini disusun per case/topik, bukan per minggu. Tiap case diberi tag
   minggu RPS (minggu), atau ditandai pengayaan kalau di luar RPS.

   status menentukan apa yang tampil di situs:
     "available"  kartu bisa diklik di portal, halaman /<id>/ dibuat
     "soon"       kartu tampil dengan label Segera, halaman tidak dibuat
     "hidden"     tidak tampil di portal, halaman tidak dibuat

   Case yang sudah ditulis tapi belum waktunya dirilis cukup diberi "soon"
   atau "hidden". Isinya tetap aman di src/modules/<id>/. */

export type CaseStatus = "available" | "soon" | "hidden";

export interface Case {
  id: string; // dipakai di URL (/kmeans/) dan kunci localStorage (pdm-kmeans-progress)
  title: string;
  short: string; // label pendek untuk kotak brand di topbar, mis. "KM"
  desc?: string;
  minggu: number[]; // minggu RPS, mis. [9, 10]. Kosong untuk fondasi/pengayaan.
  pengayaan?: boolean; // true = di luar RPS
  fondasi?: boolean; // true = bekal sebelum/awal Minggu 1
  subCpmk?: string;
  prasyarat?: string[]; // id case lain
  status: CaseStatus;
  steps: number; // jumlah .step[data-step] di halaman, untuk persentase di portal
  path: string;
}

/* Pemetaan minggu mengikuti tabel cakupan case di project-brief.md dan bisa
   disesuaikan dosen. Case yang belum ditulis berstatus "soon" dan steps: 0. */
export const registry: Case[] = [
  { id: "python-colab", title: "Pengenalan Python, Jupyter & Google Colab", short: "PY", minggu: [], fondasi: true, status: "hidden", steps: 0, path: "/python-colab/" },
  { id: "crisp-dm", title: "Pengantar Penambangan Data & CRISP-DM", short: "CD", minggu: [1], subCpmk: "1.1", status: "hidden", steps: 0, path: "/crisp-dm/" },
  { id: "praproses", title: "Pra-pemrosesan Data", short: "PP", minggu: [2], subCpmk: "1.1", status: "hidden", steps: 0, path: "/praproses/" },
  { id: "eda", title: "Analisis Data Eksploratif (EDA)", short: "EDA", minggu: [3], subCpmk: "1.1", status: "hidden", steps: 0, path: "/eda/" },
  { id: "decision-tree", title: "Decision Tree", short: "DT", minggu: [5], subCpmk: "2.1", status: "hidden", steps: 0, path: "/decision-tree/" },
  { id: "evaluasi-klasifikasi", title: "Evaluasi Klasifikasi", short: "EK", minggu: [6], subCpmk: "2.1", status: "hidden", steps: 0, path: "/evaluasi-klasifikasi/" },
  { id: "validasi-model", title: "Validasi Model", short: "VM", minggu: [7], subCpmk: "2.1", status: "hidden", steps: 0, path: "/validasi-model/" },
  {
    id: "kmeans",
    title: "Klastering K-Means",
    short: "KM",
    desc: "Segmentasi pelanggan dengan K-Means: cara kerjanya langkah demi langkah, memilih K dengan Elbow dan Silhouette, lalu praktik di Google Colab.",
    minggu: [9, 10],
    subCpmk: "2.2",
    prasyarat: ["praproses", "eda"],
    status: "available",
    steps: 9,
    path: "/kmeans/",
  },
  {
    id: "regresi",
    title: "Regresi Linier & MAE/MSE/R²",
    short: "RL",
    desc: "Memprediksi lama penyelesaian tiket helpdesk: garis regresi dan least squares, membaca MAE, MSE, RMSE, R², regresi berganda, lalu praktik di Google Colab.",
    minggu: [11],
    subCpmk: "2.1",
    prasyarat: ["praproses", "eda"],
    status: "available",
    steps: 10,
    path: "/regresi/",
  },
  { id: "asosiasi", title: "Aturan Asosiasi: Apriori & FP-Growth", short: "AR", minggu: [12], subCpmk: "2.2", status: "soon", steps: 0, path: "/asosiasi/" },
  { id: "capstone", title: "Panduan Capstone CRISP-DM", short: "CP", minggu: [12, 13, 14, 15], subCpmk: "3.1", status: "soon", steps: 0, path: "/capstone/" },
  /* Pengayaan: topik di luar RPS. Baru ditampilkan setelah ada arahan dosen. */
  { id: "knn", title: "K-Nearest Neighbors (KNN)", short: "KNN", minggu: [], pengayaan: true, status: "hidden", steps: 0, path: "/knn/" },
  { id: "naive-bayes", title: "Naive Bayes", short: "NB", minggu: [], pengayaan: true, status: "hidden", steps: 0, path: "/naive-bayes/" },
];

/* Label tag untuk kartu dan hero: "Minggu 9–10", "Pengayaan", "Fondasi". */
export function tagLabel(c: Case): string {
  if (c.pengayaan) return "Pengayaan";
  if (c.fondasi) return "Fondasi";
  if (c.minggu.length === 0) return "";
  const first = c.minggu[0];
  const last = c.minggu[c.minggu.length - 1];
  return first === last ? `Minggu ${first}` : `Minggu ${first}–${last}`;
}

/* Case yang tampil di portal (available + soon). */
export const visible = registry.filter((c) => c.status !== "hidden");

/* Case yang halamannya dibuat. */
export const available = registry.filter((c) => c.status === "available");

export function getCase(id: string): Case {
  const c = registry.find((x) => x.id === id);
  if (!c) throw new Error("Case tidak ada di registry: " + id);
  return c;
}
