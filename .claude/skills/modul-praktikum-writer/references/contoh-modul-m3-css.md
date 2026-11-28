# Modul Praktis M3 · CSS Dasar & CSS Variables

> **Dokumen ini adalah bahan dasar untuk website modul, bukan tampilan akhir.** Bagian bertanda `[[...]]` dan info-string pada blok kode adalah instruksi untuk implementasi (lihat PRD-website-modul.md). Semua teks di luar itu adalah konten yang akan dibaca mahasiswa.

## 0. Catatan implementasi (tidak tampil ke mahasiswa)

**Konvensi info-string blok kode:** ` ```css {copy=off file="css/style.css" preview="css:header"} `

| Atribut | Arti |
|---|---|
| `copy=on / off` | `off` = tidak bisa disalin lewat UI normal (kode praktikum). `on` = boleh disalin (materi). |
| `file="..."` | Nama file yang tampil di kepala blok kode. |
| `preview="css:<kunci>"` | Tampilkan preview kumulatif (Sebelum / Sesudah) sampai langkah `<kunci>`. |
| `note="..."` | Instruksi posisi, mis. "Tambahkan di bawah kode sebelumnya". |

**Callout:** `> [!INFO]`, `> [!KONSEP]`, `> [!WARN]`, `> [!A11Y]`, `> [!OK]`. **Komponen lain:** `[[COBA JAWAB]]` (jawaban tersembunyi, klik untuk buka), `[[WIDGET: nama]]`, `[[TANDAI SELESAI]]` (otomatis di akhir tiap langkah), `[[CHECKLIST id=...]]`.

**HTML acuan untuk preview.** Preview CSS memakai satu halaman contoh (profil "Ana Puspita") dengan struktur yang sama seperti Tugas 1 di M2: `header > img, h1, p` · `nav > ul > li > a` · `main > section#tentang, #pendidikan (ul > li > h3 + p), #keahlian (ul.daftar-skill), #kontak (ul > li > a)` · `footer > p`. Struktur ini disimpulkan dari langkah-langkah M2, jadi tolong cocokkan dengan kode lengkap M2 sebelum dibangun.

**Urutan langkah (untuk kunci preview):** `tokens` → `fondasi` → `header` → `nav` → `section` → `teks` → `daftar` → `kontak` → `tema`.

---

## Hero

**Pemrograman Web Dasar · Minggu 3 · Sub-CPMK 1.2**

# Dandani halaman profilmu dengan CSS

Minggu lalu halamanmu sudah punya tulang yang benar dan sudah live. Hari ini kamu beri **kulit dan bajunya**: warna, jarak, kartu, dan tema yang bisa diganti hanya dengan mengubah satu nilai. Hasilnya tetap live di GitHub Pages.

- **100 menit** · 1 sesi
- Output: **Tugas 1** (update dengan CSS)
- Tanpa JavaScript, tanpa Tailwind dulu

**Ketik sendiri, jangan salin**
Kode di Bagian B sengaja tidak bisa disalin. Mengetik sendiri melatih tangan dan mata kamu menangkap detail seperti `;`, `{`, dan `}`. Penjelasan dan materi tetap bebas kamu salin.

**Lihat sebelum dan sesudah**
Tiap langkah punya preview dengan tombol Sebelum / Sesudah, supaya kamu tahu persis apa yang berubah dan mencocokkannya dengan layarmu.

**Tandai progresmu**
Klik Tandai selesai di akhir tiap langkah. Progres tersimpan di browser kamu.

### Sebelum mulai

[[CHECKLIST id=pra]]
- [ ] Tugas 1 (HTML) dari Minggu 2 sudah ada di repo dan sudah live di GitHub Pages.
- [ ] Repo Tugas 1 terbuka di VS Code, dan ekstensi **Live Server** sudah terpasang (klik kanan `index.html` → *Open with Live Server*, halaman refresh otomatis tiap kamu menyimpan).
- [ ] Susun layar: VS Code di satu sisi, browser di sisi lain, modul ini di laptop atau HP.
- [ ] Kamu tahu cara membuka DevTools browser (`F12`, atau klik kanan → **Inspect**).

---

## BAGIAN A · ±15 menit

## Pemanasan konsep

Ringkasan cepat materi teori. Kalau sudah paham, skim saja dan langsung ke Bagian B. Kembali ke sini kapan pun kamu butuh.

### A1 · Apa itu CSS, dan bagaimana menulisnya?
*Chips: CSS, selector, property, value*

Kalau HTML adalah **tulang** halaman (struktur dan makna), maka CSS adalah **kulit dan baju**-nya (warna, ukuran, jarak, tata letak). HTML minggu lalu tetap sama; CSS hanya menambah lapisan tampilan di atasnya.

[[WIDGET: css-toggle]] Satu halaman profil dengan tombol **Matikan CSS / Nyalakan CSS**, supaya perbedaannya langsung terlihat.

Satu aturan CSS punya bentuk seperti ini:

```css {copy=on}
h1 {
  color: crimson;
  font-size: 2rem;
}
```

| Bagian | Namanya | Artinya |
|---|---|---|
| `h1` | **Selector** | *Siapa* yang dikenai gaya |
| `{ ... }` | **Blok deklarasi** | Kumpulan gaya untuk selector itu |
| `color` | **Property** | *Apa* yang diubah |
| `crimson` | **Value** | Diubah *jadi apa* |
| `color: crimson;` | **Deklarasi** | Pasangan property: value, diakhiri `;` |

Komentar di CSS ditulis `/* seperti ini */` dan diabaikan browser.

> [!WARN] **Browser tidak pernah menampilkan error CSS.**
> Kalau ada yang salah (lupa `;`, lupa `}`, salah eja property), aturan itu **diam-diam diabaikan** dan halamanmu terlihat "tidak berubah". Cara paling cepat mendeteksinya: buka DevTools → tab **Styles**. Deklarasi yang tidak valid akan dicoret atau diberi tanda peringatan.

[[COBA JAWAB]]
Kode berikut tidak membuat teks menjadi merah dan berukuran 18px. Kenapa?
```css {copy=on}
p {
  color: red
  font-size: 18px;
}
```
**Jawaban:** `;` setelah `red` hilang. Browser membaca `red font-size: 18px` sebagai satu nilai yang tidak valid, sehingga **kedua** deklarasi ikut gagal.

### A2 · Tiga cara menambahkan CSS
*Chips: inline, internal, eksternal, `<link>`*

| Cara | Ditulis di mana | Contoh | Kapan dipakai |
|---|---|---|---|
| **Inline** | Atribut `style` di tag | `<h1 style="color: red;">` | Uji coba cepat. Hindari untuk project sungguhan. |
| **Internal** | Elemen `<style>` di dalam `<head>` | `<style> h1 { color: red; } </style>` | Halaman tunggal atau demo kecil. |
| **Eksternal** | File `.css` terpisah, dihubungkan dengan `<link>` | `<link rel="stylesheet" href="css/style.css">` | **Standar project.** Satu file bisa dipakai banyak halaman. |

```html {copy=on file="index.html"}
<head>
  <meta charset="UTF-8">
  <title>Profil</title>
  <link rel="stylesheet" href="css/style.css">
</head>
```

> [!KONSEP] **Kalau bentrok, siapa yang menang?**
> Gaya **inline** paling kuat. **Internal** dan **eksternal** setara, jadi yang **ditulis lebih akhir** menang. Hari ini kita akan membuktikannya sendiri di Langkah 2.

> [!WARN] **`href` di `<link>` adalah path relatif**, sama seperti `src` di `<img>` (ingat A5 di Minggu 2). `css/style.css` artinya "masuk folder `css`, ambil `style.css`". Huruf besar/kecil berpengaruh di server GitHub Pages.

### A3 · Selector: menunjuk elemen yang mau didandani
*Chips: element, class, id, turunan, specificity*

Selector adalah cara CSS "menunjuk" elemen HTML. Tiga yang paling dasar:

| Jenis | Ditulis | Menunjuk | Contoh |
|---|---|---|---|
| **Element** | `p` | Semua elemen `<p>` | `p { color: gray; }` |
| **Class** | `.sorot` | Semua elemen ber-`class="sorot"` | `.sorot { color: green; }` |
| **ID** | `#utama` | Satu elemen ber-`id="utama"` | `#utama { color: red; }` |

Ini nyambung langsung dengan Minggu 2: `id` itu seperti **NIM** (unik, satu elemen), `class` itu seperti **nama kelas kuliah** (banyak elemen boleh sama). Tanda `.` untuk class dan `#` untuk id adalah bagian dari selector, bukan dari namanya.

```html {copy=on preview="snippet"}
<p>Paragraf biasa</p>
<p class="sorot">Paragraf sorot</p>
<p class="sorot" id="utama">Paragraf utama</p>
```
```css {copy=on}
p      { color: blue; }
.sorot { color: green; }
#utama { color: red; }
```

Dua bentuk gabungan yang sering dipakai:

- **Grup:** `h1, h2 { color: navy; }` (koma = "dan", satu aturan untuk beberapa selector).
- **Turunan:** `nav a { color: black; }` (spasi = "di dalam"; hanya `<a>` yang berada di dalam `<nav>`).

> [!KONSEP] **Bentrok antar selector: yang lebih spesifik menang.**
> Urutan kekuatan (rumus praktis): `p` < `header p` < `.kelas` < `#id` < inline `style`.
> Kalau kekuatannya **sama**, yang ditulis **paling akhir** menang.
> Kesimpulannya, urutan penulisan bukan satu-satunya penentu.

> [!INFO] **Pewarisan (inheritance).** Beberapa properti turun otomatis ke anak elemen, misalnya `color`, `font-family`, dan `line-height`. Makanya cukup mengatur font di `body`. Properti lain seperti `border`, `margin`, dan `padding` **tidak** diwariskan.

> [!A11Y] **Class vs id untuk styling.** Di dunia kerja, styling hampir selalu pakai **class**, karena id terlalu "kuat" dan sulit ditimpa. `id` lebih cocok sebagai target link (`href="#kontak"`) dan nanti target JavaScript. Hari ini kita pakai keduanya supaya kamu mengalami bedanya.

[[COBA JAWAB]]
Pada kode di atas, paragraf ketiga berwarna apa, dan kenapa? Apa yang berubah kalau baris `.sorot` ditulis **setelah** `#utama`?
**Jawaban:** Merah. `#utama` lebih spesifik daripada `.sorot` dan `p`. Memindah urutan tidak mengubah apa pun karena kekuatannya berbeda, bukan sama.

### A4 · Box model: setiap elemen adalah kotak
*Chips: content, padding, border, margin, box-sizing*

Buka DevTools di website mana pun, arahkan ke elemen, dan kamu akan melihat kotak berlapis. **Setiap elemen di web adalah kotak** dengan empat lapis (dari dalam ke luar):

| Lapis | Analogi bingkai foto | Catatan |
|---|---|---|
| **Content** | Fotonya | Ukurannya diatur `width` dan `height` |
| **Padding** | Jarak foto ke bingkai | Di **dalam** border, ikut kena warna latar |
| **Border** | Bingkainya | Garis tepi |
| **Margin** | Jarak antar bingkai di dinding | Di **luar** border, selalu transparan |

[[WIDGET: box-model-explorer]] Geser slider margin, border, dan padding, lalu lihat diagram dan ukuran total berubah.

**Shorthand:** `margin: 10px;` artinya semua sisi. `margin: 10px 20px;` artinya atas-bawah 10, kiri-kanan 20. `margin: 10px 20px 30px 40px;` artinya **atas, kanan, bawah, kiri** (searah jarum jam). Berlaku sama untuk `padding`.

**Memusatkan kotak:** kotak berlebar tetap bisa ditaruh di tengah dengan `margin: 0 auto;` (atas-bawah 0, kiri-kanan otomatis).

> [!KONSEP] **`box-sizing: border-box`, satu baris yang menyelamatkan hitunganmu.**
> Bawaan browser (`content-box`): `width` hanya mengukur **content**. Total lebar = width + padding kiri-kanan + border kiri-kanan.
> Dengan `border-box`: `width` sudah **termasuk** padding dan border, jadi lebih mudah dihitung.
> Contoh: `width: 200px; padding: 20px; border: 5px solid;` → `content-box` menjadi **250px**, `border-box` tetap **200px**.
> Karena itu hampir semua project memakai `* { box-sizing: border-box; }` di awal.

**Block vs inline.** Ini menentukan apakah kotak bisa diberi ukuran:

| `display` | Perilaku | Contoh elemen |
|---|---|---|
| `block` | Mulai baris baru, memenuhi lebar induk, boleh diberi `width`/`height`/margin | `h1`, `p`, `div`, `section`, `ul`, `li` |
| `inline` | Mengalir seperti teks, **tidak** menerima `width`/`height` dan margin atas-bawah | `a`, `span`, `strong` |
| `inline-block` | Mengalir seperti teks, tapi menerima ukuran dan margin | (diatur sendiri lewat CSS) |

> [!INFO] **Cek sendiri di DevTools.** Klik kanan elemen → **Inspect** → tab **Computed**: ada diagram box model lengkap dengan angkanya. Kamu bahkan bisa mengubah nilai di panel **Styles** untuk bereksperimen (hilang saat refresh, jadi aman).

[[COBA JAWAB]]
Elemen `width: 300px; padding: 10px; border: 2px solid;` dengan `box-sizing` bawaan, berapa lebar total yang dipakainya? Kalau `border-box`?
**Jawaban:** `content-box`: 300 + 2×10 + 2×2 = **324px**. `border-box`: **300px**.

### A5 · Properti esensial (referensi cepat)
*Chips: text, color, background, border, sizing, display*

Tidak perlu dihafal. Kembali ke sini kapan pun saat mengerjakan Bagian B. Trik belajarnya: ketik nama properti dan biarkan **autocomplete VS Code** menunjukkan pilihan (`Ctrl+Space`), atau cari di [MDN](https://developer.mozilla.org).

#### Teks
| Property | Fungsi | Contoh nilai |
|---|---|---|
| `color` | Warna teks | `#1f2937`, `crimson` |
| `font-family` | Jenis huruf | `"Segoe UI", sans-serif` |
| `font-size` | Ukuran huruf | `1rem`, `16px` |
| `font-weight` | Tebal huruf | `400`, `600`, `bold` |
| `line-height` | Jarak antar baris | `1.6` (tanpa satuan) |
| `text-align` | Rata teks | `left`, `center`, `right` |
| `text-decoration` | Garis pada teks | `none`, `underline` |

#### Warna dan latar
| Property | Fungsi | Contoh |
|---|---|---|
| `background-color` | Warna latar | `#f4f6fb` |
| `opacity` | Transparansi (0 sampai 1) | `0.9` |

Cara menulis warna: nama (`crimson`), **hex** (`#1d4ed8`, paling umum, bisa diambil dari color picker DevTools), atau `rgb(29, 78, 216)`.

#### Border dan bentuk
| Property | Fungsi | Contoh |
|---|---|---|
| `border` | Garis tepi (tebal, gaya, warna) | `1px solid #e5e7eb` |
| `border-left` | Garis tepi satu sisi | `4px solid blue` |
| `border-radius` | Sudut membulat | `12px`, `50%` (lingkaran) |

#### Ukuran dan spasi
| Property | Fungsi | Contoh |
|---|---|---|
| `width` / `height` | Ukuran content | `120px`, `50%` |
| `max-width` | Batas lebar maksimum | `720px` |
| `margin` | Jarak luar | `0 auto` |
| `padding` | Jarak dalam | `16px` |

#### Tampilan
| Property | Fungsi | Contoh |
|---|---|---|
| `display` | Jenis kotak | `block`, `inline-block` |
| `list-style` | Bullet pada list | `none` |
| `object-fit` | Cara gambar mengisi kotaknya | `cover` |

> [!INFO] **Satuan.** `px` = piksel, ukuran tetap (cocok untuk border dan detail kecil). `rem` = kelipatan ukuran font dasar (1rem = 16px secara bawaan), cocok untuk ukuran teks karena ikut pengaturan pengguna. `%` = persen dari elemen induk.

### A6 · CSS Variables: satu nilai, dipakai di mana-mana
*Chips: custom properties, `:root`, `var()`, design token*

Bayangkan kamu memakai warna biru yang sama di 30 tempat, lalu ingin menggantinya. Tanpa variabel, kamu edit 30 baris. Dengan **CSS Variables**, kamu edit **1 baris**.

Kalau kamu dari C++, ini mirip `const`: nilai diberi nama, dipakai berulang. Bedanya, variabel CSS bisa **ditimpa per bagian halaman**.

```css {copy=on}
:root {
  --accent: #1d4ed8;   /* 1. didefinisikan */
}

h2 {
  color: var(--accent);      /* 2. dipakai */
}

a {
  color: var(--accent, blue); /* 3. dengan cadangan */
}
```

| Bagian | Artinya |
|---|---|
| `--nama` | Nama variabel ditulis diawali dua tanda hubung. **Huruf besar/kecil dibedakan** (`--Accent` ≠ `--accent`). |
| `:root` | Sama dengan elemen `<html>`, sehingga variabel di sini berlaku untuk **seluruh halaman**. Tempat standar untuk variabel global. |
| `var(--nama)` | Memakai nilai variabel. |
| `var(--nama, cadangan)` | Kalau variabel tidak ditemukan, pakai nilai cadangan. |

> [!KONSEP] **Variabel dipakai sebagai "design token".**
> Nilai desain (warna, spasi, radius) diberi nama **berdasarkan peran**, bukan nilai: `--accent` bukan `--biru`. Kalau nanti aksennya diganti oranye, namanya tetap benar.

**Variabel bisa ditimpa di bagian tertentu.** Inilah dasar dark mode:

```css {copy=on}
:root         { --bg: #ffffff; --text: #1f2937; }
.tema-gelap   { --bg: #0f172a; --text: #e2e8f0; }
```

Elemen yang punya `class="tema-gelap"` (dan semua isinya) langsung memakai nilai gelap, tanpa satu pun aturan lain diubah. Di Minggu 7 kamu akan memasang **tombol** yang menambah dan melepas class ini dengan JavaScript.

[[WIDGET: theme-switcher]] Pilih palet, lalu lihat satu halaman berganti tampilan hanya dengan menimpa beberapa variabel.

> [!OK] **Kamu sedang membaca contohnya.** Situs modul ini dibuat dengan CSS Variables. Klik tombol tema (terang/gelap) di pojok kanan atas, lalu buka DevTools dan lihat isi `:root` di panel Styles. Nama variabelnya (`--bg`, `--text`, `--accent`) sama dengan yang akan kamu pakai hari ini.

---

## BAGIAN B · ±65 menit

## Dandani Tugas 1, bagian demi bagian

Kita styling halaman profil Tugas 1 kamu langsung di repo yang sama. Ikuti urutan langkahnya, dan **commit tiap selesai satu langkah**. Ingat: kode di bawah **diketik sendiri**.

> [!INFO] **Kalau HTML-mu sedikit berbeda dari contoh.** Tidak masalah. Pahami polanya lalu sesuaikan selector-nya dengan kodemu. Misalnya, kalau Kontak-mu berupa paragraf, bukan list, sesuaikan `#kontak ul` menjadi `#kontak p`.

### Langkah 1 · Checkpoint HTML
*±8 menit · Chips: validasi, struktur*

CSS menempel pada elemen. Kalau HTML-nya berantakan, CSS-nya ikut sulit. Pastikan "tulang"-nya benar dulu.

[[CHECKLIST id=cek-html]]
- [ ] `git status` bersih. Kalau ada perubahan, commit dulu.
- [ ] Ada `<header>`, `<nav>`, `<main>` dan `<footer>`, dan section di dalam `<main>` punya `id`: `tentang`, `pendidikan`, `keahlian`, `kontak`.
- [ ] Semua tag ditutup dengan benar dan kode rapi (format otomatis: `Shift`+`Alt`+`F`).
- [ ] Ada `<meta name="viewport" ...>` di `<head>`.
- [ ] Link di nav sudah pindah ke section yang benar saat diklik.
- [ ] `<ul>` di section Keahlian punya `class="daftar-skill"` (**tambahkan kalau belum**, kita butuh di Langkah 9).
- [ ] HTML lolos validator W3C tanpa error (cara di Modul M2, Langkah 11).

Bandingkan pola HTML-mu dengan kerangka acuan ini (isinya disingkat):

```html {copy=off file="index.html (kerangka acuan)"}
<header>
  <img src="images/foto-profil.jpg" alt="…">
  <h1>Nama</h1>
  <p>Tagline</p>
</header>
<nav>
  <ul>
    <li><a href="#tentang">Tentang</a></li>
    …
  </ul>
</nav>
<main>
  <section id="tentang">
    <h2>…</h2>
    <p>…</p>
  </section>
  <section id="pendidikan">
    <h2>…</h2>
    <ul>
      <li><h3>…</h3><p>…</p></li>
    </ul>
  </section>
  <section id="keahlian">
    <h2>…</h2>
    <ul class="daftar-skill"><li>…</li></ul>
  </section>
  <section id="kontak">
    <h2>…</h2>
    <ul><li><a href="…">…</a></li></ul>
  </section>
</main>
<footer><p>© …</p></footer>
```

> [!INFO] **Tips: ambil screenshot "sebelum" sekarang.** Screenshot halamanmu yang masih polos (belum ada CSS) akan berguna untuk postingan LinkedIn di Minggu 5 (before-after). Simpan di tempat yang mudah kamu cari.

### Langkah 2 · Buat `style.css` dan coba 3 cara
*±7 menit · Chips: `<link>`, inline, internal, eksternal*

1. Di VS Code, buat folder `css/` dan di dalamnya file `style.css` (kosong dulu). Struktur folder sekarang:

   ```
   NIM_Nama_ProfilCV/
   ├─ index.html
   ├─ css/
   │  └─ style.css     ← baru
   ├─ images/
   └─ README.md
   ```

2. **Latihan 3 cara** (5 menit): kamu akan membuktikan sendiri siapa yang menang. Kerjakan berurutan dan refresh browser setiap kali.

   **a. Inline.** Ubah tag `<h1>` di header:
   ```html {copy=off file="index.html"}
   <h1 style="color: crimson;">Ana Puspita</h1>
   ```

   **b. Internal.** Tambahkan di dalam `<head>` (nama `h1`-mu tetap):
   ```html {copy=off file="index.html"}
   <style>
     h1 { color: teal; }
   </style>
   ```
   Warna apa yang tampil sekarang? Kenapa? *(Jawaban: crimson, karena inline paling kuat.)*

   **c. Eksternal.** Hapus atribut `style` dari (a) dan blok `<style>` dari (b), lalu:
   ```css {copy=off file="css/style.css"}
   h1 {
     color: navy;
   }
   ```
   ```html {copy=off file="index.html"}
   <link rel="stylesheet" href="css/style.css">
   ```
   Tulis `<link>` di dalam `<head>`, setelah `<title>`. Teks judul harus berubah jadi navy.

3. Sekarang **hapus aturan `h1 { color: navy; }`** dari `style.css` supaya file-nya kosong lagi. Yang tersisa hanya baris `<link>` di `index.html`. Mulai dari sini semua CSS kita tulis di file eksternal.

```bash {copy=off}
git add .
git commit -m "chore: tambah css/style.css dan hubungkan ke index.html"
```

### Langkah 3 · Design token: variabel di `:root`
*±4 menit · Chips: `:root`, `--variabel`*

Sebelum mendandani apa pun, kita daftarkan dulu "bahan dasarnya": warna, spasi, dan bentuk. Tulis di bagian **paling atas** `style.css`:

```css {copy=off file="css/style.css" preview="css:tokens"}
:root {
  /* Warna */
  --bg: #f4f6fb;
  --surface: #ffffff;
  --text: #1f2937;
  --muted: #6b7280;
  --accent: #1d4ed8;
  --accent-soft: #dbeafe;
  --on-accent: #ffffff;
  --border: #e5e7eb;

  /* Spasi */
  --space-s: 8px;
  --space-m: 16px;
  --space-l: 24px;

  /* Bentuk & huruf */
  --radius: 12px;
  --font: "Segoe UI", system-ui, sans-serif;
}
```

| Kelompok | Fungsi |
|---|---|
| `--bg`, `--surface` | Latar halaman dan latar kartu |
| `--text`, `--muted` | Warna teks utama dan teks redup |
| `--accent`, `--accent-soft` | Warna aksen dan versi mudanya |
| `--on-accent` | Warna teks **di atas** warna aksen (agar tetap terbaca) |
| `--space-*` | Skala jarak, supaya konsisten |

> [!INFO] **Layar belum berubah, dan itu normal.** Kita baru *mendaftarkan* variabel, belum *memakainya*. Efeknya terlihat mulai langkah berikutnya.

> [!KONSEP] Tidak semua angka harus jadi variabel. Jadikan variabel hanya nilai yang **dipakai berulang** atau yang ingin kamu ubah **bersamaan**.

```bash {copy=off}
git commit -am "style: definisikan CSS variables di :root"
```

### Langkah 4 · Fondasi: reset dan `body`
*±4 menit · Chips: `box-sizing`, pewarisan*

Tambahkan di bawah kode sebelumnya:

```css {copy=off file="css/style.css" preview="css:fondasi" note="Tambahkan di bawah :root"}
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font);
  font-size: 1rem;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
}
```

- `*` menunjuk **semua elemen**. `box-sizing: border-box` membuat hitungan ukuran mudah (lihat A4).
- `margin: 0` menghapus jarak 8px bawaan browser di pinggir halaman.
- Font, `line-height`, dan `color` di `body` **diwariskan** ke semua isi halaman, jadi cukup ditulis sekali.

```bash {copy=off}
git commit -am "style: tambah reset box-sizing dan gaya dasar body"
```

### Langkah 5 · Header
*±6 menit · Chips: padding, border-radius, `text-align`*

```css {copy=off file="css/style.css" preview="css:header"}
header {
  background: var(--accent);
  color: var(--on-accent);
  text-align: center;
  padding: var(--space-l) var(--space-m);
}

header img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid var(--on-accent);
  object-fit: cover;
}

header h1 {
  margin: var(--space-m) 0 var(--space-s);
  font-size: 2rem;
}

header p {
  margin: 0;
  opacity: 0.9;
}
```

| Baris | Fungsinya |
|---|---|
| `header img { ... }` | Selector **turunan**: hanya `<img>` yang ada di dalam `<header>` |
| `border-radius: 50%` | Sudut membulat penuh, foto jadi lingkaran |
| `object-fit: cover` | Foto memenuhi kotak tanpa gepeng, walau bukan persegi |
| `padding: A B` | A untuk atas-bawah, B untuk kiri-kanan |

**Coba:** ubah `width` dan `height` foto jadi 160px. Simpan, lihat hasilnya, lalu kembalikan.

```bash {copy=off}
git commit -am "style: tata header profil"
```

### Langkah 6 · Nav
*±6 menit · Chips: `display`, `inline-block`, `:hover`*

```css {copy=off file="css/style.css" preview="css:nav"}
nav {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  text-align: center;
  padding: var(--space-s) 0;
}

nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

nav li {
  display: inline-block;
}

nav a {
  display: block;
  padding: var(--space-s) var(--space-m);
  color: var(--text);
  text-decoration: none;
  font-weight: 600;
  border-radius: var(--radius);
}

nav a:hover {
  background: var(--accent-soft);
  color: var(--accent);
}
```

- `list-style: none` menghilangkan bullet, dan `padding: 0` menghilangkan indentasi bawaan list.
- `li` dibuat `inline-block` supaya menu berjajar ke samping, tapi tetap bisa diberi ukuran.
- `<a>` bawaannya **inline**, sehingga padding atas-bawah tidak berpengaruh maksimal. Dengan `display: block`, seluruh area menu bisa diklik.
- `:hover` = gaya yang berlaku **saat kursor berada di atas** elemen. (Bonus kecil, karena belum dibahas di kelas.)

> [!WARN] Kalau menumu masih berbaris ke bawah, cek lagi penulisan `nav li { display: inline-block; }`. Ini kesalahan yang paling sering terjadi.

```bash {copy=off}
git commit -am "style: tata navigasi dengan efek hover"
```

### Langkah 7 · Main dan section jadi kartu
*±6 menit · Chips: `max-width`, `margin: auto`, border, box model*

```css {copy=off file="css/style.css" preview="css:section"}
main {
  max-width: 720px;
  margin: var(--space-l) auto;
  padding: 0 var(--space-m);
}

section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: var(--space-l);
  margin-bottom: var(--space-m);
}
```

- `max-width: 720px` membatasi lebar isi supaya nyaman dibaca di layar lebar, dan tetap menyusut di layar kecil.
- `margin: var(--space-l) auto` = atas-bawah 24px, kiri-kanan **otomatis**, sehingga `<main>` berada **di tengah**.
- Tiap `section` mendapat padding di dalam, border tipis, dan jarak di bawahnya (`margin-bottom`). Semua lapisan box model terpakai di sini.

**Coba di DevTools:** klik kanan salah satu kartu → **Inspect** → tab **Computed**. Temukan padding, border, dan margin-nya di diagram box model. Ubah angka `padding` langsung di panel Styles dan lihat kartunya bereaksi.

```bash {copy=off}
git commit -am "style: ubah section menjadi kartu di tengah halaman"
```

### Langkah 8 · Teks: heading dan paragraf
*±5 menit · Chips: `font-size`, `rem`, specificity*

```css {copy=off file="css/style.css" preview="css:teks"}
p {
  margin: 0 0 var(--space-s);
}

h2 {
  margin: 0 0 var(--space-s);
  font-size: 1.5rem;
  color: var(--accent);
}

h3 {
  margin: 0;
  font-size: 1.1rem;
}
```

- Ukuran teks kita tulis dalam `rem` (1rem = 16px), supaya ikut pengaturan ukuran huruf pengguna.
- `h2` memakai warna aksen, jadi heading tiap section punya "benang merah" visual.

[[COBA JAWAB]]
Di Langkah 5 kamu menulis `header p { margin: 0; }`. Sekarang di bawahnya ada `p { margin: 0 0 8px; }`. Kenapa tagline di header **tetap** tanpa margin bawah, padahal `p` ditulis belakangan?
**Jawaban:** `header p` lebih **spesifik** daripada `p`. Kekuatan selector menang atas urutan penulisan (lihat A3).

```bash {copy=off}
git commit -am "style: atur heading dan paragraf"
```

### Langkah 9 · Pendidikan dan Keahlian (id dan class)
*±7 menit · Chips: selector class, selector id*

Di sini kamu memakai **id** dan **class** sekaligus:

```css {copy=off file="css/style.css" preview="css:daftar"}
#pendidikan ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

#pendidikan li {
  border-left: 4px solid var(--accent);
  padding-left: var(--space-m);
  margin-bottom: var(--space-m);
}

.daftar-skill {
  list-style: none;
  margin: 0;
  padding: 0;
}

.daftar-skill li {
  display: inline-block;
  background: var(--accent-soft);
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 600;
  padding: 4px 12px;
  margin: 0 var(--space-s) var(--space-s) 0;
  border-radius: 999px;
}
```

| Selector | Menunjuk |
|---|---|
| `#pendidikan li` | Semua `<li>` **di dalam elemen ber-id** `pendidikan` |
| `.daftar-skill` | Elemen dengan `class="daftar-skill"` (kelas yang kamu tambahkan di Langkah 1) |
| `.daftar-skill li` | `<li>` di dalam elemen berkelas itu, jadi tampil sebagai "pil" |

> [!A11Y] `border-radius: 999px` menghasilkan pil karena nilainya jauh lebih besar dari tinggi elemen, sehingga sudutnya membulat penuh.

Pendidikan sekarang berbentuk garis vertikal berwarna, dan Keahlian berbentuk deretan label. Keduanya dari `<ul>` yang sama-sama tanpa bullet.

```bash {copy=off}
git commit -am "style: tata daftar pendidikan dan keahlian"
```

### Langkah 10 · Kontak, link, dan footer
*±5 menit*

```css {copy=off file="css/style.css" preview="css:kontak"}
#kontak ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

#kontak li {
  margin-bottom: var(--space-s);
}

a {
  color: var(--accent);
}

footer {
  text-align: center;
  color: var(--muted);
  font-size: 0.9rem;
  padding: var(--space-l) var(--space-m);
}
```

**Perhatikan:** aturan `a { color: var(--accent); }` ditulis **setelah** `nav a { color: var(--text); }`. Tapi teks menu tetap berwarna `--text`. Kenapa? *(Selector `nav a` lebih spesifik daripada `a`.)*

```bash {copy=off}
git commit -am "style: tata kontak, link, dan footer"
```

### Langkah 11 · Uji kekuatan variabel: ganti tema
*±6 menit · Chips: `var()`, override, `.tema-gelap`*

Halamanmu sudah selesai didandani. Sekarang buktikan manfaat variabel.

**a. Ganti warna aksen.** Di `:root`, ubah **hanya** `--accent` dan `--accent-soft`, lalu simpan. Seluruh halaman ikut berubah dari dua baris saja. Pilihan palet:

| Tema | `--accent` | `--accent-soft` |
|---|---|---|
| Biru (awal) | `#1d4ed8` | `#dbeafe` |
| Oranye | `#c2410c` | `#ffedd5` |
| Hijau | `#15803d` | `#dcfce7` |
| Ungu | `#7e22ce` | `#f3e8ff` |

**b. Tantangan tema gelap.** Tambahkan aturan ini di **paling bawah** `style.css`:

```css {copy=off file="css/style.css" preview="css:tema"}
.tema-gelap {
  --bg: #0f172a;
  --surface: #1e293b;
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #93c5fd;
  --accent-soft: #1e3a5f;
  --on-accent: #0f172a;
  --border: #334155;
}
```

Lalu di `index.html`, ubah pembuka body menjadi `<body class="tema-gelap">`. Seluruh halaman langsung gelap **tanpa mengubah satu pun aturan lain**. Hapus class-nya untuk kembali ke tema terang.

> [!KONSEP] Inilah kenapa halaman memakai `var()` di mana-mana: yang berubah hanya **nilai variabel**. Minggu 7 kamu akan membuat **tombol** yang menambah dan melepas class `tema-gelap` dengan JavaScript.

Setelah mencoba, kembalikan `<body>` ke kondisi biasa (kecuali kamu mau tema gelap sebagai tampilan default).

```bash {copy=off}
git commit -am "style: tambah tema gelap berbasis CSS variables"
```

### Langkah 12 · Self-check sebelum publikasi
*±4 menit*

[[CHECKLIST id=self-check]]
- [ ] CSS ada di file eksternal `css/style.css`, dan tidak ada `style="..."` atau `<style>` sisa dari latihan Langkah 2.
- [ ] Ada blok `:root` berisi variabel, dan warna dipakai lewat `var()`, bukan ditulis langsung di tiap aturan.
- [ ] Buka DevTools → **Inspect** salah satu section → lihat diagram box model-nya di tab **Computed**.
- [ ] Ubah `--accent`, seluruh halaman ikut berubah.
- [ ] Ubah lebar jendela browser jadi sempit: isi halaman tetap terbaca (belum perlu sempurna, responsif dipelajari minggu depan).
- [ ] CSS lolos validator W3C tanpa error (lihat di bawah).

> [!INFO] **Validasi CSS.** Buka [jigsaw.w3.org/css-validator](https://jigsaw.w3.org/css-validator/) → tab **By direct input** → tempel isi `style.css` → **Check**. Perbaiki semua yang berlabel **Error**. (Peringatan kuning boleh diabaikan dulu.)

---

## BAGIAN C · ±10 menit

## Publikasikan pembaruan

### Langkah 13 · Push dan cek link live
*Chips: `git push`, GitHub Pages*

```bash {copy=off}
git push
```

Tunggu 1–2 menit, lalu buka link GitHub Pages-mu. Tekan `Ctrl`+`Shift`+`R` (hard refresh) supaya browser tidak menampilkan versi lama. Halaman live harus tampil **sama** dengan yang di laptop.

> [!WARN] Kalau tampil di laptop tapi polos di link live: hampir selalu karena path atau huruf besar-kecil di `<link>` (misal `css/Style.css` padahal filenya `style.css`), atau folder `css/` belum ikut ter-commit dan ter-push.

### Langkah 14 · Update README
*Chips: Markdown*

Tambahkan di `README.md`:

- Bagian **Teknologi**: HTML5 dan CSS3 (eksternal, CSS Variables).
- Satu **screenshot** halaman yang sudah didandani.

Commit dan push. Gunakan pesan seperti `docs: perbarui README setelah styling CSS`.

---

## Checklist akhir sesi

[[CHECKLIST id=akhir]]
- [ ] Repo berisi `index.html`, `css/style.css`, `images/`, dan `README.md`.
- [ ] Ada beberapa commit terpisah (satu per langkah), bukan satu commit besar.
- [ ] `style.css` punya `:root` berisi variabel dan dipakai lewat `var()`.
- [ ] Halaman sudah tampil terstyling di link GitHub Pages.
- [ ] README sudah diperbarui.

Semua tercentang? Berarti Tugas 1 kamu sudah punya tampilan. Di Minggu 5 halaman ini akan kita **redesign** dengan Tailwind untuk Tugas 2.

## Tantangan tambahan (opsional, kalau lebih cepat selesai)

1. **Nav menempel di atas saat scroll.** Cari properti `position: sticky` (petunjuk: butuh nilai `top`).
2. **Efek hover di pil keahlian.** Tulis aturan `.daftar-skill li:hover` yang mengubah latar jadi `var(--accent)` dan teks jadi `var(--on-accent)`.
3. **Buat tema kedua.** Selain `.tema-gelap`, buat `.tema-oranye` yang menimpa `--accent` dan `--accent-soft`, lalu coba di `<body>`.

## Troubleshooting

| Masalah | Kemungkinan penyebab dan solusi |
|---|---|
| CSS tidak berpengaruh sama sekali | `<link>` salah letak (harus di `<head>`), `href` salah path, atau nama file tidak sama persis. Cek tab **Network** di DevTools: file `style.css` berstatus 404? |
| Sebagian aturan tidak jalan | Lupa `;` atau `}` di aturan **sebelumnya**. Cek DevTools → **Styles**: deklarasi yang dicoret atau bertanda peringatan menunjukkan letaknya. |
| Warna atau latar hilang setelah pakai variabel | Salah ketik nama variabel (`--Accent` ≠ `--accent`), lupa `var()`, atau variabel didefinisikan di dalam selector lain, bukan `:root`. |
| Ukuran elemen tidak sesuai hitungan | Lupa reset `* { box-sizing: border-box; }` (Langkah 4). |
| `width`/`height` atau margin atas-bawah tidak berlaku pada link/teks | Elemennya `inline`. Ubah ke `display: block` atau `inline-block`. |
| Foto profil tidak bulat / gepeng | `width` dan `height` tidak sama, atau lupa `object-fit: cover`. |
| Aturan yang kutulis "kalah" dari aturan lain | Selector lawan lebih spesifik. Lihat DevTools: aturan yang kalah tampak dicoret. |
| Menu nav berbaris ke bawah | `display: inline-block` belum dipasang pada `nav li`. |
| Tampil di laptop tapi polos di link live | Path atau huruf besar-kecil pada `<link>` tidak cocok, folder `css/` belum di-push, atau cache lama: `Ctrl`+`Shift`+`R`. |

## Kode lengkap

Hasil akhir `css/style.css` setelah semua langkah. Pakai untuk **membandingkan** dengan kodemu (lihat Troubleshooting kalau ada yang berbeda), bukan untuk disalin mentah.

```css {copy=off file="css/style.css"}
:root {
  /* Warna */
  --bg: #f4f6fb;
  --surface: #ffffff;
  --text: #1f2937;
  --muted: #6b7280;
  --accent: #1d4ed8;
  --accent-soft: #dbeafe;
  --on-accent: #ffffff;
  --border: #e5e7eb;

  /* Spasi */
  --space-s: 8px;
  --space-m: 16px;
  --space-l: 24px;

  /* Bentuk & huruf */
  --radius: 12px;
  --font: "Segoe UI", system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font);
  font-size: 1rem;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
}

/* Header */
header {
  background: var(--accent);
  color: var(--on-accent);
  text-align: center;
  padding: var(--space-l) var(--space-m);
}

header img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid var(--on-accent);
  object-fit: cover;
}

header h1 {
  margin: var(--space-m) 0 var(--space-s);
  font-size: 2rem;
}

header p {
  margin: 0;
  opacity: 0.9;
}

/* Nav */
nav {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  text-align: center;
  padding: var(--space-s) 0;
}

nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

nav li {
  display: inline-block;
}

nav a {
  display: block;
  padding: var(--space-s) var(--space-m);
  color: var(--text);
  text-decoration: none;
  font-weight: 600;
  border-radius: var(--radius);
}

nav a:hover {
  background: var(--accent-soft);
  color: var(--accent);
}

/* Main & section */
main {
  max-width: 720px;
  margin: var(--space-l) auto;
  padding: 0 var(--space-m);
}

section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: var(--space-l);
  margin-bottom: var(--space-m);
}

/* Teks */
p {
  margin: 0 0 var(--space-s);
}

h2 {
  margin: 0 0 var(--space-s);
  font-size: 1.5rem;
  color: var(--accent);
}

h3 {
  margin: 0;
  font-size: 1.1rem;
}

/* Pendidikan & Keahlian */
#pendidikan ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

#pendidikan li {
  border-left: 4px solid var(--accent);
  padding-left: var(--space-m);
  margin-bottom: var(--space-m);
}

.daftar-skill {
  list-style: none;
  margin: 0;
  padding: 0;
}

.daftar-skill li {
  display: inline-block;
  background: var(--accent-soft);
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 600;
  padding: 4px 12px;
  margin: 0 var(--space-s) var(--space-s) 0;
  border-radius: 999px;
}

/* Kontak, link, footer */
#kontak ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

#kontak li {
  margin-bottom: var(--space-s);
}

a {
  color: var(--accent);
}

footer {
  text-align: center;
  color: var(--muted);
  font-size: 0.9rem;
  padding: var(--space-l) var(--space-m);
}

/* Tema gelap (tantangan Langkah 11) */
.tema-gelap {
  --bg: #0f172a;
  --surface: #1e293b;
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #93c5fd;
  --accent-soft: #1e3a5f;
  --on-accent: #0f172a;
  --border: #334155;
}
```

Perubahan di `index.html` hanya tiga: baris `<link rel="stylesheet" href="css/style.css">` di `<head>`, `class="daftar-skill"` pada `<ul>` Keahlian, dan (opsional, untuk tantangan tema) `class="tema-gelap"` pada `<body>`.

## Sekilas Minggu 4

Menu di nav tadi kita susun dengan `inline-block`. Itu terasa seperti trik, bukan? Bagaimana kalau kita ingin menu sejajar rapi, atau beberapa kartu berjajar ke samping dan **otomatis turun saat layar HP sempit**? Minggu depan kamu belajar **Flexbox, Grid, dan Responsive Design** untuk menjawabnya.

*Modul Praktis Minggu 3 · Pemrograman Web Dasar (F12.76305) · Universitas Dian Nuswantoro Kediri*
