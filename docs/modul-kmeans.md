# Modul Praktis K-Means · Klastering Pelanggan

> **Dokumen ini adalah bahan dasar untuk website modul, bukan tampilan akhir.**
> Bagian bertanda `[[...]]` dan info-string pada blok kode adalah instruksi untuk implementasi.
> Semua teks di luar itu adalah konten yang akan dibaca mahasiswa.

## 0. Catatan implementasi (tidak tampil ke mahasiswa)

**Konvensi info-string blok kode:** ` ```python {copy=off file="Sel Colab" note="..."} `

| Atribut | Arti |
|---|---|
| `copy=on / off` | `off` = kode praktikum, diketik sendiri di Colab. `on` = contoh materi, boleh disalin. |
| `file="..."` | Label di kepala blok kode. Di modul ini selalu sel Colab, mis. `Sel Colab · Langkah 3`. |
| `note="..."` | Petunjuk posisi sel. |

**Komponen:** callout `> [!INFO]`, `> [!KONSEP]`, `> [!WARN]`, `> [!OK]`; `[[COBA JAWAB]]`; `[[CHECKLIST id=...]]`; `[[TANDAI SELESAI]]` otomatis di akhir tiap langkah Bagian B; `[[WIDGET: ...]]`; `[[VISUAL: ...]]`.

**Widget `kmeans-steps` dipasang beberapa kali dengan preset berbeda.** Atribut di `content.html`: `data-dataset`, `data-x`, `data-y`, `data-scale="on|off"`, `data-panel="open"`.

| Penanda | Preset |
|---|---|
| `[[WIDGET: kmeans-steps dataset=slide]]` | Contoh kelas M1–M7, K = 2, centroid tetap, tanpa standardisasi |
| `[[WIDGET: kmeans-steps dataset=mall x=Pendapatan y="Rata-rata Transaksi" scale=off]]` | Untuk A3: standardisasi mati dulu |
| `[[WIDGET: kmeans-steps dataset=mall panel-k=open]]` | Untuk A5: panel "Cari K optimal" langsung terbuka |

**Visual statis `[[VISUAL: ...]]`:** SVG inline di `content.html`, memakai token warna situs dan palet cluster (`--series-*`), ikut tema terang/gelap. Identitas kelompok tidak boleh dibawa warna saja (pakai bentuk marker + label), sama dengan aturan widget. Pemilik situs boleh mengganti dengan gambar sendiri.

**Data praktik:** `public/data/pelanggan-mall.csv` (200 baris, 6 fitur, dibuat `npm run data:csv` dari generator widget, seed 42). Dimuat di Colab lewat `raw.githubusercontent.com` (repo publik).

**Notebook template:** `notebooks/kmeans-praktik.ipynb`, dibuka lewat tombol "Open in Colab". Isinya judul langkah, instruksi singkat, dan sel kosong `# TODO`. Kode lengkap hanya ada di modul.

**Asumsi tentang mahasiswa:** sudah bisa membuka Google Colab dan menjalankan sel (case "Pengenalan Python, Jupyter & Google Colab"), sudah kenal `pandas` dasar (case Pra-pemrosesan & EDA). Belum pernah memakai `scikit-learn` untuk clustering.

**Angka di modul** diambil dari menjalankan Kode Lengkap dengan scikit-learn 1.9.1 pada CSV di atas. Versi scikit-learn di Colab bisa berbeda, jadi nomor cluster bisa tertukar; modul sudah memperingatkan ini.

**Durasi:** 100 menit, dipandu (asisten membacakan di kelas). Bagian A ±30 menit, Bagian B ±65 menit, penutup ±5 menit.

---

## Hero

**Penambangan Data · Minggu 9–10 · Sub-CPMK 2.2**

# Menemukan kelompok pelanggan yang tidak pernah diberi label

Sampai sekarang kamu sudah bisa membersihkan dan menjelajahi data. Hari ini kamu belajar membuat data "bercerita sendiri": mengelompokkan ratusan pelanggan menjadi beberapa segmen dengan K-Means, menentukan berapa kelompok yang masuk akal, lalu memberi arti tiap kelompok.

- **100 menit** · 1 sesi praktikum
- Output: **notebook Colab berisi segmentasi pelanggan dengan K-Means**, lengkap dengan Elbow, Silhouette, visual PCA, dan profil tiap cluster
- Tanpa rumus PCA dulu: PCA cukup dipakai sebagai alat bantu menggambar

**Coba dulu di visual, baru ke kode**
Bagian A punya visual interaktif. Putar K-Means langkah demi langkah dan ubah pengaturannya sendiri. Kode di Bagian B akan terasa jauh lebih masuk akal kalau kamu sudah melihat algoritmanya bergerak.

**Ketik sendiri di Colab**
Tombol Open in Colab membuka template berisi langkah-langkah kosong. Kode di modul ini tidak bisa disalin, karena tanganmu perlu terbiasa menulis `KMeans(...)` dan `fit_predict(...)` sendiri.

**Tandai progresmu**
Klik Tandai selesai di akhir tiap langkah. Progres tersimpan di browser kamu.

### Sebelum mulai

[[CHECKLIST id=pra]]
- [ ] Kamu punya akun Google dan sudah login di browser.
- [ ] Kamu bisa membuka Google Colab dan menjalankan satu sel (tekan Shift+Enter).
- [ ] Kamu masih ingat `df.head()` dan `df.describe()` dari materi EDA.
- [ ] Koneksi internet stabil, karena data dimuat langsung dari internet.

---

## BAGIAN A · ±30 menit

## Kenapa dan bagaimana K-Means bekerja

Bagian ini membangun intuisi. Ikuti ceritanya, coba visualnya, dan jawab pertanyaan latihannya sebelum pindah ke kode.

### A1 · Promo yang salah sasaran
*±7 menit · Chips: unsupervised, segmentasi, cluster*

Bayangkan kamu baru bekerja di tim pemasaran sebuah mall. Mall ini punya program kartu member, dan setiap kali pelanggan belanja, kartunya di-tap. Sudah dua tahun berjalan, jadi datanya banyak: usia, perkiraan pendapatan, seberapa sering datang, rata-rata belanja sekali datang, dan sudah berapa lama jadi member.

Bulan lalu mall mengirim promo yang sama ke **semua** member: "Diskon 20% untuk tas bermerek". Hasilnya mengecewakan. Mahasiswa yang datang tiap minggu untuk makan siang tidak tertarik. Keluarga yang rutin belanja kebutuhan rumah juga tidak. Yang tertarik hanya segelintir pelanggan berpenghasilan tinggi, padahal biaya promonya dikeluarkan untuk semua orang.

Manajermu bertanya: *"Sebenarnya pelanggan kita itu ada berapa jenis, dan seperti apa saja?"*

Masalahnya, **tidak ada kolom "jenis pelanggan" di data**. Tidak ada yang pernah memberi label "kamu tipe keluarga", "kamu tipe pelajar hemat". Kamu tidak bisa melatih model untuk menebak label, karena labelnya memang tidak ada. Yang kamu punya hanya angka-angka perilaku.

[[VISUAL: sebelum-sesudah — Kiri: ±40 titik abu-abu tersebar di bidang "Pendapatan × Skor Belanja", tanpa label. Kanan: titik yang sama, kini diberi warna dan bentuk marker per kelompok (3–4 kelompok) dengan label nama segmen di dekat tiap kelompok. Panah dari kiri ke kanan berlabel "clustering".]]

Kalau titik-titik itu digambar, mata kita langsung melihat ada gerombolan: pelanggan yang mirip cenderung berkumpul. **Clustering** adalah cara meminta komputer menemukan gerombolan itu secara otomatis, dengan aturan yang jelas dan bisa diulang, bahkan ketika fiturnya terlalu banyak untuk digambar.

Setelah kelompoknya ketemu, tim pemasaran bisa membuat promo berbeda: paket hemat makan siang untuk pelajar, promo belanja bulanan untuk keluarga, undangan acara eksklusif untuk pelanggan premium.

> [!KONSEP] **Clustering = mengelompokkan data yang mirip, tanpa label.**
> Karena tidak ada label yang menjadi "kunci jawaban", clustering termasuk **unsupervised learning**. Bandingkan dengan klasifikasi (Decision Tree di Minggu 5): di sana setiap baris data latih sudah punya label, dan model belajar menebaknya.

Clustering dipakai di banyak tempat lain, misalnya:

| Bidang | Data | Kelompok yang dicari |
|---|---|---|
| Kampus | IPK, jam belajar, kehadiran | Kelompok mahasiswa yang perlu pendampingan |
| Layanan TI | Isi dan waktu tiket insiden | Jenis insiden yang sering muncul, supaya penanganannya lebih cepat |
| Toko online | Riwayat klik dan belanja | Segmen pembeli untuk rekomendasi produk |

[[COBA JAWAB]]
Toko buku punya data: judul buku, harga, dan **kategori** (fiksi, sains, sejarah) yang sudah diisi petugas. Pemilik ingin model yang bisa menebak kategori buku baru. Apakah ini masalah clustering?
**Jawaban:** Bukan. Kategorinya sudah ada sebagai label, dan tujuannya menebak label itu untuk data baru. Itu masalah **klasifikasi** (supervised). Clustering dipakai kalau labelnya belum ada dan kita justru ingin menemukan kelompoknya.

### A2 · Langkah K-Means dan jarak Euclidean
*±9 menit · Chips: centroid, Euclidean, assignment, update, konvergen*

**K-Means** adalah algoritma clustering yang paling sering dipakai. Huruf **K** adalah jumlah cluster yang kamu tentukan sendiri di awal. Setiap cluster diwakili satu titik pusat yang disebut **centroid**.

[[VISUAL: alur-kmeans — Diagram alur 5 kotak: (1) Tentukan K → (2) Pilih K centroid awal → (3) Hitung jarak tiap titik ke tiap centroid → (4) Masukkan tiap titik ke centroid terdekat, lalu hitung centroid baru = rata-rata anggota → (5) Belah ketupat "Anggota cluster berubah?" Ya → kembali ke (3); Tidak → Selesai.]]

1. **Tentukan K**, misalnya K = 2.
2. **Pilih K centroid awal.** Cara memilihnya dibahas di A4.
3. **Hitung jarak** setiap titik ke setiap centroid.
4. **Assignment:** masukkan setiap titik ke cluster dengan centroid **terdekat**. Lalu **update:** geser setiap centroid ke **rata-rata** posisi anggotanya.
5. **Ulangi** langkah 3–4 sampai tidak ada titik yang pindah cluster. Keadaan ini disebut **konvergen**.

Jarak yang dipakai adalah **jarak Euclidean**, yaitu jarak garis lurus yang kamu kenal dari teorema Pythagoras.

[[VISUAL: euclidean — Bidang X-Y dengan dua titik P(x₁, y₁) dan Q(x₂, y₂). Garis putus-putus mendatar berlabel Δx = x₂ − x₁ dan tegak berlabel Δy = y₂ − y₁ membentuk segitiga siku-siku. Sisi miring berlabel d = √(Δx² + Δy²).]]

```text {copy=on}
d(P, Q) = √( (x₁ − x₂)² + (y₁ − y₂)² )
```

Untuk data dengan lebih dari 2 fitur, rumusnya sama: jumlahkan kuadrat selisih **setiap** fitur, lalu ambil akarnya.

Sekarang putar contoh dari kelas teori: 7 objek M1–M7, K = 2, centroid awal C1(3; 4) dan C2(6; 4). Tekan **Berikutnya** dan cocokkan tabel jaraknya dengan hitunganmu. Klik titik lain untuk melihat jaraknya.

[[WIDGET: kmeans-steps dataset=slide — Contoh M1–M7 dengan centroid tetap. Pemutar langkah menampilkan inisialisasi, assignment (tabel jarak titik terpilih ke C1 dan C2), dan update centroid dengan panah pergeseran.]]

> [!INFO] **Kenapa iterasi 2 tidak mengubah apa-apa?**
> Di iterasi 1, semua titik sudah masuk ke cluster yang "benar". Centroid bergeser ke rata-rata anggotanya, tapi pergeseran itu tidak cukup untuk membuat titik mana pun pindah. Karena anggota tidak berubah, centroid juga tidak berubah lagi: K-Means berhenti.

[[COBA JAWAB]]
Hitung jarak M3(5; 3,5) ke centroid awal C1(3; 4). Lalu cek di visual: masuk cluster mana M3 di iterasi 1?
**Jawaban:** d = √((5 − 3)² + (3,5 − 4)²) = √(4 + 0,25) = √4,25 ≈ **2,06**. Jarak M3 ke C2(6; 4) = √(1 + 0,25) ≈ **1,12**, lebih kecil, jadi M3 masuk **C2**.

### A3 · Kenapa data perlu distandardisasi
*±5 menit · Chips: skala fitur, z-score, StandardScaler*

Jarak Euclidean menjumlahkan selisih angka apa adanya. Masalahnya, setiap fitur punya **skala** berbeda.

[[VISUAL: beda-skala — Dua penggaris mendatar dengan panjang fisik sama. Atas: "Pendapatan (juta Rp/tahun)" 19 sampai 342. Bawah: "Skor Belanja" 8 sampai 100. Di kedua penggaris, ditandai selisih 60 satuan: di Pendapatan terlihat pendek (±19% rentang), di Skor Belanja terlihat panjang (±65% rentang). Keterangan: "Selisih 60 yang sama, artinya sangat berbeda".]]

Ambil tiga pelanggan:

| Pelanggan | Pendapatan | Skor Belanja |
|---|---|---|
| A | 100 | 80 |
| B | 160 | 80 |
| C | 100 | 20 |

Tanpa standardisasi, jarak A ke B = 60 dan jarak A ke C juga = 60. K-Means menganggap B dan C sama-sama "beda" dari A. Padahal selisih pendapatan 60 juta itu biasa saja, sedangkan skor belanja 80 dibanding 20 menunjukkan perilaku yang benar-benar berbeda.

**Standardisasi z-score** mengubah setiap fitur supaya rata-ratanya 0 dan simpangan bakunya 1:

```text {copy=on}
z = (x − rata-rata) / simpangan baku
```

Dengan data praktik nanti, simpangan baku Pendapatan ≈ 89,2 dan Skor Belanja ≈ 25,0. Setelah standardisasi, jarak A ke B = 60 / 89,2 ≈ **0,67**, sedangkan jarak A ke C = 60 / 25,0 ≈ **2,40**. Sekarang C memang terlihat jauh lebih berbeda.

Coba sendiri. Visual di bawah memakai Pendapatan dan Rata-rata Transaksi (rentang 20 sampai 3.500) **tanpa** standardisasi. Tekan **Akhir**, perhatikan bentuk cluster-nya, lalu centang **Standardisasi** dan bandingkan.

[[WIDGET: kmeans-steps dataset=mall x=Pendapatan y="Rata-rata Transaksi" scale=off — Standardisasi mati di awal.]]

> [!WARN] **Lupa standardisasi tidak menimbulkan error.**
> Kode tetap jalan dan grafiknya tetap muncul, tapi cluster-nya hampir hanya ditentukan oleh fitur dengan angka terbesar. Tanda-tandanya: cluster terlihat seperti potongan-potongan sejajar mengikuti satu sumbu saja.

### A4 · Centroid awal: random atau k-means++
*±4 menit · Chips: inisialisasi, k-means++, random_state*

Langkah 2 K-Means memilih centroid awal, dan pilihan ini bisa mengubah hasil akhir.

- **Random:** pilih K titik data secara acak. Kalau sial, dua centroid awal jatuh di gerombolan yang sama, dan hasilnya jelek.
- **k-means++:** centroid pertama acak, centroid berikutnya dipilih dengan peluang lebih besar untuk titik yang **jauh** dari centroid yang sudah ada. Centroid awal jadi cenderung tersebar. Ini cara bawaan scikit-learn.

Kembali ke visual A3, ganti **Inisialisasi** ke Random, lalu tekan 🎲 **Acak ulang centroid awal** beberapa kali dan tekan **Akhir**. Kadang hasilnya berbeda.

> [!KONSEP] **K-Means bisa memberi hasil berbeda dari titik awal berbeda.**
> Karena itu di kode nanti kita memakai `n_init=10` (jalankan 10 kali dengan centroid awal berbeda, ambil yang terbaik) dan `random_state=42` (supaya hasilnya sama setiap kali notebook dijalankan ulang).

### A5 · Memilih K: Elbow dan Silhouette
*±5 menit · Chips: WCSS, Elbow, Silhouette*

K-Means butuh K sejak awal, padahal justru itu yang ingin kita ketahui ("ada berapa jenis pelanggan?"). Dua alat bantu yang umum dipakai:

**Elbow Method.** Untuk setiap K, hitung **WCSS** (*Within-Cluster Sum of Squares*): total kuadrat jarak setiap titik ke centroid-nya. Makin kecil, makin rapat cluster-nya. WCSS **selalu** turun saat K ditambah, karena dengan K = jumlah titik, WCSS jadi 0. Yang dicari adalah titik **siku**: K saat penurunannya mulai melandai, sehingga menambah cluster tidak lagi memberi banyak manfaat.

[[VISUAL: sketsa-elbow — Kurva WCSS menurun tajam dari K = 1 ke K = 4, lalu melandai sampai K = 10. Lingkaran di K = 4 dengan label "siku". Sumbu X "Jumlah cluster (K)", sumbu Y "WCSS".]]

**Silhouette Score.** Untuk setiap titik, bandingkan seberapa dekat ia dengan anggota cluster-nya sendiri (a) dibanding cluster tetangga terdekat (b):

```text {copy=on}
s = (b − a) / max(a, b)
```

Nilainya dari −1 sampai 1. Mendekati 1 berarti titik itu jelas berada di cluster yang tepat; mendekati 0 berarti ia di perbatasan; negatif berarti mungkin salah cluster. Silhouette Score adalah rata-rata nilai `s` semua titik. **Makin tinggi makin baik.**

Buka panel **Cari K optimal** di bawah visual ini. Klik sebuah K di grafik untuk langsung memakainya.

[[WIDGET: kmeans-steps dataset=mall panel-k=open — Panel Elbow & Silhouette langsung terbuka.]]

> [!WARN] **Elbow dan Silhouette adalah petunjuk, bukan jawaban pasti.**
> Dengan fitur Pendapatan dan Skor Belanja, Elbow menyarankan K = 4 sedangkan Silhouette menyarankan K = 5. Keputusan akhir juga mempertimbangkan apakah setiap cluster bisa dijelaskan dan berguna untuk tujuanmu.

[[COBA JAWAB]]
Di panel Cari K optimal, ganti Sumber data ke **Gambar sendiri**, tekan **Contoh acak**, dan lihat K yang disarankan. Kenapa kedua metode biasanya sepakat untuk data seperti ini?
**Jawaban:** Contoh acak membuat beberapa gumpalan yang terpisah jelas. Saat K sama dengan jumlah gumpalan, WCSS turun drastis lalu melandai (siku jelas) dan setiap titik jauh lebih dekat ke gumpalannya sendiri daripada ke gumpalan lain (silhouette tinggi). Di data nyata, batas antarkelompok jarang sejelas itu, sehingga kedua metode bisa berbeda.

---

## BAGIAN B · ±65 menit

## Segmentasi pelanggan mall di Google Colab

Sekarang kamu mengerjakan analisis yang diminta manajer di cerita A1, memakai data 200 pelanggan dengan 6 fitur. Ikuti langkahnya bersama-sama, dan ketik setiap kode sendiri di sel template.

> [!INFO] **Angka di layarmu boleh sedikit berbeda.**
> Angka di modul ini dihasilkan scikit-learn 1.9.1. Versi di Colab bisa berbeda, sehingga desimal atau **nomor cluster** bisa tertukar. Yang penting polanya sama.

### Langkah 1 · Checkpoint: buka template dan simpan salinannya
*±5 menit · Chips: Open in Colab, Save a copy in Drive*

Template notebook berisi judul setiap langkah dan sel kosong bertanda `# TODO`. Kalau kamu lupa menyimpan salinannya, semua yang kamu ketik akan hilang saat tab ditutup.

[[CHECKLIST id=cek-awal]]
- [ ] Klik tombol **Open in Colab**. Notebook "Praktik K-Means · Segmentasi Pelanggan" terbuka.
- [ ] Pilih menu **File → Save a copy in Drive**. Tab baru terbuka dengan judul diawali "Copy of". Kerjakan di tab ini.
- [ ] Jalankan sel pertama (sel judul tidak perlu dijalankan). Tidak ada pesan error berwarna merah.

**Hasil yang seharusnya terlihat:** salinan notebook di Google Drive-mu, siap diisi.

### Langkah 2 · Muat data pelanggan
*±6 menit · Chips: pandas, read_csv*

Data diambil langsung dari internet, jadi kamu tidak perlu mengunggah file apa pun.

```python {copy=off file="Sel Colab · Langkah 2"}
import pandas as pd

URL = "https://raw.githubusercontent.com/reshameir/modul-praktis-data-mining/main/public/data/pelanggan-mall.csv"
df = pd.read_csv(URL)
df.head()
```

| Baris | Fungsinya |
|---|---|
| `URL = "..."` | Alamat file CSV. Disimpan di variabel supaya mudah diganti. |
| `pd.read_csv(URL)` | Membaca CSV menjadi tabel (DataFrame) bernama `df`. |
| `df.head()` | Menampilkan 5 baris pertama untuk mengecek isinya. |

Lalu di sel berikutnya, lihat ringkasan angkanya:

```python {copy=off file="Sel Colab · Langkah 2" note="Sel baru di bawahnya"}
df.describe().round(1)
```

**Coba:** bandingkan nilai `max` kolom **Pendapatan** (342) dan **Rata-rata Transaksi** (2.088) dengan **Frekuensi Kunjungan** (19). Ingat A3: inilah alasan kita butuh standardisasi.

**Hasil yang seharusnya terlihat:** tabel 5 baris dengan kolom ID, Usia, Pendapatan, Skor Belanja, Frekuensi Kunjungan, Rata-rata Transaksi, Lama Member. Ringkasan `describe` menunjukkan `count` = 200 untuk semua kolom.

### Langkah 3 · Pilih fitur dan standardisasi
*±7 menit · Chips: StandardScaler, fit_transform*

Kolom ID tidak ikut, karena hanya nomor urut. Secara default kita pakai keenam fitur perilaku.

```python {copy=off file="Sel Colab · Langkah 3"}
from sklearn.preprocessing import StandardScaler

FITUR = ["Usia", "Pendapatan", "Skor Belanja", "Frekuensi Kunjungan", "Rata-rata Transaksi", "Lama Member"]
X = df[FITUR]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

pd.DataFrame(X_scaled, columns=FITUR).describe().round(2)
```

| Baris | Fungsinya |
|---|---|
| `FITUR = [...]` | Daftar kolom yang dipakai untuk clustering. Kamu boleh mengurangi atau mengubahnya. |
| `StandardScaler()` | Alat standardisasi z-score dari scikit-learn (lihat A3). |
| `fit_transform(X)` | `fit` menghitung rata-rata dan simpangan baku tiap kolom, `transform` menerapkan rumus z. |

> [!INFO] **Mau memilih fitur sendiri?**
> Ubah isi `FITUR`, misalnya hanya `["Pendapatan", "Skor Belanja"]`, lalu jalankan ulang langkah ini dan semua langkah sesudahnya. Hasil Elbow, Silhouette, dan profilnya akan berubah. Pakai keenam fitur dulu sampai selesai, baru bereksperimen.

**Hasil yang seharusnya terlihat:** semua kolom punya `mean` ≈ 0,00 dan `std` ≈ 1,00.

### Langkah 4 · Cari siku dengan Elbow Method
*±9 menit · Chips: KMeans, inertia_, Elbow*

Jalankan K-Means untuk K = 1 sampai 10, catat WCSS-nya, lalu gambar kurvanya. Di scikit-learn, WCSS disebut `inertia_`.

```python {copy=off file="Sel Colab · Langkah 4"}
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans

daftar_k = range(1, 11)
wcss = []
for k in daftar_k:
    model = KMeans(n_clusters=k, n_init=10, random_state=42)
    model.fit(X_scaled)
    wcss.append(model.inertia_)

plt.plot(daftar_k, wcss, marker="o")
plt.xlabel("Jumlah cluster (K)")
plt.ylabel("WCSS (inertia)")
plt.title("Elbow Method")
plt.show()
```

| Baris | Fungsinya |
|---|---|
| `KMeans(n_clusters=k, n_init=10, random_state=42)` | Model K-Means dengan K cluster, dicoba 10 kali dengan centroid awal berbeda (lihat A4). |
| `model.fit(X_scaled)` | Menjalankan K-Means pada data yang sudah distandardisasi. |
| `model.inertia_` | WCSS dari hasil terbaik. |

**Hasil yang seharusnya terlihat:** kurva turun tajam dari K = 1 (WCSS 1.200) sampai K = 5 (±249), lalu melandai (K = 6: ±229, K = 10: ±177). Siku ada di sekitar **K = 4 sampai 5**.

### Langkah 5 · Bandingkan dengan Silhouette Score
*±9 menit · Chips: silhouette_score, fit_predict*

Silhouette baru bisa dihitung mulai K = 2, karena butuh minimal dua cluster untuk dibandingkan.

```python {copy=off file="Sel Colab · Langkah 5"}
from sklearn.metrics import silhouette_score

daftar_k_sil = range(2, 11)
skor_sil = []
for k in daftar_k_sil:
    model = KMeans(n_clusters=k, n_init=10, random_state=42)
    label = model.fit_predict(X_scaled)
    skor_sil.append(silhouette_score(X_scaled, label))

plt.plot(daftar_k_sil, skor_sil, marker="o")
plt.xlabel("Jumlah cluster (K)")
plt.ylabel("Silhouette score")
plt.title("Silhouette Score")
plt.show()

for k, s in zip(daftar_k_sil, skor_sil):
    print(f"K = {k}: silhouette = {s:.3f}")
```

| Baris | Fungsinya |
|---|---|
| `fit_predict(X_scaled)` | Menjalankan K-Means sekaligus mengembalikan nomor cluster setiap baris. |
| `silhouette_score(X_scaled, label)` | Rata-rata nilai silhouette semua titik (lihat A5). |

**Hasil yang seharusnya terlihat:** nilai tertinggi di **K = 5 (±0,478)**, disusul K = 4 (±0,461). Elbow dan Silhouette sama-sama mendukung K = 5.

> [!WARN] **Jangan otomatis memilih K dengan silhouette tertinggi.**
> Di data lain, silhouette tertinggi sering jatuh di K = 2 karena data terbelah kasar menjadi dua. Dua segmen jarang berguna untuk tim pemasaran. Lihat juga Elbow dan apakah cluster-nya bisa dijelaskan (Langkah 8).

### Langkah 6 · Latih model akhir dengan K pilihanmu
*±6 menit · Chips: n_clusters, labels*

Simpan nomor cluster setiap pelanggan sebagai kolom baru di `df`.

```python {copy=off file="Sel Colab · Langkah 6"}
K = 5  # ganti sesuai pilihanmu dari Langkah 4 dan 5

kmeans = KMeans(n_clusters=K, n_init=10, random_state=42)
df["Cluster"] = kmeans.fit_predict(X_scaled)

print("Silhouette:", round(silhouette_score(X_scaled, df["Cluster"]), 3))
df["Cluster"].value_counts().sort_index()
```

| Baris | Fungsinya |
|---|---|
| `K = 5` | Satu tempat untuk mengganti K. Langkah 7 dan 8 ikut memakai nilai ini. |
| `df["Cluster"] = ...` | Kolom baru berisi nomor cluster 0 sampai K − 1. |
| `value_counts().sort_index()` | Jumlah pelanggan di tiap cluster. |

**Hasil yang seharusnya terlihat:** silhouette ±0,478 dan lima cluster berisi masing-masing 32 sampai 48 pelanggan. Tidak ada cluster yang isinya hanya 1 atau 2 orang.

### Langkah 7 · Gambar hasilnya dengan bantuan PCA
*±9 menit · Chips: PCA, visualisasi*

Data kita punya 6 fitur, sedangkan layar hanya 2 dimensi. **PCA** (*Principal Component Analysis*) adalah teknik yang **memadatkan** banyak fitur menjadi sedikit sumbu baru, sambil mempertahankan sebanyak mungkin informasi. Di sini PCA hanya dipakai untuk menggambar. K-Means tetap dijalankan pada 6 fitur aslinya.

```python {copy=off file="Sel Colab · Langkah 7"}
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)
pusat_pca = pca.transform(kmeans.cluster_centers_)

plt.figure(figsize=(7, 5))
for c in range(K):
    anggota = X_pca[df["Cluster"] == c]
    plt.scatter(anggota[:, 0], anggota[:, 1], s=25, label=f"Cluster {c}")
plt.scatter(pusat_pca[:, 0], pusat_pca[:, 1], c="black", marker="X", s=200, label="Centroid")
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.title(f"Hasil K-Means (K = {K}) setelah dipadatkan dengan PCA")
plt.legend()
plt.show()

print("Informasi yang tertangkap PC1 + PC2:", round(pca.explained_variance_ratio_.sum(), 2))
```

| Baris | Fungsinya |
|---|---|
| `PCA(n_components=2)` | Padatkan menjadi 2 sumbu baru, PC1 dan PC2. |
| `pca.transform(kmeans.cluster_centers_)` | Centroid juga dipadatkan dengan cara yang sama supaya bisa digambar di bidang yang sama. |
| `X_pca[df["Cluster"] == c]` | Ambil titik yang termasuk cluster `c` saja. |
| `explained_variance_ratio_.sum()` | Berapa bagian informasi asli yang masih terwakili kedua sumbu. |

**Hasil yang seharusnya terlihat:** lima gerombolan titik berwarna dengan tanda X hitam di tengah masing-masing. Informasi yang tertangkap ±0,75, artinya gambar ini mewakili sekitar 75% variasi data asli.

> [!INFO] **PC1 dan PC2 tidak punya satuan.**
> Keduanya adalah campuran dari keenam fitur, jadi jangan dibaca sebagai "pendapatan" atau "usia". Untuk memahami arti tiap cluster, pakai profil di langkah berikutnya.

### Langkah 8 · Profil tiap cluster dan beri nama
*±11 menit · Chips: groupby, profil cluster, interpretasi*

Inilah jawaban untuk manajer di A1. Hitung rata-rata setiap fitur per cluster.

```python {copy=off file="Sel Colab · Langkah 8"}
profil = df.groupby("Cluster")[FITUR].mean().round(1)
profil["Jumlah"] = df["Cluster"].value_counts().sort_index()
profil
```

Angka mentah kadang sulit dibandingkan antarfitur. Versi terstandardisasi lebih mudah dibaca: positif berarti di atas rata-rata semua pelanggan, negatif berarti di bawah.

```python {copy=off file="Sel Colab · Langkah 8" note="Sel baru di bawahnya"}
profil_z = pd.DataFrame(X_scaled, columns=FITUR).groupby(df["Cluster"]).mean().round(2)
profil_z.style.background_gradient(cmap="RdBu_r", vmin=-2, vmax=2)
```

| Baris | Fungsinya |
|---|---|
| `groupby("Cluster")[FITUR].mean()` | Rata-rata setiap fitur, dipisah per cluster. |
| `groupby(df["Cluster"])` pada `X_scaled` | Rata-rata dalam satuan z-score. |
| `background_gradient(cmap="RdBu_r", ...)` | Warnai sel: merah = di atas rata-rata, biru = di bawah. |

Hasil di modul ini (nomor cluster di layarmu bisa berbeda):

| Cluster | Usia | Pendapatan | Skor Belanja | Frek. Kunjungan | Rata-rata Transaksi | Lama Member | Jumlah | Nama yang diusulkan |
|---|---|---|---|---|---|---|---|---|
| 0 | 26,9 | 91,6 | 81,2 | 9,7 | 496,1 | 20,2 | 38 | Muda Konsumtif |
| 1 | 21,2 | 30,3 | 33,8 | 6,0 | 76,7 | 12,4 | 45 | Pelajar Hemat |
| 2 | 39,2 | 117,7 | 57,8 | 14,2 | 644,7 | 48,6 | 48 | Keluarga Rutin |
| 3 | 38,4 | 279,1 | 85,3 | 7,8 | 1.502,8 | 74,2 | 32 | Pelanggan Premium |
| 4 | 44,3 | 209,2 | 25,7 | 3,5 | 369,7 | 62,1 | 37 | Mapan Hemat |

Cara membacanya, misalnya cluster 4: usianya paling tua dan pendapatannya tinggi, tapi skor belanja dan frekuensi kunjungannya paling rendah. Mereka mampu, tapi jarang datang dan jarang belanja banyak. Nama yang cocok: **Mapan Hemat**.

Sekarang beri nama cluster-mu sendiri berdasarkan profil di layarmu:

```python {copy=off file="Sel Colab · Langkah 8" note="Sesuaikan nama dengan profil di layarmu"}
NAMA_SEGMEN = {
    0: "Muda Konsumtif",
    1: "Pelajar Hemat",
    2: "Keluarga Rutin",
    3: "Pelanggan Premium",
    4: "Mapan Hemat",
}
df["Segmen"] = df["Cluster"].map(NAMA_SEGMEN)
df["Segmen"].value_counts()
```

> [!WARN] **Nomor cluster tidak punya arti.**
> Cluster 0 bukan "yang paling penting" dan cluster 4 bukan "yang paling buruk". Nomor hanya label urutan dari algoritma dan bisa tertukar kalau versi scikit-learn atau datanya berbeda. Selalu tentukan nama dari **profil**, jangan dari nomor.

**Hasil yang seharusnya terlihat:** tabel profil dengan warna merah-biru, dan kolom `Segmen` berisi nama yang kamu buat sendiri.

[[COBA JAWAB]]
Promo "diskon tas bermerek" dari cerita A1 sebaiknya dikirim ke segmen mana? Segmen mana yang lebih cocok diberi promo paket belanja bulanan?
**Jawaban:** Tas bermerek cocok untuk **Pelanggan Premium**: pendapatan dan rata-rata transaksinya paling tinggi, dan skor belanjanya tinggi. Paket belanja bulanan cocok untuk **Keluarga Rutin**, yang frekuensi kunjungannya paling tinggi.

### Langkah 9 · Self-check sebelum selesai
*±3 menit*

[[CHECKLIST id=self-check]]
- [ ] Notebook tersimpan di Drive (judul tab diawali "Copy of", bukan versi asli dari GitHub).
- [ ] Semua sel bisa dijalankan berurutan dari atas tanpa error (menu **Runtime → Run all**).
- [ ] Ada grafik Elbow, grafik Silhouette, dan scatter PCA.
- [ ] Kamu bisa menjelaskan alasan memilih K dengan satu kalimat.
- [ ] Setiap cluster punya nama yang sesuai dengan profilnya.

---

## Checklist akhir sesi

[[CHECKLIST id=akhir]]
- [ ] Aku bisa menjelaskan kenapa clustering termasuk unsupervised learning.
- [ ] Aku bisa menghitung jarak Euclidean dan menjelaskan langkah assignment dan update centroid.
- [ ] Aku tahu kenapa data perlu distandardisasi sebelum K-Means.
- [ ] Aku bisa memakai Elbow dan Silhouette untuk memilih K, dan tahu keduanya hanya petunjuk.
- [ ] Aku bisa membaca profil cluster dan memberinya nama yang bermakna.

Kalau semua tercentang, kamu sudah punya alur lengkap segmentasi dengan K-Means, dari data mentah sampai rekomendasi untuk tim pemasaran.

## Tantangan tambahan (opsional)

1. **Data mahasiswa.** Ganti `URL` dengan `https://raw.githubusercontent.com/reshameir/modul-praktis-data-mining/main/public/data/performa-mahasiswa.csv` dan `FITUR` dengan kolom-kolom di file itu. Berapa K yang disarankan, dan kelompok mahasiswa mana yang perlu pendampingan? *Petunjuk: cek dulu nama kolomnya dengan `df.columns`.*
2. **Fitur lebih sedikit.** Ulangi praktik hanya dengan `["Pendapatan", "Skor Belanja"]`. Apakah K yang disarankan berubah? Bandingkan hasilnya dengan visual di A5.
3. **Tanpa standardisasi.** Jalankan Langkah 4 sampai 8 memakai `X` (bukan `X_scaled`). Fitur mana yang paling menentukan cluster? Hubungkan dengan A3.

## Troubleshooting

| Masalah | Kemungkinan penyebab dan solusi |
|---|---|
| `HTTPError` atau `URLError` saat `read_csv` | Koneksi internet putus atau URL salah ketik. Periksa URL huruf demi huruf, terutama bagian `raw.githubusercontent.com`, lalu jalankan ulang sel. |
| `KeyError: 'Skor Belanja'` | Nama kolom di `FITUR` tidak persis sama dengan di CSV. Huruf besar-kecil dan spasi harus sama. Cek dengan `df.columns`. |
| `NameError: name 'X_scaled' is not defined` | Sel sebelumnya belum dijalankan, atau runtime ter-reset. Jalankan ulang dari atas dengan **Runtime → Run all**. |
| Semua yang diketik hilang setelah tab ditutup | Kamu mengetik di notebook asli dari GitHub, bukan salinan. Selalu **File → Save a copy in Drive** di awal (Langkah 1). |
| Grafik Elbow tidak punya siku yang jelas | Wajar untuk beberapa data. Andalkan Silhouette dan kemampuan menjelaskan cluster. Cek juga apakah kamu lupa standardisasi. |
| Cluster-nya terlihat seperti potongan sejajar mengikuti satu fitur | Hampir pasti kamu memakai `X` (belum distandardisasi), bukan `X_scaled`. |
| Nomor cluster atau angka sedikit berbeda dari modul | Versi scikit-learn berbeda. Bandingkan polanya lewat profil, bukan nomornya. |
| `ValueError: Number of labels is 1` di `silhouette_score` | Silhouette dihitung untuk K = 1. Pastikan `daftar_k_sil` dimulai dari 2. |

## Kode lengkap

Gabungan semua langkah, untuk membandingkan dengan notebook-mu. Di Colab, setiap bagian bertanda `# Langkah` adalah sel tersendiri.

```python {copy=off file="Kode lengkap · praktik K-Means"}
# Langkah 2 · Muat data pelanggan
import pandas as pd

URL = "https://raw.githubusercontent.com/reshameir/modul-praktis-data-mining/main/public/data/pelanggan-mall.csv"
df = pd.read_csv(URL)
df.head()

df.describe().round(1)

# Langkah 3 · Pilih fitur dan standardisasi
from sklearn.preprocessing import StandardScaler

FITUR = ["Usia", "Pendapatan", "Skor Belanja", "Frekuensi Kunjungan", "Rata-rata Transaksi", "Lama Member"]
X = df[FITUR]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

pd.DataFrame(X_scaled, columns=FITUR).describe().round(2)

# Langkah 4 · Elbow Method
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans

daftar_k = range(1, 11)
wcss = []
for k in daftar_k:
    model = KMeans(n_clusters=k, n_init=10, random_state=42)
    model.fit(X_scaled)
    wcss.append(model.inertia_)

plt.plot(daftar_k, wcss, marker="o")
plt.xlabel("Jumlah cluster (K)")
plt.ylabel("WCSS (inertia)")
plt.title("Elbow Method")
plt.show()

# Langkah 5 · Silhouette Score
from sklearn.metrics import silhouette_score

daftar_k_sil = range(2, 11)
skor_sil = []
for k in daftar_k_sil:
    model = KMeans(n_clusters=k, n_init=10, random_state=42)
    label = model.fit_predict(X_scaled)
    skor_sil.append(silhouette_score(X_scaled, label))

plt.plot(daftar_k_sil, skor_sil, marker="o")
plt.xlabel("Jumlah cluster (K)")
plt.ylabel("Silhouette score")
plt.title("Silhouette Score")
plt.show()

for k, s in zip(daftar_k_sil, skor_sil):
    print(f"K = {k}: silhouette = {s:.3f}")

# Langkah 6 · Model akhir
K = 5  # ganti sesuai pilihanmu dari Langkah 4 dan 5

kmeans = KMeans(n_clusters=K, n_init=10, random_state=42)
df["Cluster"] = kmeans.fit_predict(X_scaled)

print("Silhouette:", round(silhouette_score(X_scaled, df["Cluster"]), 3))
df["Cluster"].value_counts().sort_index()

# Langkah 7 · Visualisasi dengan PCA
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)
pusat_pca = pca.transform(kmeans.cluster_centers_)

plt.figure(figsize=(7, 5))
for c in range(K):
    anggota = X_pca[df["Cluster"] == c]
    plt.scatter(anggota[:, 0], anggota[:, 1], s=25, label=f"Cluster {c}")
plt.scatter(pusat_pca[:, 0], pusat_pca[:, 1], c="black", marker="X", s=200, label="Centroid")
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.title(f"Hasil K-Means (K = {K}) setelah dipadatkan dengan PCA")
plt.legend()
plt.show()

print("Informasi yang tertangkap PC1 + PC2:", round(pca.explained_variance_ratio_.sum(), 2))

# Langkah 8 · Profil dan nama cluster
profil = df.groupby("Cluster")[FITUR].mean().round(1)
profil["Jumlah"] = df["Cluster"].value_counts().sort_index()
profil

profil_z = pd.DataFrame(X_scaled, columns=FITUR).groupby(df["Cluster"]).mean().round(2)
profil_z.style.background_gradient(cmap="RdBu_r", vmin=-2, vmax=2)

NAMA_SEGMEN = {
    0: "Muda Konsumtif",
    1: "Pelajar Hemat",
    2: "Keluarga Rutin",
    3: "Pelanggan Premium",
    4: "Mapan Hemat",
}
df["Segmen"] = df["Cluster"].map(NAMA_SEGMEN)
df["Segmen"].value_counts()
```

*Modul Praktis K-Means · Penambangan Data (F12.76504) · Sistem Informasi · Universitas Dian Nuswantoro*
