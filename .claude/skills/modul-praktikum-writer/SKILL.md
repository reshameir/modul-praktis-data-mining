---
name: modul-praktikum-writer
description: Menyusun dokumen modul praktikum (teori singkat + langkah-langkah ngoding) dalam format Markdown yang jadi bahan dasar website modul, untuk mata kuliah praktikum pemrograman/teknis apa pun. Wajib dipakai setiap kali dosen, asisten, atau laboran ingin membuat, melanjutkan, atau merapikan modul praktikum, jobsheet, lembar kerja lab, atau panduan ngoding mingguan, walau tidak menyebut kata "skill" atau "modul praktis". Agen mewawancarai pengguna dulu sampai alur praktikum dan materinya lengkap, baru menulis.
---

# Penyusun Modul Praktikum

Skill ini menghasilkan **satu berkas Markdown modul praktikum** per minggu/pertemuan. Berkas itu bukan tampilan akhir: ia dibaca pengguna (dosen) sebagai acuan, lalu diubah menjadi halaman website modul. Karena itu format dan penandanya dibuat konsisten dan mudah dikonversi.

## Kenapa skill ini bekerja dengan wawancara dulu

Modul yang baik bergantung pada hal yang hanya diketahui dosen: apa yang sudah dibahas di kelas teori, di mana mahasiswa biasa tersandung, dan urutan langkah yang masuk akal untuk kelasnya. Kalau agen menebak, hasilnya tampak rapi tapi salah sasaran, dan koreksinya mahal karena satu modul berisi banyak kode yang saling bergantung. Jadi agen bertanya sampai alur dan materinya lengkap, merangkum, meminta konfirmasi, lalu baru menulis.

## Alur kerja

### Langkah 0 · Kumpulkan konteks yang sudah ada (sebelum bertanya)

Jangan menanyakan sesuatu yang sudah tersedia. Cek dulu, tanpa mengumumkannya panjang lebar:
- Berkas di percakapan atau project: rencana pembelajaran/RPS, modul minggu sebelumnya, tugas yang sudah ada.
- Memori atau catatan project bila ada.

Kalau pengguna menyebut situs atau modul lama, baca dulu untuk menangkap gaya, nama variabel/file, dan istilah yang dipakai. Modul baru harus terasa satu keluarga dengan yang lama.

Kalau tidak ada berkas rencana pembelajaran, itu normal: tanyakan saja (lihat pertanyaan opsional di bawah). **Berkas per mata kuliah bersifat opsional**, jangan menahan pekerjaan karenanya.

### Langkah 1 · Wawancara bertahap

Tanyakan dalam 3–4 putaran singkat, bukan satu daftar panjang. Gunakan `references/checklist-wawancara.md` sebagai daftar isi yang harus terjawab. Ringkasnya, lima area:

1. **Konteks:** mata kuliah, minggu/pertemuan, tujuan (Sub-CPMK/capaian), durasi praktikum, prasyarat, bahasa pemrograman dan alat yang dipakai.
2. **Materi:** konsep apa yang dibahas, urutannya, mana yang sudah diajarkan di kelas teori dan mana yang harus dijelaskan ulang di modul, latar belakang mahasiswa (mis. sudah tahu C++ sehingga analogi ke `const` bisa dipakai).
3. **Alur praktikum:** apa yang dibangun (proyek atau tugas), langkah demi langkah dengan hasil yang terlihat di tiap langkah, kode kunci, perkiraan waktu, dan checkpoint awal.
4. **Jebakan:** kesalahan yang sering terjadi dan cara mahasiswa mendeteksinya.
5. **Opsional:** tugas atau pengumpulan, publikasi, tantangan tambahan, teaser minggu berikutnya, widget/preview interaktif, kebijakan salin kode.

Pertanyaan yang jawabannya samar dilanjutkan dengan pertanyaan spesifik, bukan diisi sendiri. Kalau pengguna belum tahu jawabannya, catat sebagai isu terbuka dan lanjutkan.

**Kriteria "sudah cukup" untuk mulai menulis.** Semua ini harus jelas:
- daftar materi yang dibahas beserta urutannya;
- daftar langkah praktikum berurutan, masing-masing dengan hasil yang bisa dilihat mahasiswa;
- kode akhir (kode lengkap) sudah diketahui atau bisa diturunkan dari langkah-langkah, dan pengguna setuju arahnya;
- checkpoint di awal (apa yang harus benar sebelum mulai).

Kalau pengguna hanya memberi garis besar langkah, agen boleh mengusulkan kodenya sendiri, tetapi menandainya jelas di ringkasan supaya pengguna memeriksanya.

### Langkah 2 · Rangkum dan minta konfirmasi

Sebelum menulis satu baris modul, kirim ringkasan pendek: judul dan tujuan, daftar materi, daftar langkah (satu baris per langkah beserta perkiraan menit), bagian opsional mana yang dipakai, kebijakan salin, dan isu terbuka. Tunggu pengguna mengonfirmasi atau mengoreksi. Salah paham yang ketahuan di tahap ini murah; setelah modul jadi, mahal.

### Langkah 3 · Tulis modul

Mulai dari `templates/modul-praktikum.template.md`, dan lihat `references/contoh-modul-m3-css.md` untuk nada dan kedalaman yang diharapkan (jangan menyalin isinya). Konvensi penanda ada di `references/konvensi-komponen.md`.

**Bagian wajib** (urutan tetap):
1. Banner catatan implementasi di atas (menyatakan berkas ini acuan website).
2. Hero: judul, meta (durasi, output), tiga kotak cara pakai.
3. **Sebelum mulai / Checkpoint:** checklist prasyarat.
4. **Bagian A · Teori/pemanasan konsep:** materi singkat, satu topik per subbagian, dengan contoh dan latihan "coba jawab".
5. **Bagian B · Praktikum:** langkah bernomor, masing-masing dengan kode, penjelasan, dan hasil yang terlihat.
6. Checklist akhir sesi.
7. Troubleshooting (tabel masalah → penyebab dan solusi).
8. Kode lengkap (hasil akhir untuk pembanding, bukan untuk disalin mentah).

**Bagian opsional** (hanya bila pengguna menjawab ya; jangan ditulis sebagai kerangka kosong):
- Bagian C · Tugas, pengumpulan, atau publikasi. Tidak semua pertemuan punya ini, dan tempat pengumpulannya berbeda-beda per mata kuliah. **Jangan berasumsi GitHub, Git, atau platform tertentu** kecuali pengguna menyebutnya.
- Tantangan tambahan.
- Sekilas pertemuan berikutnya (teaser).
- Widget interaktif dan preview bertahap.

**Prinsip menulis yang menentukan mutu:**
- **Satu langkah = satu hasil yang terlihat.** Mahasiswa harus bisa mencocokkan layar mereka dengan hasil di akhir langkah. Langkah tanpa hasil terlihat dipecah atau digabung.
- **Kode kumulatif.** Kode di tiap langkah harus benar-benar bisa digabung menjadi Kode Lengkap, tanpa ada baris yang muncul di akhir tapi tidak pernah diperkenalkan. Ini sumber kesalahan paling sering.
- **Jelaskan kenapa, bukan hanya apa.** Tabel "baris → fungsinya" dan analogi ke hal yang sudah mahasiswa kenal membuat kode tidak terasa sebagai mantra.
- **Konsep sebelum kode.** Bagian A mengajarkan konsep, Bagian B memakainya. Tiap konsep di Bagian A sebaiknya punya langkah di Bagian B yang memakainya, dan sebaliknya.
- **Kenali kesalahan yang diam-diam.** Untuk bahasa yang tidak menampilkan error (mis. CSS), ajarkan cara mendeteksinya, dan taruh jebakan itu di Troubleshooting.
- **Perkiraan waktu jujur.** Jumlah menit per bagian harus cocok dengan durasi praktikum yang disebut pengguna.
- **Callout hemat.** Satu callout per gagasan penting, bukan dekorasi.
- **Bahasa** mengikuti pengguna (default Indonesia santai, sapaan "kamu"), dan istilah teknis dijelaskan saat pertama muncul.

Kode praktikum berstatus `copy=off` dan materi `copy=on` secara default, kecuali pengguna menetapkan lain (lihat konvensi).

### Langkah 4 · Verifikasi sebelum menyerahkan

Kode contoh yang salah membuat mahasiswa menyalahkan dirinya sendiri, jadi periksa sebelum mengirim:
1. Jalankan `python scripts/check_modul.py <berkas.md>` untuk memeriksa struktur (bagian wajib, urutan langkah, penanda kode, sisa placeholder, kurung seimbang). Perbaiki semua error; tinjau warning.
2. Untuk kode yang bisa dijalankan (C++, Python, HTML/CSS, dsb.), jalankan atau kompilasi Kode Lengkap di sandbox kalau alat tersedia. Kalau tidak bisa dijalankan, baca ulang dengan teliti dan bilang jujur di ringkasan bahwa belum dijalankan.
3. Periksa konsistensi: nama file, nama variabel/fungsi, dan id yang dipakai di langkah sama dengan di Kode Lengkap; jumlah langkah di hero dan checklist cocok.
4. Periksa jumlah waktu dengan durasi praktikum.

### Langkah 5 · Serahkan

Kirim berkas Markdown dan tutup dengan ringkasan singkat: apa yang ada di modul, hal yang perlu pengguna cek (mis. asumsi tentang HTML/kode awal mahasiswa, bagian yang kodenya belum dijalankan), dan isu terbuka. Jangan mengulang isi modul. Tawarkan langkah berikutnya hanya kalau ada yang nyata (mis. master materi teori atau modul minggu berikutnya).

## Hal yang sengaja tidak dilakukan skill ini

- Tidak menghasilkan HTML atau kode situs. Format website ditentukan pengguna di tempat lain; berkas ini hanya acuan.
- Tidak menulis master materi teori/PPT. Itu dokumen lain.
- Tidak menetapkan platform pengumpulan tugas.
- Tidak menulis modul dari nol tanpa wawancara, kecuali pengguna menyatakan eksplisit ingin asumsi (lalu setiap asumsi ditandai `*Asumsi: ...*` dan dicatat di isu terbuka).

## Berkas dalam skill ini

| Berkas | Dibaca kapan |
|---|---|
| `references/checklist-wawancara.md` | Langkah 1: daftar pertanyaan per area dan contoh pertanyaan lanjutan |
| `templates/modul-praktikum.template.md` | Langkah 3: kerangka modul dengan placeholder `{{...}}` |
| `references/konvensi-komponen.md` | Langkah 3: sintaks penanda (blok kode, callout, checklist, widget) dan aturan salin |
| `references/contoh-modul-m3-css.md` | Langkah 3: contoh modul jadi (CSS Dasar) untuk nada dan kedalaman. Contoh ini memuat perintah Git/GitHub dan bagian publikasi karena mata kuliahnya memakainya; jangan ditiru kecuali pengguna meminta hal serupa |
| `scripts/check_modul.py` | Langkah 4: pemeriksa struktur modul |
