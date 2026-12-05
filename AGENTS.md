# AGENTS.md — Situs Modul Interaktif Penambangan Data

Panduan orientasi untuk agent AI (atau manusia) yang mengerjakan repo ini. Baca sampai habis sebelum menulis kode.

## 1. Apa proyek ini

Situs modul praktikum interaktif untuk mata kuliah **Penambangan Data (F12.76504)**, Sistem Informasi UDINUS, semester 5. Pemilik dan penulis: asisten dosen MK ini. Dipakai di kelas sendiri, tidak direncanakan untuk diperluas.

Bedanya dengan situs modul Pemrograman Web Dasar (PWEB): modul disusun **per case/topik**, bukan per minggu. Tiap case diberi tag minggu RPS, atau tag `pengayaan` kalau di luar RPS (dosen fleksibel, materi kadang di luar RPS).

**Sumber kebenaran:** `project-brief.md` (tujuan, cakupan case, kelayakan, rekomendasi). Baca dulu.

## 2. Status saat ini (2026-12-03)

- **Pilot K-Means sesi 1–6 selesai.** Halaman `/kmeans/` berisi modul lengkap (Bagian A konsep + 3 widget, Bagian B 9 langkah praktik di Colab). **Belum ditinjau dosen** dan belum di-deploy ke Vercel.
- **Case Regresi terbit** (`/regresi/`, Minggu 11): Bagian A lengkap (dipakai juga sebagai pengayaan slide dosen) dengan 8 visual SVG, Bagian B 10 langkah di Colab. Data praktik `public/data/tiket-helpdesk.csv` dari `src/lib/regresi-data.js` (seed 42); contoh Bagian A memakai data slide dosen (suhu vs cacat). Template `notebooks/regresi-praktik.ipynb`. Widget `regresi-garis` (SVG murni, tanpa Plotly; ujung garis diseret, residual, kotak e², outlier hari ke-3, klik menambah titik) dipasang di A3 (`data-metrics="sse"`) dan A4 (`data-metrics="all"`), memakai `src/lib/regresi.js` (identik dengan scikit-learn). Belum ditinjau dosen.
- Bahan acuan yang sudah ada di repo:
  - RPS: `docs/F12.76504 - Penambangan Data.pdf`. Di RPS, K-Means ada di Minggu 9–11 (Sub-CPMK 2.2). Tugasnya Elbow + K-Means + Silhouette, dataset yang disarankan Iris atau Mall Customer, dikumpulkan di Kulino.
  - Kode Streamlit "K-Means Interactive Lab": `referensi/kmeans/` (`app.py` + `lab/`). Algoritma acuan ada di `lab/kmeans.py`.
- Uji cepat stlite selesai (`uji-stlite/`): app Streamlit bisa jalan di browser, tapi muatnya lama dan perhitungannya sangat berat. Kesimpulannya, Pyodide/stlite tidak dipakai untuk widget, dan widget ditulis dengan JS murni.
- PRD ditulis setelah pilot memberi gambaran effort nyata.

### Rencana pilot K-Means (disepakati 2026-11-28)

Satu sesi = satu hasil terlihat, masing-masing kurang dari 3 jam.

1. ~~Scaffold Astro, salin layout/design system/registry dari PWEB.~~ Selesai.
2. ~~`kmeans.js` + validasi scikit-learn.~~ Selesai: `src/lib/kmeans.js`, `src/lib/scaler.js`, 15 test lolos (5 dataset identik dengan scikit-learn 1.9.1).
3. ~~Scatter 2D + pemutar langkah + dataset bawaan.~~ Selesai: widget `kmeans-steps` di `/kmeans/`. Komponen bersama ada di `src/widgets/` (`scatter2d.js`, `step-player.js`). Dataset bawaan di `src/lib/datasets.js`. Plotly memakai bundle `plotly.js-basic-dist-min` (tanpa 3D) yang dimuat lazy.
4. ~~Kanvas kuas sebagai sumber data.~~ Selesai: `src/widgets/data-canvas.js` (kuas semprot, titik, penghapus, urungkan, contoh acak; Pointer Events + `touch-action: none`; maks 500 titik). Titik disimpan ternormalisasi lalu diubah ke format Dataset lewat `fromCanvasPoints()`. Mode berlabel (untuk klasifikasi) belum dibuat.
5. ~~Grafik Elbow + Silhouette.~~ Selesai: `src/lib/evaluation.js` (silhouette identik dengan scikit-learn, `scanK` dengan 10 inisialisasi per K, deteksi siku kneedle seperti Lab). Panel lipat "Cari K optimal" di widget `kmeans-steps` memakai data yang sama, termasuk gambar sendiri. Klik K di grafik mengganti K di pemutar langkah. Grafik garis per K jadi komponen bersama `src/widgets/k-chart.js`.
6. ~~Isi teks modul + tombol "Open in Colab".~~ Selesai: draf sumber `docs/modul-kmeans.md` (format skill modul-praktikum-writer), diubah ke `src/modules/kmeans/content.html` dengan 5 visual SVG inline (class `.fig` di `widgets.css`, ikut tema; versi tegak untuk HP). Widget `kmeans-steps` dipasang 3 kali dengan preset `data-dataset`, `data-x`, `data-y`, `data-scale`, `data-panel`. Dataset praktik `public/data/*.csv` dibuat `npm run data:csv` (generator widget, seed 42) dan dimuat Colab lewat `raw.githubusercontent.com`, jadi harus sudah di-push. Template Colab: `notebooks/kmeans-praktik.ipynb` (sel `# TODO`). Blok kode Python memakai `src/scripts/code-block.js` + `highlight.js` (versi ringkas PWEB).
7. Nanti: 3D, upload CSV, PCA + profiling.

Kalau setelah sesi 3 ritmenya terasa terlalu berat, tinjau ulang skala ide (lihat §4).

Berikutnya (belum dijadwalkan): tinjauan dosen, deploy Vercel, uji sentuh/scroll di HP sungguhan, lalu PRD.

## 2a. Struktur kode

```
src/
  data/registry.ts        daftar case + metadata (minggu, pengayaan, fondasi, subCpmk, prasyarat, status, steps)
  layouts/                BaseLayout (head, font, tema), ModulLayout (topbar, sidebar TOC, footer), types.ts
  pages/index.astro       portal: kartu case dari registry
  pages/[id]/index.astro  satu halaman per case "available"
  modules/<id>/           content.html (isi, diimpor ?raw) + config.ts (toc, config)
  scripts/                util, theme, nav, progress (disalin dari PWEB, prefix localStorage pdm-), code-block + highlight (python, text)
  lib/                    algoritma & data murni tanpa DOM, bisa diuji di Node: kmeans.js, scaler.js, datasets.js, regresi.js, regresi-data.js
  widgets/                widget interaktif (pakai DOM + Plotly): komponen bersama + widget per case
  scripts/widgets.js      pemasang widget: <div data-widget="nama"> dimuat lazy saat mendekati layar
  styles/                 base.css, portal.css, widgets.css (accent teal + palet cluster, lihat docs/design-system.md)
tests/                    node:test; fixtures/ berisi hasil scikit-learn untuk dibandingkan
scripts/                  buat_fixture_*.py (fixture scikit-learn, lewat uv), buat-csv-dataset.mjs (CSV praktik),
                          buat_content_regresi.py + svg_regresi.py (md regresi → content.html)
public/data/              CSV dataset praktik untuk Colab (hasil npm run data:csv; jangan diedit tangan)
notebooks/                template Colab per case (dibuka lewat tombol Open in Colab)
uji-stlite/               catatan uji cepat stlite; bukan bagian situs
referensi/kmeans/         kode Streamlit acuan; bukan bagian situs
```

Aturan mengikat:

- `steps` di registry harus sama dengan jumlah `.step[data-step]` di `content.html` case itu.
- Case `available` wajib punya `src/modules/<id>/content.html` dan `config.ts`; build gagal kalau tidak ada.
- Case pengayaan berstatus `hidden` sampai ada arahan dosen.
- Isi modul punya dua salinan: `docs/modul-<id>.md` (draf yang ditinjau) dan `content.html` (yang tampil). Ubah keduanya, dan jaga kode di blok praktik sama dengan Kode lengkap. Untuk regresi, `content.html` dibuat dari md dengan `npm run content:regresi`: ubah md (atau `scripts/svg_regresi.py` untuk visual), jangan edit `content.html` dengan tangan. K-Means masih diedit tangan.
- Angka "hasil yang seharusnya terlihat" di modul berasal dari menjalankan Kode lengkap dengan scikit-learn. Kalau dataset atau generatornya berubah, jalankan ulang dan perbarui angkanya.

- Algoritma baru untuk widget ditulis di `src/lib/` tanpa akses DOM, lalu divalidasi terhadap scikit-learn lewat fixture (pola: `scripts/buat_fixture_kmeans.py` + `tests/kmeans.test.mjs`). Validasi memakai centroid/parameter awal yang sama, karena RNG JS (mulberry32) tidak sama dengan numpy.
- Widget baru: tambahkan entri di `LOADERS` (`src/scripts/widgets.js`) dan modul `src/widgets/<nama>.js` yang mengekspor `mount(el)`. Semua sumber data memakai format Dataset di `src/lib/datasets.js`.
- Identitas cluster tidak boleh dibawa warna saja: palet 8 warna gagal uji semua-pasangan untuk K > 3, jadi simbol marker + legenda + label C1..Ck wajib dipertahankan. K maksimum = 8.
- Beda yang disengaja dari scikit-learn: cluster kosong di K-Means dibiarkan di tempat (sklearn memindahkannya ke titik terjauh). Fixture memilih kasus tanpa cluster kosong.

Perintah:

- `npm run dev` (pengembangan), `npm run build` (hasil di `dist/`), `npm run preview`
- `npm test`: test algoritma (Node bawaan, tanpa dependensi tambahan)
- `npm run fixture:kmeans` / `npm run fixture:regresi`: buat ulang fixture scikit-learn. Butuh `uv`; scikit-learn dipasang di environment sementara, tidak di Python global.
- `npm run content:regresi`: buat ulang `src/modules/regresi/content.html` dari `docs/modul-regresi.md` (Python pustaka standar, lewat `uv`). Widget ditulis di md sebagai `[[WIDGET: nama kunci=nilai]]`, menjadi `<div data-widget="nama" data-kunci="nilai">`.

## 3. Keputusan yang sudah disepakati (dari brief)

- **Situs statis Astro**, pola mengikuti situs PWEB. Repo terpisah; salin bagian yang dipakai, belum perlu shared package/monorepo.
- **Interaktivitas 3 lapis:**
  1. Widget JS untuk intuisi konsep (prioritas fase awal).
  2. ~~Playground Python via Pyodide.~~ **Dihapus dari rencana** (2026-11-28) setelah uji stlite: terlalu berat untuk kelas. Analisis Python penuh lewat Colab.
  3. Tombol "Open in Colab" untuk analisis penuh. Tugas mahasiswa tetap `.ipynb` sesuai RPS; situs adalah alat pemahaman, bukan pengganti notebook.
- **Komponen bersama, bukan widget khusus per case:** kanvas data (kuas, mode berlabel & tanpa label), pemilih dataset (bawaan / upload CSV / kanvas, semuanya menghasilkan format data yang sama), scatter 2D/3D (Plotly.js), pemutar langkah per iterasi, confusion matrix, penampil tree. Apriori butuh widget tabel itemset tersendiri.
- **Algoritma untuk visual per langkah ditulis sendiri di JS** (supaya state tiap iterasi bisa ditampilkan), lalu divalidasi terhadap hasil scikit-learn.
- **Data diproses di browser.** Tidak ada server, tidak ada database, tidak menyimpan data mahasiswa.
- **Perangkat:** praktikum di laptop; materi kadang dibuka di HP. Widget JS wajib jalan di HP (Pointer Events untuk kuas). Fitur berat boleh diberi catatan "disarankan di laptop".
- **Case boleh terbit tanpa widget** (teks + visual statis + notebook Colab); interaktivitas menyusul.

## 4. Batasan kerja

- Waktu pemilik **kurang dari 3 jam per minggu**, tanpa deadline, dan berbagi dengan situs PWEB (PWEB prioritas). Usulkan langkah kecil yang selesai dalam satu sesi, bukan rencana besar sekaligus.
- Jangan menambah dependensi tanpa alasan kuat.
- Kalau pilot K-Means terasa terlalu berat untuk waktu yang tersedia, sampaikan terus terang; brief menyebut skala ide perlu ditinjau ulang dalam kasus itu.
- Dosen pengampu perlu dikabari sebelum situs dipakai di kelas. Jangan mengisi keputusan materi atas nama dosen.

## 5. Acuan dari situs PWEB

Repo: `d:\RESHA\Kerja\Perkuliahan\Pemrograman Web Dasar\Website\modul-praktis-minggu-2-pweb`

- `AGENTS.md` — konteks dan keputusan situs PWEB.
- `docs/design-system.md` — token & class; titik awal untuk design system situs ini.
- `src/layouts/`, `src/data/registry.ts` — layout modul, sidebar TOC, registry modul.
- `src/scripts/` — progress/checklist, blok kode, widget dengan mount saat dekat viewport (`IntersectionObserver`), `php-playground` (pola memuat runtime WASM on-demand, relevan untuk Pyodide nanti).

Pelajaran dari PWEB yang relevan:

- Isi modul ditulis sebagai fragmen HTML (`content.html`) yang diimpor `?raw` dan disisipkan `set:html`, karena compiler Astro gagal pada contoh kode yang berisi backtick/kurung kurawal mentah.
- Registry modul situs ini perlu metadata per case (mis. `minggu`, `tags`, `prasyarat`, `status`), bukan nomor minggu.

## 6. Konvensi

- Bahasa Indonesia untuk isi modul dan pesan commit (gaya ringkas `feat:`, `fix:`, `docs:`, seperti di repo PWEB).
