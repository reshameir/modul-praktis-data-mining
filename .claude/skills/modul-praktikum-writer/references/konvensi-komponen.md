# Konvensi Penanda Modul

Berkas modul adalah Markdown biasa ditambah beberapa penanda supaya mudah diubah menjadi halaman website. Penanda ini **tidak mengikat teknologi web tertentu**: ia hanya menyatakan maksud (mis. "blok ini tidak boleh disalin", "di sini ada widget"), dan pembuat situs memutuskan cara menampilkannya.

## Banner wajib di awal berkas

Setiap modul dibuka dengan catatan yang menjelaskan statusnya sebagai acuan, supaya siapa pun yang membuka berkas ini (termasuk agen lain) tidak mengira ini tampilan akhir:

```markdown
> **Dokumen ini adalah bahan dasar untuk website modul, bukan tampilan akhir.**
> Bagian bertanda `[[...]]` dan info-string pada blok kode adalah instruksi untuk implementasi.
> Semua teks di luar itu adalah konten yang akan dibaca mahasiswa.
```

Lalu bagian **Catatan implementasi (tidak tampil ke mahasiswa)** yang memuat: konvensi info-string yang dipakai di berkas ini, urutan langkah beserta kunci preview (bila ada), dan asumsi tentang kode awal mahasiswa.

## Blok kode

Info-string ditulis setelah bahasa, dalam kurung kurawal:

````markdown
```css {copy=off file="css/style.css" preview="css:header" note="Tambahkan di bawah :root"}
...
```
````

| Atribut | Wajib | Arti |
|---|---|---|
| `copy=on` / `copy=off` | ya | `off` = kode praktikum yang harus diketik sendiri. `on` = contoh materi yang boleh disalin. |
| `file="..."` | disarankan | Nama berkas di kepala blok. Untuk perintah terminal cukup `Terminal`. |
| `preview="<jenis>:<kunci>"` | opsional | Meminta pratinjau hasil kumulatif (Sebelum/Sesudah) sampai langkah ini. Jenis pratinjau ditentukan situs; tanyakan ke pengguna apa yang tersedia. |
| `note="..."` | opsional | Petunjuk posisi kode, mis. "Tambahkan di bawah kode sebelumnya". |

**Aturan default salin:** blok di Bagian A (materi) `copy=on`; blok di Bagian B (langkah) dan Kode Lengkap `copy=off`. Perintah terminal ikut `off` kecuali pengguna memutuskan lain. Tuliskan `copy=` secara eksplisit di setiap blok supaya tidak ada keraguan. Teks biasa (paragraf, tabel, callout, kode inline) selalu boleh disalin.

Kalau pengguna tidak punya kebijakan salin, hapus atribut `copy` dan jelaskan di catatan implementasi.

## Callout

Ditulis sebagai blockquote dengan label:

| Label | Dipakai untuk |
|---|---|
| `> [!INFO]` | Informasi tambahan, tips, cara cek hasil |
| `> [!KONSEP]` | Gagasan inti yang harus diingat |
| `> [!WARN]` | Jebakan atau kesalahan yang sering terjadi |
| `> [!A11Y]` | Praktik baik / aksesibilitas / kebiasaan profesional |
| `> [!OK]` | Penguatan atau contoh nyata yang sedang dipakai |

Satu callout per gagasan penting. Jangan memakai callout untuk seluruh paragraf.

## Komponen lain

| Penanda | Arti | Catatan |
|---|---|---|
| `[[COBA JAWAB]]` | Pertanyaan latihan dengan jawaban tersembunyi | Tulis pertanyaan, lalu `**Jawaban:** ...` |
| `[[CHECKLIST id=...]]` | Daftar centang yang progresnya tersimpan | Diikuti butir `- [ ]`; id unik dalam modul |
| `[[WIDGET: nama]]` | Elemen interaktif kecil | Sertakan satu kalimat tentang perilakunya; hanya bila pengguna menginginkan |
| `[[TANDAI SELESAI]]` | Tombol penanda progres di akhir tiap langkah | Cukup dicatat sekali di catatan implementasi, situs yang menambahkannya |
| `*Chips: a, b, c*` | Label kata kunci di bawah judul langkah/subbagian | Opsional |

## Struktur judul

| Tingkat | Dipakai untuk |
|---|---|
| `#` | Judul modul (satu kali) |
| `##` | Bagian besar: Hero, Bagian A, Bagian B, Bagian C, Checklist akhir, Troubleshooting, Kode lengkap |
| `###` | Subbagian materi (`### A1 · ...`) dan langkah (`### Langkah N · ...`) |

Langkah bernomor berurutan tanpa loncat (1, 2, 3...). Subbagian materi diberi kode A1, A2, ... supaya bisa dirujuk dari langkah ("lihat A3").

## Ringkasan pra-serah

Sebelum menyerahkan, `scripts/check_modul.py` memeriksa: banner ada, bagian wajib ada, langkah berurutan, setiap blok kode ber-info-string punya `copy=`, tidak ada placeholder `{{...}}` yang tersisa, dan kurung kode seimbang.
