# Project Brief — Situs Modul Interaktif Penambangan Data

**Kategori:** Scope Terbatas (Institusi) — dipakai di kelas sendiri, mata kuliah Penambangan Data (F12.76504), Sistem Informasi UDINUS, semester 5.
**Potensi berkembang:** Tetap di skala ini. Tidak ada rencana diperluas ke MK lain, kampus lain, atau produk.
**Penyusun:** asisten dosen MK Penambangan Data (juga pemilik situs modul Pemrograman Web Dasar).

## 1. Latar Belakang & Masalah

- Penambangan Data butuh penjelasan visual yang informatif: bagaimana centroid bergerak, bagaimana pohon keputusan memilih split, bagaimana aturan asosiasi muncul dari transaksi.
- Visualisasi interaktif sudah pernah dibuat dengan Streamlit, tetapi **tersebar satu project per case**, dan belum semua materi punya. Contoh yang sudah ada: K-Means Interactive Lab (pilihan dataset sintetis/kanvas gambar titik/upload CSV, pemilihan fitur, step-by-step per iterasi, 3D, Elbow/Silhouette, PCA + profiling).
- RPS memakai model **Blended-Flipped Classroom**: aktivitas daring = membaca modul dan menonton video, aktivitas luring = praktikum terbimbing. Saat ini belum ada satu tempat yang menggabungkan penjelasan konsep, visual interaktif, dan panduan praktik.
- Dosen pengampu fleksibel; materi kadang di luar RPS (mis. KNN, Naive Bayes). Struktur modul per minggu terlalu kaku untuk itu.

## 2. Tujuan

- Satu situs berisi modul **per case/topik**, bukan per minggu. Tiap case diberi tag minggu RPS (mis. K-Means → Minggu 9–10) atau tag `pengayaan` kalau di luar RPS.
- Mahasiswa memahami konsep secara visual dan bisa bereksperimen: menggambar data sendiri dengan kuas di kanvas, menjalankan algoritma langkah demi langkah, melihat hasil 2D/3D.
- Tugas tetap dikerjakan di Jupyter Notebook / Google Colab sesuai RPS (semua luaran tugas berformat `.ipynb`). Situs berperan sebagai **alat pemahaman**, bukan pengganti notebook.
- Memakai ulang pola dan pengalaman dari situs modul Pemrograman Web Dasar (Astro, design system, progress, blok kode).

### Cakupan case

**Inti (sesuai RPS):**

| Case | Minggu RPS |
|---|---|
| Pengenalan Python, Jupyter, Google Colab | fondasi (sebelum/awal Minggu 1) |
| Pengantar Penambangan Data & CRISP-DM | 1 |
| Pra-pemrosesan Data (cleaning, missing values, outlier, scaling, encoding) | 2 |
| Analisis Data Eksploratif (EDA) | 3 |
| Regresi Linier + MAE/MSE/R² | 4 |
| Decision Tree (entropy, information gain) | 5 |
| Evaluasi Klasifikasi (confusion matrix, presisi, recall, F1, ROC/AUC) | 6 |
| Validasi Model (K-Fold CV, overfitting/underfitting, tuning) | 7 |
| K-Means (Elbow, Silhouette) — dasar & lanjut | 9–10 |
| Aturan Asosiasi (Apriori, FP-Growth) | 11 |
| Panduan Capstone CRISP-DM end-to-end | 12–15 |

Pemetaan minggu per case mengikuti urutan materi RPS dan bisa disesuaikan dosen.

**Pengayaan (di luar RPS, tag `pengayaan`):** KNN, Naive Bayes, dan topik lain sesuai arahan dosen.

## 3. Feasibility Assessment

### Waktu & Bandwidth

- Alokasi realistis **kurang dari 3 jam per minggu**, dikerjakan sendiri.
- Bersaing dengan situs modul Pemrograman Web Dasar yang masih berjalan (M10–M16 belum ditulis).
- **Tidak ada deadline.** Dibangun bertahap, dipakai saat case sudah siap.
- Konsekuensi: satu case dengan widget lengkap (setara K-Means Lab) bisa memakan beberapa minggu. Tidak realistis membangun semua case interaktif penuh dalam satu semester.

### Kompleksitas Teknis

- **Familiar:** Astro + Vercel (sudah dipakai di situs PWEB), Python + Streamlit + scikit-learn (sudah dipakai untuk K-Means Lab).
- **Perlu dipelajari:** widget visual di JavaScript (Canvas + Pointer Events untuk kanvas kuas, Plotly.js untuk scatter 2D/3D), dan Pyodide (Python di browser) kalau nanti butuh playground kode.
- **Arah teknis yang disepakati dalam diskusi:**
  - Fondasi: situs statis Astro, repo baru terpisah dari situs PWEB (salin bagian yang dipakai, belum perlu shared package).
  - Interaktivitas 3 lapis: (1) widget JS untuk intuisi konsep, (2) playground Python via Pyodide yang dimuat on-demand, (3) tombol "Open in Colab" untuk analisis penuh.
  - Algoritma untuk visual per langkah ditulis sendiri di JS (supaya state tiap iterasi bisa ditampilkan), divalidasi terhadap hasil scikit-learn.
  - Komponen bersama dipakai ulang lintas case: kanvas data (mode berlabel & tanpa label), pemilih dataset (bawaan/upload CSV/kanvas), scatter 2D/3D, pemutar langkah, confusion matrix, penampil tree. Apriori butuh widget tabel itemset tersendiri.
- **Perangkat:** praktikum hampir semua di laptop/komputer; materi kadang dibuka di HP. Widget JS harus tetap jalan di HP; playground Pyodide boleh diberi catatan "disarankan di laptop". Waspadai beban WiFi lab kalau Pyodide dimuat bersamaan oleh satu kelas.
- **Data:** dataset bawaan dan upload CSV diproses di browser, tidak dikirim ke server. Situs tidak menyimpan data mahasiswa.

### Kepemilikan & Pemeliharaan

- Pemilik dan pemelihara: penyusun (asisten dosen). Situs bagian dari materi resmi MK, jadi **dosen pengampu perlu dikabari dan menyetujui isi** sebelum dipakai di kelas.
- Pemeliharaan berkelanjutan ringan: situs statis, tanpa server, tanpa database. Biaya hosting nol (Vercel gratis).

## 4. Rekomendasi

**Verdict:** Proceed dengan catatan

Ide ini cocok dengan stack yang sudah dikuasai, risikonya rendah (situs statis, tanpa data sensitif, tanpa biaya), dan mengisi kebutuhan nyata dari model Blended-Flipped di RPS. Tantangan utamanya adalah **waktu**: kurang dari 3 jam per minggu, berbagi dengan situs PWEB. Karena itu ambisinya perlu diatur:

1. **Pilot satu case dulu: K-Means.** Versi Streamlit sudah ada sebagai acuan, dan pilot ini sekaligus membangun tiga komponen inti (kanvas data, scatter 2D/3D, pemutar langkah). Kalau pilot ini terasa terlalu berat untuk waktu yang tersedia, skala ide perlu ditinjau ulang sebelum lanjut ke case lain.
2. **Investasi di komponen bersama, bukan widget khusus per case.** Ini yang membuat case berikutnya makin murah.
3. **Tunda Pyodide.** Fase awal cukup widget JS + tombol "Open in Colab".
4. **Case boleh terbit tanpa widget.** Teks + visual statis + notebook Colab sudah berguna; interaktivitas ditambahkan belakangan.
5. **Prioritas waktu:** kalau situs PWEB sedang padat, situs ini yang dijeda (tidak ada deadline).
6. **Kabari dosen pengampu** sebelum situs dipakai di kelas.

## 5. Next Step

1. Diskusikan ide dan cakupan case dengan dosen pengampu.
2. Jalankan pilot K-Means (bisa dimulai dengan uji cepat: port app Streamlit ke stlite untuk mengukur performa browser di laptop/HP mahasiswa).
3. Setelah pilot memberi gambaran effort nyata, lanjut ke `prd-generator` dengan brief ini sebagai input — problem, tujuan, kategori, dan cakupan case tidak perlu ditanyakan ulang.
