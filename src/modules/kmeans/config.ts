/* Konfigurasi case K-Means: daftar isi sidebar dan konfigurasi klien. */
import type { TocGroup, ModulConfig } from "../../layouts/types";

export const toc: TocGroup[] = [
  {
    title: "Mulai",
    items: [
      { href: "#mulai", num: "•", label: "Pengantar" },
      { href: "#coba", num: "▶", label: "Coba: K-Means langkah demi langkah" },
      { href: "#rencana", num: "•", label: "Yang akan ada di modul ini" },
    ],
  },
];

export const config: ModulConfig = {};
