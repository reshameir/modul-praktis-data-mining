<!--
TEMPLATE MODUL PRAKTIKUM. Ganti semua {{placeholder}}. Hapus komentar ini dan semua komentar
"OPSIONAL"/"WAJIB" sebelum diserahkan. Bagian bertanda OPSIONAL dihapus seluruhnya kalau tidak dipakai
(jangan ditinggalkan sebagai kerangka kosong). Contoh isi yang sudah jadi: references/contoh-modul-m3-css.md
-->

# {{Judul modul: mis. "Modul Praktis M3 · Topik"}}

> **Dokumen ini adalah bahan dasar untuk website modul, bukan tampilan akhir.** Bagian bertanda `[[...]]` dan info-string pada blok kode adalah instruksi untuk implementasi. Semua teks di luar itu adalah konten yang akan dibaca mahasiswa.

## 0. Catatan implementasi (tidak tampil ke mahasiswa)

<!-- WAJIB. Isi hanya hal yang dibutuhkan pembuat situs. -->

**Konvensi info-string blok kode:** ` ```{{bahasa}} {copy=off file="{{nama-berkas}}" preview="{{jenis}}:{{kunci}}"} `

| Atribut | Arti |
|---|---|
| `copy=on / off` | `off` = kode praktikum, tidak bisa disalin lewat UI normal. `on` = materi, boleh disalin. |
| `file="..."` | Nama berkas di kepala blok kode. |
| `preview="..."` | {{Hapus baris ini jika tidak ada pratinjau. Kalau ada: jenis dan arti kuncinya.}} |
| `note="..."` | Petunjuk posisi kode. |

**Komponen:** callout `> [!INFO]`, `> [!KONSEP]`, `> [!WARN]`, `> [!A11Y]`, `> [!OK]`; `[[COBA JAWAB]]`; `[[CHECKLIST id=...]]`; `[[TANDAI SELESAI]]` (otomatis di akhir tiap langkah); {{`[[WIDGET: nama]]` jika dipakai}}.

**Asumsi tentang titik awal mahasiswa:** {{mis. "mahasiswa mulai dari proyek minggu lalu dengan struktur ..."}}

**Urutan langkah (kunci pratinjau kumulatif):** {{kunci1}} → {{kunci2}} → {{kunci3}} <!-- hapus jika tidak ada pratinjau -->

---

## Hero

**{{Mata kuliah}} · Minggu/Pertemuan {{n}} · {{Sub-CPMK / capaian}}**

# {{Judul yang menarik: apa yang akan mahasiswa hasilkan}}

{{Dua kalimat: apa yang sudah mereka punya dari pertemuan sebelumnya, dan apa yang akan mereka bangun/kuasai hari ini.}}

- **{{durasi}} menit** · {{jumlah sesi}} sesi
- Output: **{{output utama}}**
- {{Batasan: mis. "Tanpa X dulu"}}

**{{Kotak cara pakai 1: mis. "Ketik sendiri, jangan salin"}}**
{{Satu-dua kalimat. Jelaskan alasan pedagogisnya.}}

**{{Kotak cara pakai 2: mis. "Lihat sebelum dan sesudah" / "Cek hasil tiap langkah"}}**
{{Satu-dua kalimat.}}

**Tandai progresmu**
Klik Tandai selesai di akhir tiap langkah. Progres tersimpan di browser kamu.

### Sebelum mulai

[[CHECKLIST id=pra]]
- [ ] {{Prasyarat 1: mis. alat sudah terinstal}}
- [ ] {{Prasyarat 2: mis. hasil pertemuan sebelumnya sudah ada}}
- [ ] {{Prasyarat 3: cara membuka alat bantu untuk mengecek hasil}}

---

## BAGIAN A · ±{{menit}} menit

## {{Judul Bagian A: mis. "Pemanasan konsep"}}

{{Satu kalimat: bagian ini ringkasan materi; kalau sudah paham boleh skim dan lanjut ke Bagian B.}}

### A1 · {{Konsep pertama}}
*Chips: {{kata kunci 1}}, {{kata kunci 2}}*

{{Penjelasan dengan analogi ke hal yang mahasiswa kenal. Definisi jelas, satu gagasan per paragraf.}}

```{{bahasa}} {copy=on}
{{contoh kode singkat}}
```

| Bagian | Namanya | Artinya |
|---|---|---|
| {{a}} | {{b}} | {{c}} |

> [!KONSEP] **{{Gagasan inti yang harus diingat.}}**
> {{Penjelasan singkat.}}

> [!WARN] **{{Jebakan yang sering terjadi.}}**
> {{Cara mengenalinya dan mengatasinya.}}

[[COBA JAWAB]]
{{Pertanyaan latihan yang menguji pemahaman, bukan hafalan.}}
**Jawaban:** {{jawaban dan alasannya}}

### A2 · {{Konsep kedua}}

{{Ulangi pola A1. Satu subbagian = satu topik dari daftar materi yang sudah dikonfirmasi.}}

<!-- Tambahkan A3, A4, ... sesuai daftar materi. Tiap konsep sebaiknya dipakai di minimal satu langkah Bagian B. -->

---

## BAGIAN B · ±{{menit}} menit

## {{Judul Bagian B: mis. "Bangun {{proyek}}, bagian demi bagian"}}

{{Kalimat pembuka: apa yang dikerjakan, dan pengingat aturan kerja (mis. ketik sendiri). Sebutkan kebiasaan menyimpan progres HANYA jika pengguna memintanya.}}

> [!INFO] **{{Kalau kode mahasiswa sedikit berbeda dari contoh.}}**
> {{Pahami polanya lalu sesuaikan nama/selector/variabelnya.}}

### Langkah 1 · Checkpoint {{apa yang dicek}}
*±{{n}} menit · Chips: {{...}}*

{{Kenapa checkpoint ini penting: apa yang buruk kalau dilewati.}}

[[CHECKLIST id=cek-awal]]
- [ ] {{Kondisi 1 yang harus benar sebelum lanjut}}
- [ ] {{Kondisi 2}}
- [ ] {{Kondisi 3, sertakan cara mengecek}}

### Langkah 2 · {{Judul langkah: kata kerja + objek}}
*±{{n}} menit · Chips: {{konsep yang dipakai}}*

{{Satu-dua kalimat: apa tujuan langkah ini dan hasil yang akan terlihat.}}

```{{bahasa}} {copy=off file="{{nama-berkas}}" note="{{Posisi: mis. tambahkan di bawah kode sebelumnya}}"}
{{kode langkah ini}}
```

| Baris | Fungsinya |
|---|---|
| `{{baris kunci}}` | {{penjelasan}} |

**Coba:** {{eksperimen kecil: ubah sesuatu, lihat efeknya, kembalikan.}}

**Hasil yang seharusnya terlihat:** {{apa yang tampak di layar/output setelah langkah ini.}}

<!-- Jika pengguna meminta menyimpan progres per langkah, tambahkan blok perintahnya di sini (copy=off). Jangan menambahkannya jika tidak diminta. -->

### Langkah 3 · {{Judul}}

{{Ulangi pola langkah. Satu langkah = satu hasil yang terlihat. Kode tiap langkah harus kumulatif dan cocok dengan Kode Lengkap.}}

<!-- Tambahkan langkah sampai alur yang dikonfirmasi selesai. Langkah bernomor berurutan tanpa loncat. Langkah terakhir biasanya self-check. -->

### Langkah {{N}} · Self-check {{sebelum selesai}}
*±{{n}} menit*

[[CHECKLIST id=self-check]]
- [ ] {{Cek 1: hasil sesuai}}
- [ ] {{Cek 2: tidak ada sisa dari latihan}}
- [ ] {{Cek 3: alat validasi/tes lolos, jika ada}}

---

## BAGIAN C · ±{{menit}} menit

<!-- OPSIONAL. Hapus seluruh bagian ini kalau pertemuan tidak punya tugas/pengumpulan/publikasi. Jangan menulis
platform tertentu (mis. GitHub) kecuali pengguna menyebutkannya. -->

## {{Tugas / pengumpulan / publikasi}}

### Langkah {{N+1}} · {{Judul}}

{{Instruksi sesuai jawaban pengguna: apa yang dikumpulkan, ke mana, dan syaratnya.}}

---

## Checklist akhir sesi

[[CHECKLIST id=akhir]]
- [ ] {{Berkas/hasil utama ada}}
- [ ] {{Fitur/konsep utama terbukti berjalan}}
- [ ] {{Kriteria penilaian atau kualitas dasar terpenuhi}}

{{Satu kalimat penutup: apa arti selesai, dan apa kelanjutannya.}}

## Tantangan tambahan (opsional)

<!-- OPSIONAL. Hapus jika tidak diminta. Beri 2-3 tantangan yang menguji konsep hari ini dengan petunjuk singkat. -->

1. {{Tantangan 1 + petunjuk}}
2. {{Tantangan 2 + petunjuk}}

## Troubleshooting

| Masalah | Kemungkinan penyebab dan solusi |
|---|---|
| {{Gejala yang dilihat mahasiswa}} | {{Penyebab paling sering, cara mengeceknya, cara memperbaikinya}} |
| {{Gejala 2}} | {{...}} |

## Kode lengkap

{{Hasil akhir semua langkah digabung. Pakai untuk membandingkan dengan kodemu, bukan untuk disalin mentah.}}

```{{bahasa}} {copy=off file="{{nama-berkas}}"}
{{kode akhir lengkap, harus sama dengan gabungan kode semua langkah}}
```

{{Sebutkan perubahan di berkas lain, jika ada.}}

## Sekilas pertemuan berikutnya

<!-- OPSIONAL. Hapus jika tidak diminta. Satu pertanyaan pemancing yang menghubungkan keterbatasan hari ini dengan topik berikutnya. -->

{{Teaser 2-3 kalimat.}}

*{{Modul Praktis ... · Mata kuliah (kode) · Institusi}}*
