/* Dataset sintetis untuk case regresi: tiket helpdesk IT kampus.
   Setiap baris = satu tiket yang sudah selesai. Target: Durasi (jam) dari
   tiket masuk sampai selesai.

   Hubungan yang ditanam (dipakai untuk mengecek hasil regresi, tidak ikut CSV):
     Durasi = 4,5 + 0,45·Antrean − 0,6·Teknisi + efek Prioritas + noise
     efek Prioritas: Rendah +2,0 · Sedang 0 · Tinggi −2,0   (tiket penting didahulukan)
     noise ~ Normal(0; 1,5)
   Sebagian kecil tiket "menunggu vendor" (suku cadang/lisensi dari pihak luar)
   mendapat tambahan 8–16 jam. Tidak ada kolom penandanya, sama seperti data
   nyata yang sering tidak mencatat alasan keterlambatan; tiket ini menjadi
   outlier untuk pelajaran MAE vs RMSE.

   Deterministik per seed (RNG mulberry32 yang sama dengan widget K-Means). */
import { createRng } from "./kmeans.js";

export const TIKET = {
  key: "tiket",
  title: "Tiket Helpdesk IT",
  idPrefix: "T",
  columns: [
    { name: "Antrean", unit: "tiket", desc: "Jumlah tiket lain yang masih terbuka saat tiket ini masuk." },
    { name: "Teknisi", unit: "orang", desc: "Jumlah teknisi yang bertugas pada shift saat tiket masuk." },
    { name: "Prioritas", unit: "", desc: "Prioritas tiket yang dipilih petugas: Rendah, Sedang, atau Tinggi." },
    { name: "Durasi", unit: "jam", desc: "Lama dari tiket masuk sampai dinyatakan selesai." },
  ],
  truth: {
    intercept: 4.5,
    antrean: 0.45,
    teknisi: -0.6,
    prioritas: { Rendah: 2.0, Sedang: 0, Tinggi: -2.0 },
    noiseStd: 1.5,
    vendorRate: 0.02,
    vendorExtra: [8, 16],
  },
};

/* Normal baku via Box-Muller (sama dengan datasets.js). */
function normal(rand) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

const clip = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* Bangkitkan n tiket. Mengembalikan { columns, ids, rows, vendor } dengan
   rows = [[Antrean, Teknisi, Prioritas, Durasi], ...] dan vendor = boolean per baris
   (hanya untuk pengecekan, tidak diekspor). */
export function generateTiket(n = 300, seed = 42) {
  const t = TIKET.truth;
  const rand = createRng(seed);
  const ids = [];
  const rows = [];
  const vendor = [];
  for (let i = 0; i < n; i++) {
    const antrean = Math.round(clip(12 + 6 * normal(rand), 0, 30));
    const teknisi = 2 + Math.floor(rand() * 5); // 2..6
    const r = rand();
    const prioritas = r < 0.4 ? "Rendah" : r < 0.8 ? "Sedang" : "Tinggi";
    const isVendor = rand() < t.vendorRate;
    let durasi = t.intercept + t.antrean * antrean + t.teknisi * teknisi + t.prioritas[prioritas] + t.noiseStd * normal(rand);
    if (isVendor) durasi += t.vendorExtra[0] + rand() * (t.vendorExtra[1] - t.vendorExtra[0]);
    durasi = Math.round(clip(durasi, 0.3, 48) * 10) / 10;
    ids.push(TIKET.idPrefix + String(i + 1).padStart(3, "0"));
    rows.push([antrean, teknisi, prioritas, durasi]);
    vendor.push(isVendor);
  }
  return { columns: TIKET.columns.map((c) => c.name), ids, rows, vendor };
}
