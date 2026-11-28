/* Tipe data yang dipakai layout case. */

export interface TocSub {
  href: string;
  label: string;
}

export interface TocItem {
  href: string;
  num: string; // teks di kotak kecil: "A1", "3", "✔"
  label: string;
  subs?: TocSub[];
}

export interface TocGroup {
  title: string;
  items: TocItem[];
}

/* Dikirim ke browser lewat <script id="modul-config">. Diisi per case
   kalau widget butuh konfigurasi; untuk sekarang belum ada field khusus. */
export interface ModulConfig {
  colabUrl?: string;
}
