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

## Widget (`src/styles/widgets.css`)

Kerangka: `.viz` (kartu), `.viz-controls` + `.viz-field` (kontrol), `.viz-plot`, `.viz-hint`, `.viz-player` (pemutar langkah), `.viz-info` + `.viz-stats` + `.viz-table` (panel penjelasan), `.viz-btn` (`.primary` untuk aksi utama).

### Palet cluster

Token `--series-1` … `--series-8` di `.viz`. Nilainya palet referensi skill `dataviz` (sama dengan Lab Streamlit), dengan langkah terpisah untuk mode gelap.

| Slot | Terang | Gelap | Simbol |
|---|---|---|---|
| C1 | `#257de0` | `#338ced` | circle |
| C2 | `#f47230` | `#e76624` | square |
| C3 | `#00b894` | `#00a888` | diamond |
| C4 | `#f2a600` | `#d28e05` | triangle-up |
| C5 | `#ee7fac` | `#e24d8b` | cross |
| C6 | `#008a17` | `#0aac23` | star |
| C7 | `#6a4ce2` | `#9887ef` | hexagon |
| C8 | `#ec4647` | `#eb6263` | triangle-down |

Hasil validator (`validate_palette.js --pairs all`, karena scatter menampilkan semua cluster bersamaan): **gagal untuk 8 warna**. Pasangan terburuk: oranye–merah (normal-vision ΔE 9,4 terang / 6,5 gelap), hijau–oranye dan magenta–aqua untuk CVD. Hanya 3 slot pertama yang lolos semua-pasangan.

Karena itu identitas cluster **selalu** dibawa tiga hal sekaligus: warna, simbol marker per cluster, dan label teks (legenda + label C1..Ck di centroid + nama cluster di tabel dan hover). Jangan hapus simbol atau label demi tampilan. K dibatasi maksimal 8.

Teks tetap memakai `--text`/`--muted`, tidak pernah warna series. Titik yang belum punya cluster memakai `--viz-unassigned` (abu-abu).
