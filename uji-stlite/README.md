# Uji cepat stlite: K-Means Lab di browser

Tujuan: mengukur apakah K-Means Lab (Streamlit, `referensi/kmeans/`) masih layak dipakai kalau dijalankan sepenuhnya di browser lewat stlite (Pyodide), di laptop lab dan di HP. Hasilnya dipakai untuk memutuskan arah pilot. Folder ini **bukan bagian dari situs final**.

Halaman `index.html` memuat kode Python asli tanpa diubah. Panel kecil di pojok kanan bawah mencatat:

- waktu sampai judul tampil dan sampai tab siap (sejak halaman dibuka),
- transfer jaringan halaman (MB). Angka ini **tidak** mencakup Pyodide dan paket Python, karena keduanya diunduh oleh web worker. Untuk total yang benar, buka DevTools (F12) → tab Network → baca angka "transferred" di bawah,
- status kanvas (`streamlit-drawable-canvas` adalah komponen pihak ketiga dan bisa gagal di stlite),
- jeda tiap interaksi (klik tombol, pindah tab, ubah input) dalam milidetik. Jeda dihitung sampai tampilan berhenti berubah, jadi angkanya kasar.

## Cara menjalankan

Dari folder root repo:

```bash
python -m http.server 8000 --bind 0.0.0.0
```

- Laptop: buka `http://localhost:8000/uji-stlite/`
- HP (di WiFi yang sama): buka `http://<IP-laptop>:8000/uji-stlite/`. IP laptop bisa dilihat dengan `ipconfig`. Windows Firewall mungkin meminta izin untuk Python; izinkan hanya untuk jaringan privat.

Halaman harus dibuka lewat server, bukan dengan klik dua kali file HTML, karena file `.py` diambil dengan `fetch`.

## Skenario uji (sama untuk tiap perangkat)

1. **Muat dingin:** buka di jendela incognito/private, tunggu sampai tab muncul.
2. Di tab **Step-by-Step**, klik **Berikutnya ▶** lima kali.
3. Ubah **K** dari 5 ke 3 di sidebar.
4. Buka tab **3D**, putar grafiknya.
5. Buka tab **Cari K Optimal** (yang paling berat: menjalankan K-Means berkali-kali plus Silhouette).
6. Pilih sumber data **Gambar titik sendiri**, coba gambar titik di kanvas.
7. Klik **Salin hasil** di panel, tempel ke tabel di bawah.
8. **Muat hangat:** tutup tab, buka lagi di jendela biasa (cache browser terpakai), catat waktu muatnya.

## Hasil

| Perangkat | Browser | Muat dingin (s) | Muat hangat (s) | Transfer (MB) | Jeda Berikutnya (ms) | Jeda Cari K (ms) | Kanvas | Catatan |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

### Kesimpulan (2026-11-28)

- Edge headless di laptop pemilik (8 core, 16 GB, tanpa cache): muat dingin **166 s** sampai tab muncul. Klik "Berikutnya" butuh 0,6–11 s.
- Uji manual pemilik di laptop: app termuat dan jalan, tapi **sangat berat, terutama saat menghitung**. UX dinilai buruk untuk kelas.
- Keputusan: stlite/Pyodide **tidak dipakai** untuk widget. Pilot dibangun dengan teknologi web murni (Astro + JS), sesuai lapis 1 di brief.

## Patokan keputusan

Ini usulan dan masih bisa diubah:

- **Muat dingin > 30 s di laptop lab, atau tidak jalan di HP:** stlite tidak layak untuk kelas. Lanjutkan rencana awal (widget JS) dan perlakukan Pyodide sebagai opsional.
- **Jeda Berikutnya > 1 s:** step-by-step dengan Python di browser terasa lambat. Ini memperkuat alasan menulis algoritma sendiri di JS.
- **Bayangkan satu kelas (~40 laptop) memuat bersamaan:** kalikan angka transfer dengan 40 untuk memperkirakan beban WiFi lab.
