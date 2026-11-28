# Checklist Wawancara

Daftar isi yang harus terjawab sebelum modul ditulis. Bukan formulir untuk dibacakan: tanyakan bertahap dalam bahasa pengguna, lewati yang sudah terjawab dari berkas atau percakapan, dan susun pertanyaan lanjutan dari jawaban sebelumnya. Kerjakan dalam 3–4 putaran.

## Putaran 1 · Konteks dan tujuan

| Yang perlu diketahui | Contoh pertanyaan |
|---|---|
| Mata kuliah dan pertemuan | "Ini modul untuk mata kuliah dan minggu/pertemuan ke berapa?" |
| Tujuan (Sub-CPMK / capaian) | "Apa yang harus bisa dilakukan mahasiswa di akhir sesi ini?" |
| Durasi praktikum | "Praktikumnya berapa menit? Apakah dipandu bersama (ngoding bareng) atau mandiri?" |
| Prasyarat | "Apa yang harus sudah dikuasai atau terinstal sebelum mulai?" |
| Bahasa dan alat | "Bahasa pemrograman, editor, dan alat apa yang dipakai? Windows/Mac/Linux?" |
| Berkas mata kuliah (opsional) | "Apakah ada berkas rencana pembelajaran atau modul minggu lalu yang bisa jadi acuan?" |
| Bahasa modul | "Modul ditulis dalam bahasa apa dan senyaman apa nadanya?" |

Kalau ada modul sebelumnya, baca untuk meniru struktur, penamaan, dan gaya, lalu tanyakan hanya yang berbeda.

## Putaran 2 · Materi

| Yang perlu diketahui | Contoh pertanyaan |
|---|---|
| Daftar konsep | "Konsep apa saja yang dibahas di pertemuan ini, dan urutan yang kamu inginkan?" |
| Pembagian dengan kelas teori | "Mana yang sudah dijelaskan di kelas teori, dan mana yang perlu dijelaskan ulang di modul?" |
| Kedalaman | "Untuk tiap konsep, cukup dikenalkan atau harus dikuasai?" |
| Latar mahasiswa | "Mereka sudah kenal apa sebelumnya (mis. C++)? Ada analogi yang biasanya berhasil?" |
| Konsep yang sengaja ditunda | "Ada topik yang sengaja belum dibahas dan hanya disebut sekilas?" |

Jawaban "semua saja" perlu dipecah: minta pengguna menyebut topik per topik, karena tiap topik menjadi satu subbagian di Bagian A.

## Putaran 3 · Alur praktikum

Ini area terpenting. Tuntaskan sebelum menulis.

| Yang perlu diketahui | Contoh pertanyaan |
|---|---|
| Hasil akhir | "Di akhir praktikum, apa yang sudah jadi dan bisa dilihat mahasiswa?" |
| Titik awal | "Mahasiswa mulai dari apa: proyek kosong, kode dari minggu lalu, atau berkas yang disediakan?" |
| Urutan langkah | "Bisa sebutkan langkahnya berurutan, dari awal sampai jadi?" |
| Hasil per langkah | "Setelah langkah ini, apa yang berubah di layar atau output?" |
| Kode kunci | "Ada kode atau perintah tertentu yang harus muncul di langkah ini?" |
| Checkpoint awal | "Apa yang harus benar dulu sebelum mulai, dan bagaimana mahasiswa mengeceknya?" |
| Perkiraan waktu | "Kira-kira berapa menit per bagian?" |
| Titik uji sendiri | "Ada momen mahasiswa diminta membuktikan sesuatu sendiri (mis. mengubah nilai lalu melihat efeknya)?" |

Kalau pengguna hanya memberi garis besar, tawarkan: "Aku usulkan kodenya, kamu cek di ringkasan ya?" lalu tandai kode usulan.

## Putaran 4 · Jebakan dan opsional

| Yang perlu diketahui | Contoh pertanyaan |
|---|---|
| Kesalahan umum | "Kesalahan apa yang paling sering dialami mahasiswa di materi ini?" |
| Cara mendeteksi | "Bagaimana mereka biasanya menemukan kesalahannya (pesan error, alat debug, dsb.)?" |
| Tugas/pengumpulan (opsional) | "Ada tugas atau pengumpulan di pertemuan ini? Kalau ada, dikumpulkan lewat mana dan apa syaratnya?" |
| Publikasi (opsional) | "Ada hasil yang dipublikasikan atau di-deploy?" |
| Tantangan tambahan | "Perlu tantangan opsional untuk yang cepat selesai?" |
| Teaser | "Perlu sekilas tentang pertemuan berikutnya?" |
| Interaktif | "Ada bagian yang enak dibuat widget atau preview bertahap (Sebelum/Sesudah)?" |
| Kebijakan salin | "Kode praktikum dibuat tidak bisa disalin (ketik sendiri), materi tetap bisa?" |
| Kontrol versi | "Apakah mahasiswa diminta menyimpan progres per langkah (mis. commit)? Kalau ya, pakai apa?" |

Bagian opsional hanya masuk ke modul kalau pengguna menjawab ya. Jangan menulis "tidak ada tugas" sebagai isi; cukup tidak membuat bagiannya.

## Kriteria cukup untuk menulis

Semua ini sudah jelas: (1) daftar materi berurutan, (2) daftar langkah praktikum berurutan dengan hasil terlihat, (3) kode akhir diketahui atau disetujui arahnya, (4) checkpoint awal, (5) durasi. Setelah itu buat ringkasan konfirmasi dengan format:

```
Judul & tujuan: ...
Durasi: ... menit (A ±.. · B ±.. [· C ±..])
Materi (Bagian A): 1) ... 2) ... 3) ...
Langkah praktikum (Bagian B): 1) ... (±n menit) 2) ...
Checkpoint awal: ...
Bagian opsional dipakai: tugas/pengumpulan · tantangan · teaser · widget/preview
Kebijakan salin: kode praktikum off, materi on (atau ...)
Yang kuusulkan sendiri (mohon dicek): ...
Isu terbuka: ...
```
