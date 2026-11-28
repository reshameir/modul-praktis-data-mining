# Design System · Situs Modul Penambangan Data

Design system ini diturunkan dari situs modul PWEB. Acuan lengkap token dan class (hero, part, block/step, callout, checklist, tabel, blok kode) ada di dokumen PWEB:

`d:\RESHA\Kerja\Perkuliahan\Pemrograman Web Dasar\Website\modul-praktis-minggu-2-pweb\docs\design-system.md`

Dokumen ini hanya mencatat **perbedaannya**. Sumber kebenaran tetap kode: `src/styles/base.css` dan `src/styles/portal.css`.

## Perbedaan dari PWEB

| Hal | PWEB | Situs ini |
|---|---|---|
| `--accent` terang / gelap | `#c2410c` / `#fb923c` (oranye) | `#0f766e` / `#2dd4bf` (teal) |
| `--accent-soft` terang / gelap | `#fff0e6` / `#2c1c10` | `#e3f3ef` / `#0e2724` |
| Prefix localStorage | `pwd-` | `pdm-` (`pdm-theme`, `pdm-<id>-progress`, `pdm-<id>-checks`) |
| Kotak brand di topbar | `M{minggu}` | `short` dari registry (mis. `KM`) |
| Label di kartu portal | `Minggu N` | `tagLabel()`: `Minggu 9–10`, `Fondasi`, atau `Pengayaan` |
| Progres langkah | selalu tampil | hanya tampil kalau `steps > 0` |

## Yang dibuang dari `base.css` PWEB

Komponen khusus materi web: anatomy, folder compare, wireframe/X-Ray (termasuk token `--x-*`), element reference grid, box model, dan playground PHP.

CSS blok kode (`.cb`, highlight token, `data-copy="off"`) **masih disimpan** untuk contoh kode Python nanti, walaupun `code-block.js` belum disalin.

## Belum ada (menyusul bersama widget)

- Palet warna cluster untuk scatter dan kanvas. Ini perlu dicek dengan skill `dataviz` saat sesi widget: warna harus bisa dibedakan di tema terang dan gelap, dan tidak bertabrakan dengan `--accent`.
- Class kerangka widget (toolbar pemutar langkah, area kanvas).
