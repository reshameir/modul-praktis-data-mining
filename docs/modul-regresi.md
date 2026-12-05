# Modul Praktis Regresi Linier · Memprediksi Lama Penyelesaian Tiket

> **Dokumen ini adalah bahan dasar untuk website modul, bukan tampilan akhir.**
> Bagian bertanda `[[...]]` dan info-string pada blok kode adalah instruksi untuk implementasi.
> Semua teks di luar itu adalah konten yang akan dibaca mahasiswa.

## 0. Catatan implementasi (tidak tampil ke mahasiswa)

**Konvensi info-string blok kode:** ` ```python {copy=off file="Sel Colab" note="..."} `

| Atribut | Arti |
|---|---|
| `copy=on / off` | `off` = kode praktikum, diketik sendiri di Colab. `on` = contoh materi, boleh disalin. |
| `file="..."` | Label di kepala blok kode. Di modul ini selalu sel Colab, mis. `Sel Colab · Langkah 4`. |
| `note="..."` | Petunjuk posisi sel. |

**Komponen:** callout `> [!INFO]`, `> [!KONSEP]`, `> [!WARN]`, `> [!OK]`; `[[COBA JAWAB]]`; `[[CHECKLIST id=...]]`; `[[TANDAI SELESAI]]` otomatis di akhir tiap langkah Bagian B; `[[VISUAL: ...]]`.

**Widget `[[WIDGET: regresi-garis ...]]`:** garis regresi yang ujungnya bisa digeser, residual dan kotak e² tampil langsung, tombol "Pakai garis terbaik", centang outlier hari ke-3, dan klik untuk menambah titik. Data: contoh slide suhu vs cacat. Dipasang dua kali: di A3 (`metrics=sse`, tabel a, b, Σe, Σe²) dan di A4 (`metrics=all`, tabel MAE, MSE, RMSE, R²). Algoritmanya `src/lib/regresi.js`, divalidasi terhadap scikit-learn.

**Visual statis `[[VISUAL: ...]]`:** SVG inline di `content.html`, memakai token warna situs, ikut tema terang/gelap. Pemilik situs boleh mengganti dengan gambar sendiri.

**Bagian A sengaja lengkap.** Dipakai asisten sebagai pengayaan slide dosen kalau waktu cukup, dan supaya mahasiswa bisa membaca ulang sendiri. Contoh di Bagian A memakai data slide dosen (suhu ruangan vs jumlah cacat, 10 hari) dan versi outlier-nya dari file Excel pertemuan teori (hari ke-3: 6 → 14). Rumus a dan b ditulis dengan penyebut `n·Σx² − (Σx)²`.

**Data praktik:** `public/data/tiket-helpdesk.csv` (300 tiket; kolom ID, Antrean, Teknisi, Prioritas, Durasi). Dibuat `npm run data:csv` dari `src/lib/regresi-data.js`, seed 42. Hubungan yang ditanam: Durasi = 4,5 + 0,45·Antrean − 0,6·Teknisi + efek Prioritas (Rendah +2, Sedang 0, Tinggi −2) + noise N(0; 1,5), ditambah 9 tiket "menunggu vendor" (+8 sampai 16 jam) tanpa kolom penanda. Dimuat di Colab lewat `raw.githubusercontent.com` (repo publik).

**Notebook template:** `notebooks/regresi-praktik.ipynb`, dibuka lewat tombol "Open in Colab". Isinya judul langkah, instruksi singkat, dan sel `# TODO` berisi kerangka kode: bagian penting (nama kolom, label sumbu, fungsi inti seperti `fit`, `predict`, `coef_`, isi rumus) diganti `___` untuk diisi mahasiswa, sisanya (terutama kode grafik matplotlib) sudah tertulis. Kerangka harus cocok baris per baris dengan blok kode di modul. Kode lengkap hanya ada di modul.

**Asumsi tentang mahasiswa:** sudah bisa membuka Google Colab dan menjalankan sel, sudah kenal `pandas` dasar dan `matplotlib` (case Pengenalan Python, EDA). Sudah memakai scikit-learn di case K-Means, tapi belum untuk model supervised.

**Angka di modul** diambil dari menjalankan Kode Lengkap dengan scikit-learn 1.9.1, pandas 3.1.2, numpy 2.5.5 pada CSV di atas. Angka di Bagian A dihitung dari data slide (sama dengan file Excel pertemuan teori).

**Durasi:** 100 menit, dipandu (asisten membacakan di kelas). Bagian A ±30 menit, Bagian B ±65 menit, penutup ±5 menit.

---

## Hero

**Penambangan Data · Minggu 11 · Sub-CPMK 2.1**

# Menebak angka dari data: berapa jam tiket ini selesai?

Di case K-Means kamu menemukan kelompok di data yang tidak berlabel. Hari ini kamu memakai data yang **punya jawaban**: ratusan tiket helpdesk yang sudah selesai, lengkap dengan lama penyelesaiannya. Dari situ kamu melatih model regresi linier untuk menebak lama penyelesaian tiket baru, lalu mengukur seberapa jauh tebakannya meleset.

- **100 menit** · 1 sesi praktikum
- Output: **notebook Colab berisi model regresi linier sederhana dan berganda**, lengkap dengan evaluasi MAE, MSE, RMSE, R² di data uji dan prediksi tiket baru
- Bagian A bisa dibaca ulang kapan saja; semua contohnya bisa dihitung dengan kalkulator atau Excel

**Pahami dulu garisnya, baru ke kode**
Bagian A menjelaskan dari nol: apa itu garis regresi, bagaimana garis "terbaik" dicari, dan cara membaca setiap metrik. Contohnya memakai data slide kuliah (suhu ruangan vs jumlah barang cacat), jadi kamu bisa mencocokkannya dengan hitungan di kelas teori.

**Ketik sendiri di Colab**
Tombol Open in Colab membuka template berisi kerangka kode dengan bagian kosong `___`. Kode di modul ini tidak bisa disalin, karena tanganmu perlu terbiasa menulis `LinearRegression()`, `fit(...)`, dan `predict(...)` sendiri.

**Tandai progresmu**
Klik Tandai selesai di akhir tiap langkah. Progres tersimpan di browser kamu.

### Sebelum mulai

[[CHECKLIST id=pra]]
- [ ] Kamu punya akun Google dan sudah login di browser.
- [ ] Kamu bisa membuka Google Colab dan menjalankan satu sel (tekan Shift+Enter).
- [ ] Kamu masih ingat `df.head()`, `df.describe()`, dan `plt.scatter(...)` dari materi EDA.
- [ ] Koneksi internet stabil, karena data dimuat langsung dari internet.

---

## BAGIAN A · ±30 menit

## Apa itu regresi dan bagaimana mengukurnya

Bagian ini membangun pemahaman dari nol. Ikuti ceritanya, hitung contohnya, dan jawab pertanyaan latihannya sebelum pindah ke kode.

### A1 · Janji "selesai dalam satu hari kerja"
*±5 menit · Chips: supervised, regresi, target, fitur*

Bayangkan kamu magang di helpdesk TI kampus. Setiap kali ada masalah (Wi-Fi lab mati, akun e-learning terkunci, proyektor kelas rusak), dosen atau mahasiswa membuat **tiket**. Di halaman tiket tertulis janji: *"Tiket Anda akan selesai dalam 8 jam kerja."*

Masalahnya, janji itu sering meleset. Ada tiket yang selesai dalam 2 jam, ada yang baru beres keesokan harinya. Pelapor yang menunggu kesal, dan kepala helpdesk sering ditegur. Kepala helpdesk bertanya kepadamu:

*"Bisa tidak, begitu tiket masuk, kita langsung kasih perkiraan yang jujur? Misalnya 'tiket Anda diperkirakan selesai dalam ±5 jam'."*

Kamu membuka sistem tiket dan menemukan catatan **300 tiket yang sudah selesai**. Untuk setiap tiket tercatat: berapa tiket lain yang masih antre saat tiket itu masuk, berapa teknisi yang bertugas, prioritas tiketnya, dan **berapa jam sampai tiket itu selesai**.

Kolom terakhir itu penting. Di case K-Means, data pelanggan tidak punya kolom jawaban. Di sini, setiap tiket lama sudah punya "kunci jawaban": lama penyelesaiannya. Model bisa belajar dari pasangan *keadaan saat tiket masuk → lama penyelesaian*, lalu menebak lama penyelesaian tiket baru.

> [!KONSEP] **Regresi = menebak sebuah angka dari data yang sudah punya jawaban.**
> Kolom yang ditebak disebut **target** (di sini: Durasi). Kolom yang dipakai untuk menebak disebut **fitur** (Antrean, Teknisi, Prioritas). Karena model belajar dari data yang sudah ada jawabannya, regresi termasuk **supervised learning**, sama seperti klasifikasi.

[[VISUAL: tiga-pertanyaan — Tiga kartu berdampingan, masing-masing dengan ikon kecil dan satu pertanyaan tentang tiket helpdesk. Kartu 1 "Regresi": "Berapa jam tiket ini selesai?" → jawaban berupa angka (mis. 5,2 jam), garis lurus melewati titik-titik. Kartu 2 "Klasifikasi": "Apakah tiket ini akan melewati batas 8 jam?" → jawaban kategori (Ya / Tidak), dua kelompok titik dipisah garis batas. Kartu 3 "Clustering": "Jenis tiket apa saja yang sering muncul?" → tanpa jawaban di data, gerombolan titik dengan bentuk marker berbeda. Kartu 1 diberi penekanan sebagai topik hari ini.]]

Bedanya dengan materi lain:

| Jenis | Data latih punya jawaban? | Yang ditebak | Contoh di helpdesk |
|---|---|---|---|
| **Regresi** | Ya | Angka | Berapa jam tiket selesai? |
| Klasifikasi | Ya | Kategori | Apakah tiket akan melewati batas 8 jam? |
| Clustering | Tidak | Kelompok | Jenis tiket apa saja yang sering muncul? |

Regresi dipakai di banyak tempat: memperkirakan harga rumah dari luas dan lokasinya, jumlah pengunjung toko online besok, atau kebutuhan stok bulan depan.

[[COBA JAWAB]]
Mana yang termasuk masalah regresi? (a) Menebak harga laptop bekas dari umur dan spesifikasinya. (b) Menebak apakah sebuah email spam atau bukan. (c) Menebak jumlah pengunjung website kampus besok.
**Jawaban:** (a) dan (c) adalah **regresi**, karena yang ditebak berupa angka (rupiah, jumlah pengunjung). (b) adalah **klasifikasi**, karena jawabannya kategori (spam / bukan spam).

### A2 · Garis lurus ŷ = a + bx
*±5 menit · Chips: variabel bebas, variabel terikat, intercept, slope, ekstrapolasi*

Regresi linier menebak target dengan **garis lurus**. Kalau fiturnya hanya satu, namanya **regresi linier sederhana**:

```text {copy=on}
ŷ = a + b·x
```

| Simbol | Nama | Arti |
|---|---|---|
| `x` | variabel bebas (*independent*) | Fitur yang dipakai untuk menebak. Nilainya "diberikan". |
| `ŷ` | prediksi | Tebakan model untuk target. Dibaca "y topi". |
| `y` | variabel terikat (*dependent*) | Nilai target yang sebenarnya. Nilainya bergantung pada x. |
| `a` | intercept | Nilai ŷ saat x = 0. Titik garis memotong sumbu tegak. |
| `b` | slope / kemiringan | Perubahan ŷ setiap kali x naik 1 satuan. |

[[VISUAL: anatomi-garis — Bidang X-Y dengan garis lurus naik. Titik potong garis dengan sumbu tegak ditandai lingkaran berlabel "a (intercept): nilai ŷ saat x = 0". Di tengah garis ada segitiga siku-siku kecil: sisi mendatar berlabel "x naik 1", sisi tegak berlabel "ŷ naik b". Keterangan: "b positif = garis naik, b negatif = garis turun, b = 0 = garis datar".]]

Contoh dari slide kuliah: sebuah perusahaan menyimpan produk di gudang ber-AC dan mencatat rata-rata suhu ruangan (x, °C) serta jumlah produk cacat (y) selama 10 hari.

| Hari | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Suhu x (°C) | 24 | 22 | 21 | 20 | 22 | 19 | 20 | 23 | 24 | 25 |
| Cacat y | 10 | 5 | 6 | 3 | 6 | 4 | 5 | 9 | 11 | 13 |

Garis regresinya (cara menghitungnya di A3):

```text {copy=on}
ŷ = −27,02 + 1,56·x
```

- **b = 1,56:** setiap suhu naik 1 °C, jumlah cacat diperkirakan bertambah sekitar 1,56 barang. Inilah angka yang paling berguna untuk perusahaan.
- **a = −27,02:** tebakan jumlah cacat saat suhu 0 °C. Secara fisik tidak masuk akal (cacat tidak mungkin negatif). Wajar, karena 0 °C jauh dari data yang dipakai (19–25 °C). Intercept sering hanya berfungsi sebagai "penyangga" supaya garisnya berada di posisi yang tepat.

> [!WARN] **Hati-hati menebak di luar rentang data (ekstrapolasi).**
> Model hanya pernah melihat suhu 19–25 °C. Tebakan untuk 30 °C (ŷ ≈ 19,6 cacat) masih bisa dihitung, tapi tidak ada bukti bahwa hubungannya tetap lurus di sana. Mungkin pada 30 °C semua produk rusak, mungkin juga tidak bertambah lagi. Makin jauh dari rentang data, makin kecil kepercayaan kita pada tebakannya.

[[COBA JAWAB]]
Pakai garis ŷ = −27,02 + 1,56·x untuk menebak jumlah cacat pada suhu 22 °C. Di data, hari dengan suhu 22 °C (hari 2 dan 5) punya 5 dan 6 cacat. Apakah tebakannya tepat?
**Jawaban:** ŷ = −27,02 + 1,56 × 22 ≈ **7,3** cacat (dengan b yang tidak dibulatkan, 1,5556, hasilnya tepat 7,2). Tebakan itu lebih besar dari kedua nilai asli (5 dan 6). Garis regresi hampir tidak pernah tepat di setiap titik; selisihnya dibahas di A3.

### A3 · Residual dan least squares
*±6 menit · Chips: residual, least squares, asumsi, plot residual*

Selisih antara nilai asli dan tebakan disebut **residual** (atau error):

```text {copy=on}
e = y − ŷ
```

Residual positif berarti titiknya di atas garis (model menebak terlalu kecil). Residual negatif berarti titiknya di bawah garis (model menebak terlalu besar).

Ada banyak sekali garis yang bisa ditarik melewati titik-titik data. Garis mana yang "terbaik"? Regresi linier memakai metode **least squares (kuadrat terkecil)**: pilih a dan b yang membuat **jumlah kuadrat residual, Σe², sekecil mungkin**.

[[VISUAL: residual-kotak — Scatter 10 titik data suhu vs cacat dengan garis regresi. Dari setiap titik ditarik garis tegak putus-putus ke garis regresi, berlabel e. Untuk 3 titik dipilih, gambar kotak (persegi) dengan sisi sepanjang residualnya, menempel pada garis tegak itu. Keterangan: "Least squares mencari garis dengan total luas kotak paling kecil".]]

Kenapa dikuadratkan, bukan dijumlahkan langsung?

- Residual positif dan negatif **saling menghapus**. Untuk garis least squares, jumlah residual selalu tepat 0, jadi Σe tidak bisa membedakan garis yang bagus dari yang jelek.
- Kuadrat membuat semua nilai positif, dan dari situ a dan b bisa dihitung langsung dengan rumus.

Rumus yang dipakai di slide kuliah:

```text {copy=on}
b = [ n·Σxy − Σx·Σy ] / [ n·Σx² − (Σx)² ]
a = [ Σy·Σx² − Σx·Σxy ] / [ n·Σx² − (Σx)² ]
```

Ada bentuk lain yang hasilnya sama dan lebih mudah diingat:

```text {copy=on}
b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²
a = ȳ − b·x̄
```

x̄ dan ȳ adalah rata-rata x dan y. Bentuk kedua menunjukkan satu fakta penting: **garis regresi selalu melewati titik rata-rata (x̄, ȳ)**.

Dengan data suhu: n = 10, Σx = 220, Σy = 72, Σx² = 4.876, Σxy = 1.640, sehingga x̄ = 22 dan ȳ = 7,2.

| | Rumus slide | Rumus rata-rata |
|---|---|---|
| b | (10 × 1.640 − 220 × 72) / (10 × 4.876 − 220²) = 560 / 360 = **1,5556** | 56 / 36 = **1,5556** |
| a | (72 × 4.876 − 220 × 1.640) / 360 = −9.728 / 360 = **−27,02** | 7,2 − 1,5556 × 22 = **−27,02** |

Residual kesepuluh hari itu (dibulatkan): −0,31 · −2,20 · 0,36 · −1,09 · −1,20 · 1,47 · 0,91 · 0,24 · 0,69 · 1,13. Jumlahnya **0**, sesuai penjelasan di atas.

**Coba sendiri.** Garis di bawah dimulai datar di ȳ = 7,2, yaitu tebakan "rata-rata saja". Seret bulatan di kedua ujungnya sampai total luas kotak oranye sekecil mungkin, lalu bandingkan dengan tombol **Pakai garis terbaik**. Perhatikan juga baris Σe: garis datar di ȳ pun punya Σe = 0, padahal jelas bukan garis terbaik. Itulah sebabnya least squares memakai Σe², bukan Σe.

[[WIDGET: regresi-garis metrics=sse]]

**Kapan garis lurus layak dipakai?** Regresi linier punya beberapa asumsi. Tiga yang paling penting:

1. **Hubungannya memang lurus.** Pada nilai x tertentu, rata-rata y berubah mengikuti garis lurus. Ini dicek pertama kali lewat scatter plot, sebelum melatih model.
2. **Sebaran error sama di semua nilai x.** Titik-titik tidak makin melebar (atau menyempit) di satu sisi.
3. **Error menyebar normal di sekitar garis.** Kebanyakan residual kecil dan dekat 0, sedikit yang besar, dan tidak berat sebelah.

Cara praktis mengeceknya adalah **plot residual**: sumbu mendatar = prediksi, sumbu tegak = residual.

[[VISUAL: pola-residual — Tiga plot residual kecil berdampingan, masing-masing dengan garis putus-putus di residual = 0. (1) "Baik": titik tersebar acak dalam pita mendatar dengan lebar sama, diberi tanda centang. (2) "Hubungan tidak lurus": titik membentuk lengkung U, diberi tanda silang. (3) "Sebaran melebar": titik membentuk corong yang makin lebar ke kanan, diberi tanda silang.]]

> [!INFO] **Pola di plot residual = ada yang belum ditangkap model.**
> Kalau residualnya acak, garis lurus sudah menangkap pola utamanya. Kalau residualnya membentuk lengkung atau corong, model linier kurang cocok, atau ada fitur penting yang belum dimasukkan. Kamu akan membuat plot ini di Langkah 8.

[[COBA JAWAB]]
Hitung residual hari 1 (suhu 24 °C, cacat 10) dengan garis ŷ = −27,02 + 1,5556·x. Apa artinya tanda residual itu?
**Jawaban:** ŷ = −27,02 + 1,5556 × 24 ≈ 10,31, sehingga e = 10 − 10,31 = **−0,31**. Residual negatif: titiknya sedikit di bawah garis, jadi model menebak sedikit **terlalu besar** untuk hari itu.

### A4 · Mengukur performa: MAE, MSE, RMSE, R²
*±7 menit · Chips: MAE, MSE, RMSE, R², MAPE, MPE*

Setelah garis didapat, kita perlu satu angka yang menjawab "seberapa bagus tebakannya?". Semua metrik di bawah dibangun dari residual.

**MAE (Mean Absolute Error):** rata-rata besar residual, tanpa peduli tanda.

```text {copy=on}
MAE = (1/n) · Σ |y − ŷ|
```

**MSE (Mean Squared Error):** rata-rata kuadrat residual.

```text {copy=on}
MSE = (1/n) · Σ (y − ŷ)²
```

**RMSE (Root Mean Squared Error):** akar dari MSE, supaya satuannya kembali sama dengan target.

```text {copy=on}
RMSE = √MSE
```

[[VISUAL: mae-vs-mse — Dua panel berdampingan dengan titik dan garis regresi yang sama, termasuk satu titik yang jauh dari garis (outlier). Kiri "MAE": residual digambar sebagai garis tegak; garis outlier hanya sedikit lebih panjang dari yang lain. Kanan "MSE": residual digambar sebagai kotak; kotak outlier jauh lebih besar dari kotak lain. Keterangan: "Kuadrat membuat error besar jauh lebih berbobot".]]

Dengan data suhu, dan versi yang hari ke-3-nya diganti menjadi outlier (cacat 6 → 14, misalnya karena AC sempat mati):

| Metrik | Data slide | Hari 3 jadi outlier | Naik |
|---|---|---|---|
| MAE | 0,96 cacat | 1,73 cacat | ×1,8 |
| RMSE | 1,12 cacat | 2,72 cacat | ×2,4 |
| MSE | 1,25 cacat² | 7,40 cacat² | ×5,9 |

Cara membacanya:

- **MAE 0,96:** rata-rata tebakan meleset sekitar 1 barang. Paling mudah dijelaskan ke orang awam.
- **MSE 1,25:** satuannya "cacat kuadrat", jadi sulit dibaca langsung. MSE berguna untuk membandingkan model, dan karena itulah yang diminimalkan least squares.
- **RMSE 1,12:** kembali ke satuan barang. RMSE **selalu ≥ MAE**. Kalau RMSE jauh lebih besar dari MAE, berarti ada beberapa tebakan yang meleset jauh.
- **Satu outlier** menaikkan MSE hampir 6 kali, sedangkan MAE kurang dari 2 kali. MSE dan RMSE **peka terhadap outlier**. Tapi MSE yang besar tidak otomatis berarti banyak outlier: model yang meleset rata di semua titik juga punya MSE besar.

> [!WARN] **Jangan membandingkan MAE dengan MSE secara langsung.**
> Satuannya berbeda (barang vs barang²). Bandingkan MAE dengan RMSE, atau bandingkan metrik yang sama antara dua model.

**R² (koefisien determinasi):** seberapa jauh model lebih baik daripada tebakan paling malas, yaitu selalu menebak rata-rata ȳ.

```text {copy=on}
R² = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²
```

[[VISUAL: r2 — Dua panel dengan titik suhu vs cacat yang sama. Kiri "Tebak rata-rata saja": garis datar di ȳ = 7,2 dengan residual tegak ke garis itu, berlabel "Σ(y − ȳ)² = 99,6". Kanan "Garis regresi": residual tegak ke garis regresi yang jauh lebih pendek, berlabel "Σ(y − ŷ)² = 12,5". Di bawah: "R² = 1 − 12,5 / 99,6 = 0,87".]]

Untuk data suhu, menebak "7,2 cacat setiap hari" menghasilkan Σ(y − ȳ)² = 99,6, sedangkan garis regresi menghasilkan Σ(y − ŷ)² = 12,5. Jadi R² = 1 − 12,5 / 99,6 ≈ **0,87**: garis regresi menjelaskan sekitar **87% variasi** jumlah cacat. Dengan satu outlier, R² turun menjadi **0,46**.

| Nilai R² | Artinya |
|---|---|
| 1 | Semua titik tepat di garis. |
| Mendekati 0 | Model tidak lebih baik dari menebak rata-rata. |
| Negatif | Model **lebih buruk** dari menebak rata-rata. Bisa terjadi di data uji (A6). |

**Coba sendiri.** Widget di bawah memakai data yang sama dan menghitung MAE, MSE, RMSE, dan R² untuk garismu. Garis yang dimulai datar di ȳ punya R² = 0. Seret garisnya sampai R² negatif, lalu tekan **Pakai garis terbaik**. Setelah itu centang **Hari 3 jadi outlier**, tekan lagi tombolnya, dan cocokkan angkanya dengan tabel outlier di atas (MAE 1,73, RMSE 2,72, MSE 7,40, R² 0,46). Kotak milik outlier langsung terlihat paling besar.

[[WIDGET: regresi-garis metrics=all]]

> [!WARN] **R² tinggi tidak membuktikan sebab-akibat.**
> R² 0,87 berarti suhu dan jumlah cacat bergerak bersama, bukan bahwa suhu **menyebabkan** cacat. Bisa jadi ada faktor ketiga: hari panas mungkin juga hari yang lembap, atau hari gudang paling sibuk sehingga barang lebih sering dipindah. Untuk membuktikan sebab, perlu eksperimen (suhu diatur sengaja, faktor lain dijaga sama).

**Dua metrik lain di slide.** **MAPE** (*Mean Absolute Percentage Error*) adalah MAE versi persen: setiap |residual| dibagi nilai aslinya. **MPE** (*Mean Percentage Error*) sama dengan MAPE tapi tanpa nilai mutlak, jadi tandanya menunjukkan arah kesalahan.

```text {copy=on}
MAPE = (100% / n) · Σ |(y − ŷ) / y|
MPE  = (100% / n) · Σ (y − ŷ) / y
```

Untuk data suhu, MAPE = 18,2% dan MPE = −2,5%. Dengan residual y − ŷ, **MPE negatif berarti model rata-rata menebak terlalu besar** (overestimate), dan MPE positif berarti terlalu kecil (underestimate).

> [!INFO] **MAPE membengkak saat nilai asli kecil.**
> Di data suhu, hari 4 (3 cacat) meleset 1,09 barang, tapi itu sudah 36%. Kalau ada nilai asli 0, MAPE tidak bisa dihitung sama sekali. Di praktik nanti kita memakai MAE, MSE, RMSE, dan R².

[[COBA JAWAB]]
Model A punya MAE 1,0 jam dan RMSE 1,1 jam. Model B punya MAE 1,0 jam dan RMSE 2,5 jam. Apa beda pola kesalahan keduanya?
**Jawaban:** Rata-rata meleset keduanya sama, 1 jam. Di model A, RMSE hampir sama dengan MAE, jadi kesalahannya kira-kira sama besar di semua tiket. Di model B, RMSE jauh lebih besar, jadi kebanyakan kesalahannya kecil tapi ada **beberapa tiket yang meleset sangat jauh**, karena kuadrat memberi bobot besar pada kesalahan besar.

### A5 · Regresi linier berganda dan fitur kategorik
*±4 menit · Chips: multiple linear regression, koefisien, dummy*

Lama penyelesaian tiket tidak hanya bergantung pada antrean. Jumlah teknisi yang bertugas dan prioritas tiket juga berpengaruh. Kalau fiturnya lebih dari satu, namanya **regresi linier berganda** (*multiple linear regression*):

```text {copy=on}
ŷ = a + b₁·x₁ + b₂·x₂ + … + bₖ·xₖ
```

Setiap fitur punya koefisien b sendiri. Cara membacanya: **bᵢ = perubahan ŷ kalau xᵢ naik 1, sementara fitur lain tetap**. Misalnya model menghasilkan

```text {copy=on}
Durasi = 7 + 0,5·Antrean − 0,7·Teknisi
```

Artinya: dengan jumlah teknisi yang sama, setiap tambahan 1 tiket di antrean menambah sekitar 0,5 jam. Dengan antrean yang sama, setiap tambahan 1 teknisi mengurangi sekitar 0,7 jam.

**Bagaimana dengan Prioritas, yang isinya teks (Rendah, Sedang, Tinggi)?** Model hanya bisa mengalikan angka, jadi kolom kategorik diubah menjadi kolom-kolom 0/1 yang disebut **dummy variable**.

[[VISUAL: dummy — Kiri: tabel 3 baris dengan satu kolom "Prioritas" berisi Rendah, Sedang, Tinggi. Panah berlabel "get_dummies(drop_first=True)". Kanan: tabel 3 baris dengan dua kolom "Prioritas_Sedang" dan "Prioritas_Tinggi": Rendah → 0, 0; Sedang → 1, 0; Tinggi → 0, 1. Baris Rendah diberi catatan "kategori acuan: kedua kolom 0".]]

- Cukup **dua** kolom untuk tiga kategori. Kalau Prioritas_Sedang = 0 dan Prioritas_Tinggi = 0, tiketnya pasti Rendah. Kategori yang tidak punya kolom sendiri disebut **kategori acuan**.
- Koefisien Prioritas_Tinggi dibaca **dibanding Rendah**. Misalnya −4 berarti tiket Tinggi diperkirakan selesai 4 jam lebih cepat daripada tiket Rendah dengan antrean dan jumlah teknisi yang sama.

> [!INFO] **Kenapa tidak diganti angka 1, 2, 3 saja?**
> Angka 1, 2, 3 memaksa model menganggap jarak Rendah ke Sedang sama persis dengan Sedang ke Tinggi, dan efeknya harus searah. Dummy membiarkan setiap kategori punya efeknya sendiri. Kamu bisa membandingkan keduanya di Tantangan tambahan.

[[COBA JAWAB]]
Model: Durasi = 7 + 0,5·Antrean − 0,7·Teknisi − 2·Prioritas_Sedang − 4·Prioritas_Tinggi. Berapa perkiraan durasi tiket dengan antrean 10, teknisi 4, prioritas Sedang?
**Jawaban:** 7 + 0,5 × 10 − 0,7 × 4 − 2 × 1 − 4 × 0 = 7 + 5 − 2,8 − 2 = **7,2 jam**.

### A6 · Data latih dan data uji
*±3 menit · Chips: train/test split, generalisasi, overfitting*

Tujuan model adalah menebak tiket **baru** yang belum pernah dilihatnya. Kalau model dinilai dengan data yang sama yang dipakai untuk melatihnya, nilainya bisa terlalu bagus, seperti ujian yang soalnya persis sama dengan soal latihan.

Karena itu data dibagi dua:

[[VISUAL: split — Satu batang horizontal berisi 300 kotak kecil (tiket) yang diacak, lalu dibelah: 80% kiri berlabel "Data latih (240 tiket): dipakai untuk mencari a dan b", 20% kanan berlabel "Data uji (60 tiket): disimpan, hanya untuk menilai". Panah dari data latih ke ikon model, lalu dari model ke data uji berlabel "MAE, RMSE, R² dihitung di sini".]]

- **Data latih** (biasanya 70–80%): dipakai `fit` untuk mencari koefisien.
- **Data uji** (20–30%): tidak boleh disentuh saat melatih. Hanya dipakai untuk menghitung metrik.

> [!KONSEP] **Metrik yang dilaporkan adalah metrik di data uji.**
> Hanya data uji yang mewakili tiket masa depan. Kalau metrik latih jauh lebih bagus daripada metrik uji, model terlalu "menghafal" data latih. Gejala ini disebut **overfitting**, dan dibahas lebih dalam di materi validasi model.

[[COBA JAWAB]]
Sebuah model punya R² 0,95 di data latih tapi hanya 0,40 di data uji. Angka mana yang kamu laporkan ke kepala helpdesk, dan apa artinya?
**Jawaban:** Laporkan **0,40**, karena itulah gambaran performa pada tiket baru. Selisih yang besar menunjukkan model terlalu menyesuaikan diri dengan data latih (overfitting), sehingga tebakannya untuk tiket baru jauh kurang bagus daripada yang terlihat di data latih.

---

## BAGIAN B · ±65 menit

## Memprediksi lama penyelesaian tiket di Google Colab

Sekarang kamu mengerjakan permintaan kepala helpdesk di cerita A1, memakai data 300 tiket yang sudah selesai. Ikuti langkahnya bersama-sama, dan lengkapi kode di setiap sel template.

> [!INFO] **Angka di layarmu boleh sedikit berbeda.**
> Angka di modul ini dihasilkan scikit-learn 1.9.1. Versi di Colab bisa berbeda, sehingga desimal terakhir bisa berbeda. Yang penting polanya sama.

### Langkah 1 · Checkpoint: buka template dan simpan salinannya
*±5 menit · Chips: Open in Colab, Save a copy in Drive*

Template notebook berisi judul setiap langkah dan sel bertanda `# TODO` berisi kerangka kode. Ganti setiap `___` dengan kode dari modul. Kode grafik yang panjang sudah tertulis, jadi kamu cukup mengisi bagian pentingnya. Kalau kamu lupa menyimpan salinannya, semua yang kamu ketik akan hilang saat tab ditutup.

[[CHECKLIST id=cek-awal]]
- [ ] Klik tombol **Open in Colab**. Notebook "Praktik Regresi Linier · Tiket Helpdesk" terbuka.
- [ ] Pilih menu **File → Save a copy in Drive**. Tab baru terbuka dengan judul diawali "Copy of". Kerjakan di tab ini.
- [ ] Jalankan sel pertama (sel judul tidak perlu dijalankan). Tidak ada pesan error berwarna merah.

**Hasil yang seharusnya terlihat:** salinan notebook di Google Drive-mu, siap diisi.

### Langkah 2 · Muat data tiket
*±5 menit · Chips: pandas, read_csv, value_counts*

Data diambil langsung dari internet, jadi kamu tidak perlu mengunggah file apa pun.

```python {copy=off file="Sel Colab · Langkah 2"}
import pandas as pd

URL = "https://raw.githubusercontent.com/reshameir/modul-praktis-data-mining/main/public/data/tiket-helpdesk.csv"
df = pd.read_csv(URL)
df.head()
```

| Baris | Fungsinya |
|---|---|
| `URL = "..."` | Alamat file CSV. Disimpan di variabel supaya mudah diganti. |
| `pd.read_csv(URL)` | Membaca CSV menjadi tabel (DataFrame) bernama `df`. |
| `df.head()` | Menampilkan 5 baris pertama untuk mengecek isinya. |

Lalu lihat ringkasan angkanya dan isi kolom Prioritas:

```python {copy=off file="Sel Colab · Langkah 2" note="Sel baru di bawahnya"}
df.describe().round(1)
```

```python {copy=off file="Sel Colab · Langkah 2" note="Sel baru di bawahnya"}
df["Prioritas"].value_counts()
```

| Kolom | Isi |
|---|---|
| `Antrean` | Jumlah tiket lain yang masih terbuka saat tiket ini masuk. |
| `Teknisi` | Jumlah teknisi yang bertugas pada shift itu (2–6 orang). |
| `Prioritas` | Rendah, Sedang, atau Tinggi. Kolom teks, jadi tidak muncul di `describe`. |
| `Durasi` | **Target:** lama dari tiket masuk sampai selesai, dalam jam. |

**Hasil yang seharusnya terlihat:** `count` = 300 untuk Antrean, Teknisi, dan Durasi. Rata-rata Durasi **8,0 jam**, tapi rentangnya 0,3 sampai 25,6 jam: janji "8 jam" memang sering meleset. Prioritas terdiri dari 119 Sedang, 115 Rendah, dan 66 Tinggi.

### Langkah 3 · Lihat hubungan tiap fitur dengan durasi
*±7 menit · Chips: scatter plot, boxplot, korelasi*

Sebelum melatih model, cek dulu apakah hubungannya memang lurus (asumsi 1 di A3). Untuk fitur angka pakai scatter plot, untuk fitur kategorik pakai boxplot.

```python {copy=off file="Sel Colab · Langkah 3"}
import matplotlib.pyplot as plt

fig, ax = plt.subplots(1, 3, figsize=(14, 4))

ax[0].scatter(df["Antrean"], df["Durasi"], s=12, alpha=0.6)
ax[0].set_xlabel("Antrean (tiket)")
ax[0].set_ylabel("Durasi (jam)")

ax[1].scatter(df["Teknisi"], df["Durasi"], s=12, alpha=0.6)
ax[1].set_xlabel("Teknisi bertugas (orang)")

urutan = ["Rendah", "Sedang", "Tinggi"]
ax[2].boxplot([df.loc[df["Prioritas"] == p, "Durasi"] for p in urutan])
ax[2].set_xticks([1, 2, 3], urutan)
ax[2].set_xlabel("Prioritas")

plt.tight_layout()
plt.show()
```

| Baris | Fungsinya |
|---|---|
| `plt.subplots(1, 3, ...)` | Membuat 3 grafik berdampingan: `ax[0]`, `ax[1]`, `ax[2]`. |
| `ax[0].scatter(...)` | Scatter Antrean vs Durasi. `alpha=0.6` membuat titik yang bertumpuk tetap terlihat. |
| `df.loc[df["Prioritas"] == p, "Durasi"]` | Ambil Durasi untuk satu prioritas saja. |
| `ax[2].boxplot([...])` | Satu kotak per prioritas: garis tengah = median, kotak = 50% data di tengah. |
| `set_xticks([1, 2, 3], urutan)` | Memberi nama Rendah, Sedang, Tinggi di bawah kotak. |

Lalu lihat korelasi antar kolom angka:

```python {copy=off file="Sel Colab · Langkah 3" note="Sel baru di bawahnya"}
df[["Antrean", "Teknisi", "Durasi"]].corr().round(2)
```

**Hasil yang seharusnya terlihat:**
- Scatter Antrean naik dari kiri bawah ke kanan atas: makin panjang antrean, makin lama tiket selesai. Korelasinya **0,62**.
- Teknisi menunjukkan kecenderungan turun yang lemah (korelasi **−0,25**).
- Boxplot: median Rendah paling tinggi dan Tinggi paling rendah. Tiket prioritas tinggi didahulukan.
- Ada beberapa titik yang jauh di atas gerombolan (durasi 16–26 jam). Ingat titik-titik ini untuk Langkah 5 dan 8.

### Langkah 4 · Regresi linier sederhana
*±8 menit · Chips: LinearRegression, fit, intercept_, coef_*

Mulai dari satu fitur yang paling kuat: Antrean. Di langkah ini model dilatih dengan **semua** data, sama seperti hitungan di Excel.

```python {copy=off file="Sel Colab · Langkah 4"}
from sklearn.linear_model import LinearRegression

X1 = df[["Antrean"]]
y = df["Durasi"]

model = LinearRegression()
model.fit(X1, y)

print("a (intercept):", round(model.intercept_, 3))
print("b (slope)    :", round(model.coef_[0], 3))
```

| Baris | Fungsinya |
|---|---|
| `df[["Antrean"]]` | Fitur. **Dua pasang kurung siku** menghasilkan tabel (2D), karena scikit-learn selalu meminta fitur dalam bentuk tabel, walaupun kolomnya hanya satu. |
| `df["Durasi"]` | Target. Satu pasang kurung siku: satu kolom (1D). |
| `LinearRegression()` | Model regresi linier dengan metode least squares (A3). |
| `model.fit(X1, y)` | Mencari a dan b terbaik dari data. |
| `model.intercept_` | Nilai a. |
| `model.coef_[0]` | Nilai b. `coef_` berupa daftar karena model bisa punya banyak fitur. |

Gambar garisnya di atas scatter:

```python {copy=off file="Sel Colab · Langkah 4" note="Sel baru di bawahnya"}
plt.scatter(df["Antrean"], y, s=12, alpha=0.6, label="Tiket")
garis_x = pd.DataFrame({"Antrean": [0, 30]})
plt.plot(garis_x["Antrean"], model.predict(garis_x), color="red", label="Garis regresi")
plt.xlabel("Antrean (tiket)")
plt.ylabel("Durasi (jam)")
plt.legend()
plt.show()
```

| Baris | Fungsinya |
|---|---|
| `garis_x = pd.DataFrame(...)` | Dua nilai antrean (0 dan 30) untuk ujung kiri dan kanan garis. Dibuat sebagai tabel dengan nama kolom yang sama seperti saat `fit`. |
| `model.predict(garis_x)` | Menghitung ŷ = a + b·x untuk kedua nilai itu. |
| `plt.plot(...)` | Menggambar garis lurus di antara kedua titik. |

Terakhir, buktikan bahwa scikit-learn memakai rumus yang sama dengan A3:

```python {copy=off file="Sel Colab · Langkah 4" note="Sel baru di bawahnya"}
x = df["Antrean"]
b = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
a = y.mean() - b * x.mean()
print("Rumus A3 → a =", round(a, 3), " b =", round(b, 3))
```

**Hasil yang seharusnya terlihat:** a = **2,608** dan b = **0,449**, baik dari scikit-learn maupun dari rumus A3. Artinya setiap tambahan 1 tiket di antrean menambah sekitar 0,45 jam (±27 menit). Garis merah naik melewati tengah gerombolan titik.

[[COBA JAWAB]]
Dengan a = 2,608 dan b = 0,449, berapa perkiraan durasi tiket yang masuk saat antrean 10 tiket?
**Jawaban:** ŷ = 2,608 + 0,449 × 10 ≈ **7,1 jam**.

### Langkah 5 · Ukur performa: MAE, MSE, RMSE, R²
*±7 menit · Chips: mean_absolute_error, mean_squared_error, r2_score*

Buat satu fungsi yang menghitung keempat metrik dari A4, supaya bisa dipakai ulang di langkah berikutnya.

```python {copy=off file="Sel Colab · Langkah 5"}
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

def evaluasi(y_asli, y_pred):
    mse = mean_squared_error(y_asli, y_pred)
    return pd.Series({
        "MAE": mean_absolute_error(y_asli, y_pred),
        "MSE": mse,
        "RMSE": np.sqrt(mse),
        "R2": r2_score(y_asli, y_pred),
    }).round(3)

y_pred = model.predict(X1)
evaluasi(y, y_pred)
```

| Baris | Fungsinya |
|---|---|
| `def evaluasi(y_asli, y_pred):` | Fungsi buatan sendiri: masukkan nilai asli dan prediksi, keluar empat metrik. |
| `mean_absolute_error`, `mean_squared_error`, `r2_score` | Rumus MAE, MSE, dan R² dari A4, sudah disediakan scikit-learn. |
| `np.sqrt(mse)` | RMSE = akar MSE. |
| `pd.Series({...}).round(3)` | Menampilkan hasilnya sebagai daftar rapi dengan 3 desimal. |
| `model.predict(X1)` | Prediksi durasi untuk setiap tiket. |

**Hasil yang seharusnya terlihat:**

| MAE | MSE | RMSE | R² |
|---|---|---|---|
| 2,099 | 9,517 | 3,085 | 0,389 |

Cara membacanya: rata-rata tebakan meleset sekitar **2,1 jam**. RMSE (3,1) jauh di atas MAE, tanda ada beberapa tiket yang meleset sangat jauh, yaitu titik-titik tinggi di Langkah 3. R² 0,389 berarti antrean saja baru menjelaskan sekitar 39% variasi durasi. Masih banyak yang belum ditangkap.

### Langkah 6 · Pisahkan data latih dan data uji
*±7 menit · Chips: train_test_split, test_size, random_state*

Langkah 4–5 melatih **dan** menilai model dengan data yang sama. Sesuai A6, sekarang sisihkan 20% tiket sebagai data uji.

```python {copy=off file="Sel Colab · Langkah 6"}
from sklearn.model_selection import train_test_split

X1_latih, X1_uji, y_latih, y_uji = train_test_split(X1, y, test_size=0.2, random_state=42)
print("Latih:", len(X1_latih), "tiket · Uji:", len(X1_uji), "tiket")

model_sederhana = LinearRegression()
model_sederhana.fit(X1_latih, y_latih)

pd.DataFrame({
    "Latih": evaluasi(y_latih, model_sederhana.predict(X1_latih)),
    "Uji": evaluasi(y_uji, model_sederhana.predict(X1_uji)),
})
```

| Baris | Fungsinya |
|---|---|
| `train_test_split(X1, y, ...)` | Mengacak baris lalu membaginya menjadi empat bagian: fitur latih, fitur uji, target latih, target uji. |
| `test_size=0.2` | 20% untuk data uji (60 tiket). |
| `random_state=42` | Pengacakan yang sama setiap kali dijalankan, jadi hasilmu sama dengan modul. |
| `model_sederhana.fit(X1_latih, y_latih)` | Melatih **hanya** dengan data latih. |
| `pd.DataFrame({"Latih": ..., "Uji": ...})` | Tabel metrik berdampingan untuk data latih dan data uji. |

**Hasil yang seharusnya terlihat:** Latih 240 tiket, Uji 60 tiket, dan tabel:

| | Latih | Uji |
|---|---|---|
| MAE | 2,086 | 2,268 |
| MSE | 9,682 | 8,947 |
| RMSE | 3,112 | 2,991 |
| R² | 0,391 | **0,350** |

Di data uji, MAE lebih besar dan R² lebih kecil: model sedikit lebih buruk saat menghadapi tiket yang belum pernah dilihatnya. Angka inilah yang dilaporkan, yaitu **R² uji 0,350**.

> [!INFO] **Kenapa MSE uji justru lebih kecil?**
> Data uji hanya 60 tiket, dan kebetulan berisi lebih sedikit tiket yang durasinya sangat panjang. MSE sangat peka terhadap tiket-tiket itu (A4), jadi bisa turun walaupun MAE naik. Untuk model linier sederhana, selisih latih dan uji memang biasanya kecil. Selisihnya jauh lebih besar pada model yang lebih rumit, seperti Decision Tree. Kebiasaan menilai di data uji tetap wajib, berapa pun selisihnya.

### Langkah 7 · Regresi linier berganda
*±8 menit · Chips: get_dummies, drop_first, coef_*

Tambahkan Teknisi dan Prioritas. Prioritas diubah dulu menjadi dummy (A5).

```python {copy=off file="Sel Colab · Langkah 7"}
X = pd.get_dummies(df[["Antrean", "Teknisi", "Prioritas"]], columns=["Prioritas"], drop_first=True, dtype=int)
X.head()
```

| Baris | Fungsinya |
|---|---|
| `df[["Antrean", "Teknisi", "Prioritas"]]` | Tiga kolom fitur. |
| `pd.get_dummies(..., columns=["Prioritas"])` | Mengubah kolom Prioritas menjadi kolom-kolom 0/1. |
| `drop_first=True` | Membuang kolom kategori pertama (Rendah) sehingga Rendah menjadi kategori acuan. |
| `dtype=int` | Isi kolom dummy berupa 0 dan 1, bukan True dan False. |

Bagi data dengan cara yang sama, lalu latih model:

```python {copy=off file="Sel Colab · Langkah 7" note="Sel baru di bawahnya"}
X_latih, X_uji, y_latih, y_uji = train_test_split(X, y, test_size=0.2, random_state=42)

model_berganda = LinearRegression()
model_berganda.fit(X_latih, y_latih)

print("Intercept:", round(model_berganda.intercept_, 3))
pd.Series(model_berganda.coef_, index=X.columns).round(3)
```

| Baris | Fungsinya |
|---|---|
| `train_test_split(X, y, test_size=0.2, random_state=42)` | Jumlah baris dan `random_state` sama dengan Langkah 6, jadi **tiket ujinya juga sama**. Perbandingan di Langkah 8 jadi adil. |
| `model_berganda.fit(X_latih, y_latih)` | Mencari satu intercept dan satu koefisien untuk setiap kolom di `X`. |
| `pd.Series(model_berganda.coef_, index=X.columns)` | Memasangkan setiap koefisien dengan nama kolomnya. |

**Hasil yang seharusnya terlihat:** `X.head()` berisi kolom Antrean, Teknisi, Prioritas_Sedang, Prioritas_Tinggi. Model yang didapat:

```text {copy=on}
Durasi = 7,289 + 0,459·Antrean − 0,734·Teknisi − 2,097·Prioritas_Sedang − 4,386·Prioritas_Tinggi
```

| Koefisien | Cara membacanya (fitur lain tetap) |
|---|---|
| Antrean +0,459 | Setiap tambahan 1 tiket di antrean menambah ±0,46 jam. |
| Teknisi −0,734 | Setiap tambahan 1 teknisi bertugas mengurangi ±0,73 jam. |
| Prioritas_Sedang −2,097 | Tiket Sedang ±2,1 jam lebih cepat daripada tiket Rendah. |
| Prioritas_Tinggi −4,386 | Tiket Tinggi ±4,4 jam lebih cepat daripada tiket Rendah. |

### Langkah 8 · Bandingkan model sederhana dan berganda
*±7 menit · Chips: perbandingan model, aktual vs prediksi, plot residual*

Bandingkan kedua model pada data uji yang sama.

```python {copy=off file="Sel Colab · Langkah 8"}
pred_sederhana = model_sederhana.predict(X1_uji)
pred_berganda = model_berganda.predict(X_uji)

pd.DataFrame({
    "Sederhana": evaluasi(y_uji, pred_sederhana),
    "Berganda": evaluasi(y_uji, pred_berganda),
})
```

**Hasil yang seharusnya terlihat:**

| | Sederhana | Berganda |
|---|---|---|
| MAE | 2,268 | **1,355** |
| MSE | 8,947 | **4,357** |
| RMSE | 2,991 | **2,087** |
| R² | 0,350 | **0,683** |

Dengan tiga fitur, rata-rata tebakan meleset turun dari 2,3 jam menjadi 1,4 jam, dan R² hampir dua kali lipat.

Sekarang lihat kesalahannya secara visual, dengan dua grafik: aktual vs prediksi, dan plot residual (A3).

```python {copy=off file="Sel Colab · Langkah 8" note="Sel baru di bawahnya"}
residual = y_uji - pred_berganda

fig, ax = plt.subplots(1, 2, figsize=(12, 4.5))

ax[0].scatter(y_uji, pred_berganda, s=15)
ax[0].plot([0, 26], [0, 26], "r--", label="Prediksi = asli")
ax[0].set_xlabel("Durasi asli (jam)")
ax[0].set_ylabel("Durasi prediksi (jam)")
ax[0].set_title("Aktual vs prediksi (berganda)")
ax[0].legend()

ax[1].scatter(pred_berganda, residual, s=15)
ax[1].axhline(0, color="red", linestyle="--")
ax[1].set_xlabel("Durasi prediksi (jam)")
ax[1].set_ylabel("Residual (jam)")
ax[1].set_title("Plot residual (berganda)")

plt.tight_layout()
plt.show()
```

| Baris | Fungsinya |
|---|---|
| `residual = y_uji - pred_berganda` | e = y − ŷ untuk setiap tiket uji. |
| `ax[0].plot([0, 26], [0, 26], "r--")` | Garis diagonal: titik yang tepat di garis ini ditebak sempurna. |
| `ax[1].axhline(0, ...)` | Garis residual = 0 di plot residual. |

**Hasil yang seharusnya terlihat:**
- Kiri: kebanyakan titik dekat garis diagonal. Satu titik jauh di kanan bawah: tiket yang aslinya 16,4 jam tapi ditebak sekitar 4,9 jam.
- Kanan: kebanyakan residual tersebar acak antara −4 dan +3 jam tanpa lengkung atau corong, jadi asumsi regresi linier cukup terpenuhi. Satu titik menyendiri di atas (residual ±11,5 jam): tiket yang sama.

> [!OK] **Satu tiket itulah penyebab RMSE (2,09) jauh di atas MAE (1,36).**
> Tiket semacam ini biasanya menunggu sesuatu dari luar helpdesk, misalnya suku cadang atau lisensi dari vendor. Fitur kita tidak memuat informasi itu, jadi model tidak mungkin menebaknya. Ini contoh nyata kalimat di A4: RMSE yang jauh di atas MAE berarti ada beberapa tebakan yang meleset sangat jauh.

### Langkah 9 · Pakai model untuk tiket baru
*±6 menit · Chips: predict, interpretasi*

Inilah jawaban untuk kepala helpdesk. Misalkan ada tiga tiket baru yang masuk:

```python {copy=off file="Sel Colab · Langkah 9"}
tiket_baru = pd.DataFrame({
    "Antrean": [20, 20, 5],
    "Teknisi": [3, 3, 5],
    "Prioritas_Sedang": [0, 0, 1],
    "Prioritas_Tinggi": [1, 0, 0],
})
tiket_baru["Perkiraan Durasi"] = model_berganda.predict(tiket_baru).round(1)
tiket_baru
```

| Baris | Fungsinya |
|---|---|
| `pd.DataFrame({...})` | Tiga tiket baru. Nama dan urutan kolom harus **sama persis** dengan `X` di Langkah 7. |
| `"Prioritas_Sedang": [0, 0, 1]`, `"Prioritas_Tinggi": [1, 0, 0]` | Tiket 1 Tinggi, tiket 2 Rendah (kedua kolom 0), tiket 3 Sedang. |
| `model_berganda.predict(tiket_baru)` | Perkiraan durasi setiap tiket. Dihitung sebelum kolom baru ditambahkan. |

**Hasil yang seharusnya terlihat:**

| Antrean | Teknisi | Prioritas | Perkiraan Durasi |
|---|---|---|---|
| 20 | 3 | Tinggi | 9,9 jam |
| 20 | 3 | Rendah | 14,3 jam |
| 5 | 5 | Sedang | 3,8 jam |

Tiket 1 dan 2 sama persis kecuali prioritasnya, dan selisihnya 4,4 jam, sama dengan koefisien Prioritas_Tinggi. Saat antrean panjang dan teknisi sedikit, bahkan tiket prioritas tinggi diperkirakan melewati janji 8 jam. Helpdesk bisa memberi perkiraan yang jujur, atau menambah teknisi pada jam sibuk.

**Coba:** ubah Teknisi tiket pertama dari 3 menjadi 5, lalu jalankan ulang. Perkiraannya turun sekitar 2 × 0,734 ≈ 1,5 jam, menjadi ±8,4 jam.

> [!WARN] **Model hanya bisa dipercaya di dalam rentang datanya.**
> Antrean di data latih berkisar 0–29 tiket dan Teknisi 2–6 orang. Tebakan untuk antrean 60 atau 10 teknisi adalah ekstrapolasi (A2): angkanya tetap keluar, tapi tidak ada data yang mendukungnya.

### Langkah 10 · Self-check sebelum selesai
*±5 menit*

[[CHECKLIST id=self-check]]
- [ ] Notebook tersimpan di Drive (judul tab diawali "Copy of", bukan versi asli dari GitHub).
- [ ] Semua sel bisa dijalankan berurutan dari atas tanpa error (menu **Runtime → Run all**).
- [ ] Ada scatter plot fitur, garis regresi sederhana, dan grafik aktual vs prediksi + plot residual.
- [ ] Kamu bisa menyebutkan R² **uji** model sederhana dan model berganda, dan model mana yang lebih baik.
- [ ] Kamu bisa menjelaskan arti koefisien Teknisi dengan satu kalimat.

---

## Checklist akhir sesi

[[CHECKLIST id=akhir]]
- [ ] Aku bisa menjelaskan beda regresi, klasifikasi, dan clustering.
- [ ] Aku bisa membaca a dan b pada garis ŷ = a + bx, dan tahu bahaya ekstrapolasi.
- [ ] Aku tahu apa itu residual dan kenapa least squares memakai kuadrat.
- [ ] Aku bisa membaca MAE, MSE, RMSE, dan R², dan tahu kenapa RMSE peka terhadap outlier.
- [ ] Aku bisa mengubah fitur kategorik menjadi dummy dan membaca koefisiennya.
- [ ] Aku tahu kenapa metrik harus dihitung di data uji.

Kalau semua tercentang, kamu sudah punya alur lengkap regresi linier, dari scatter plot sampai perkiraan untuk tiket baru.

## Tantangan tambahan (opsional)

1. **Buang outlier.** Tampilkan 10 tiket dengan residual terbesar dari model berganda: `(y - model_berganda.predict(X)).abs().sort_values(ascending=False).head(10)`. Buang tiket yang residualnya lebih dari 8 jam dari `df`, lalu ulangi Langkah 7–8. Bagaimana MAE, RMSE, dan R² berubah? Apakah membuang data seperti ini selalu boleh?
2. **Prioritas sebagai angka.** Ganti dummy dengan satu kolom angka: `df["Prioritas"].map({"Rendah": 1, "Sedang": 2, "Tinggi": 3})`. Latih ulang dan bandingkan metrik ujinya dengan model berganda. Hubungkan dengan A5.
3. **Fitur mana yang paling berguna?** Latih model tanpa Teknisi (hanya Antrean dan Prioritas). Berapa R² ujinya? Bandingkan dengan model sederhana dan model berganda.

## Troubleshooting

| Masalah | Kemungkinan penyebab dan solusi |
|---|---|
| `HTTPError` atau `URLError` saat `read_csv` | Koneksi internet putus atau URL salah ketik. Periksa URL huruf demi huruf, terutama bagian `raw.githubusercontent.com`, lalu jalankan ulang sel. |
| Metrik terlihat bagus, tapi dihitung dengan `X_latih` / `y_latih` | Itu metrik data latih, dan terlalu optimistis. Yang dilaporkan adalah hasil `evaluasi(y_uji, model.predict(X_uji))` (A6, Langkah 6). |
| Bingung MSE jauh lebih besar dari MAE | Wajar. Satuan MSE adalah jam², jadi tidak bisa dibandingkan langsung dengan MAE. Bandingkan MAE dengan **RMSE**, atau bandingkan metrik yang sama antar model (A4). |
| R² di data uji negatif | Model lebih buruk daripada menebak rata-rata saja. Biasanya karena data uji sangat sedikit, fiturnya salah, atau model dilatih dengan kolom yang keliru. Cek ulang `X` dan pembagian datanya. |
| `ValueError: The feature names should match those that were passed during fit` | Nama atau urutan kolom `tiket_baru` berbeda dengan `X`. Samakan dengan `X.columns` (Langkah 9). |
| `NameError: name '___' is not defined` atau `AttributeError: ... has no attribute '___'` | Masih ada `___` di sel itu yang belum diganti. Cari `___` di sel tersebut, ganti dengan kode dari modul, lalu jalankan ulang sel. |
| `NameError: name 'evaluasi' is not defined` (atau `model_sederhana`, `X_uji`) | Sel sebelumnya belum dijalankan, atau runtime ter-reset. Jalankan ulang dari atas dengan **Runtime → Run all**. |
| Semua yang diketik hilang setelah tab ditutup | Kamu mengetik di notebook asli dari GitHub, bukan salinan. Selalu **File → Save a copy in Drive** di awal (Langkah 1). |
| Angka sedikit berbeda dari modul | Versi scikit-learn atau pandas berbeda. Selama `random_state=42` dipakai, polanya harus sama. |

## Kode lengkap

Gabungan semua langkah, untuk membandingkan dengan notebook-mu. Di Colab, setiap bagian bertanda `# Langkah` adalah sel tersendiri.

```python {copy=off file="Kode lengkap · praktik regresi linier"}
# Langkah 2 · Muat data tiket
import pandas as pd

URL = "https://raw.githubusercontent.com/reshameir/modul-praktis-data-mining/main/public/data/tiket-helpdesk.csv"
df = pd.read_csv(URL)
df.head()

df.describe().round(1)

df["Prioritas"].value_counts()

# Langkah 3 · Lihat hubungan tiap fitur dengan durasi
import matplotlib.pyplot as plt

fig, ax = plt.subplots(1, 3, figsize=(14, 4))

ax[0].scatter(df["Antrean"], df["Durasi"], s=12, alpha=0.6)
ax[0].set_xlabel("Antrean (tiket)")
ax[0].set_ylabel("Durasi (jam)")

ax[1].scatter(df["Teknisi"], df["Durasi"], s=12, alpha=0.6)
ax[1].set_xlabel("Teknisi bertugas (orang)")

urutan = ["Rendah", "Sedang", "Tinggi"]
ax[2].boxplot([df.loc[df["Prioritas"] == p, "Durasi"] for p in urutan])
ax[2].set_xticks([1, 2, 3], urutan)
ax[2].set_xlabel("Prioritas")

plt.tight_layout()
plt.show()

df[["Antrean", "Teknisi", "Durasi"]].corr().round(2)

# Langkah 4 · Regresi linier sederhana
from sklearn.linear_model import LinearRegression

X1 = df[["Antrean"]]
y = df["Durasi"]

model = LinearRegression()
model.fit(X1, y)

print("a (intercept):", round(model.intercept_, 3))
print("b (slope)    :", round(model.coef_[0], 3))

plt.scatter(df["Antrean"], y, s=12, alpha=0.6, label="Tiket")
garis_x = pd.DataFrame({"Antrean": [0, 30]})
plt.plot(garis_x["Antrean"], model.predict(garis_x), color="red", label="Garis regresi")
plt.xlabel("Antrean (tiket)")
plt.ylabel("Durasi (jam)")
plt.legend()
plt.show()

x = df["Antrean"]
b = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
a = y.mean() - b * x.mean()
print("Rumus A3 → a =", round(a, 3), " b =", round(b, 3))

# Langkah 5 · Ukur performa: MAE, MSE, RMSE, R²
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

def evaluasi(y_asli, y_pred):
    mse = mean_squared_error(y_asli, y_pred)
    return pd.Series({
        "MAE": mean_absolute_error(y_asli, y_pred),
        "MSE": mse,
        "RMSE": np.sqrt(mse),
        "R2": r2_score(y_asli, y_pred),
    }).round(3)

y_pred = model.predict(X1)
evaluasi(y, y_pred)

# Langkah 6 · Pisahkan data latih dan data uji
from sklearn.model_selection import train_test_split

X1_latih, X1_uji, y_latih, y_uji = train_test_split(X1, y, test_size=0.2, random_state=42)
print("Latih:", len(X1_latih), "tiket · Uji:", len(X1_uji), "tiket")

model_sederhana = LinearRegression()
model_sederhana.fit(X1_latih, y_latih)

pd.DataFrame({
    "Latih": evaluasi(y_latih, model_sederhana.predict(X1_latih)),
    "Uji": evaluasi(y_uji, model_sederhana.predict(X1_uji)),
})

# Langkah 7 · Regresi linier berganda
X = pd.get_dummies(df[["Antrean", "Teknisi", "Prioritas"]], columns=["Prioritas"], drop_first=True, dtype=int)
X.head()

X_latih, X_uji, y_latih, y_uji = train_test_split(X, y, test_size=0.2, random_state=42)

model_berganda = LinearRegression()
model_berganda.fit(X_latih, y_latih)

print("Intercept:", round(model_berganda.intercept_, 3))
pd.Series(model_berganda.coef_, index=X.columns).round(3)

# Langkah 8 · Bandingkan model sederhana dan berganda
pred_sederhana = model_sederhana.predict(X1_uji)
pred_berganda = model_berganda.predict(X_uji)

pd.DataFrame({
    "Sederhana": evaluasi(y_uji, pred_sederhana),
    "Berganda": evaluasi(y_uji, pred_berganda),
})

residual = y_uji - pred_berganda

fig, ax = plt.subplots(1, 2, figsize=(12, 4.5))

ax[0].scatter(y_uji, pred_berganda, s=15)
ax[0].plot([0, 26], [0, 26], "r--", label="Prediksi = asli")
ax[0].set_xlabel("Durasi asli (jam)")
ax[0].set_ylabel("Durasi prediksi (jam)")
ax[0].set_title("Aktual vs prediksi (berganda)")
ax[0].legend()

ax[1].scatter(pred_berganda, residual, s=15)
ax[1].axhline(0, color="red", linestyle="--")
ax[1].set_xlabel("Durasi prediksi (jam)")
ax[1].set_ylabel("Residual (jam)")
ax[1].set_title("Plot residual (berganda)")

plt.tight_layout()
plt.show()

# Langkah 9 · Pakai model untuk tiket baru
tiket_baru = pd.DataFrame({
    "Antrean": [20, 20, 5],
    "Teknisi": [3, 3, 5],
    "Prioritas_Sedang": [0, 0, 1],
    "Prioritas_Tinggi": [1, 0, 0],
})
tiket_baru["Perkiraan Durasi"] = model_berganda.predict(tiket_baru).round(1)
tiket_baru
```

*Modul Praktis Regresi Linier · Penambangan Data (F12.76504) · Sistem Informasi · Universitas Dian Nuswantoro*
