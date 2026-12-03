/* Ekspor dataset bawaan widget ke CSV untuk praktik di Colab.
   Isinya sama dengan yang tampil di widget (generator + seed yang sama), jadi
   mahasiswa melihat data yang sama di situs dan di notebook.

   Jalankan dari root repo:  npm run data:csv
   Hasil: public/data/<nama>.csv (ikut ter-deploy, dan bisa dimuat Colab lewat
   raw.githubusercontent.com karena repo publik). Segmen asli (truth) tidak
   ikut diekspor: di dunia nyata, data clustering memang tidak punya label. */
import { mkdirSync, writeFileSync } from "node:fs";
import { MALL, MAHASISWA, generate } from "../src/lib/datasets.js";
import { generateTiket } from "../src/lib/regresi-data.js";

const SEED = 42;
const N = 200;
const OUT = new URL("../public/data/", import.meta.url);

function toCsv(ds) {
  const header = ["ID", ...ds.features.map((f) => f.name)];
  const lines = ds.rows.map((row, i) => [ds.ids[i], ...row.map((v, j) => v.toFixed(ds.features[j].decimals))].join(","));
  return [header.join(","), ...lines].join("\n") + "\n";
}

mkdirSync(OUT, { recursive: true });
for (const [file, spec] of [["pelanggan-mall.csv", MALL], ["performa-mahasiswa.csv", MAHASISWA]]) {
  const ds = generate(spec, N, SEED);
  writeFileSync(new URL(file, OUT), toCsv(ds));
  console.log(`public/data/${file}: ${ds.rows.length} baris × ${ds.features.length} fitur`);
}

/* Case regresi: tiket helpdesk. Penanda "menunggu vendor" tidak diekspor. */
const tiket = generateTiket(300, SEED);
const tiketCsv = [["ID", ...tiket.columns].join(","), ...tiket.rows.map((r, i) => [tiket.ids[i], r[0], r[1], r[2], r[3].toFixed(1)].join(","))];
writeFileSync(new URL("tiket-helpdesk.csv", OUT), tiketCsv.join("\n") + "\n");
console.log(`public/data/tiket-helpdesk.csv: ${tiket.rows.length} baris × ${tiket.columns.length} kolom`);
