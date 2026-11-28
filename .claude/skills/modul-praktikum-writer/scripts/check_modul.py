#!/usr/bin/env python3
"""Pemeriksa struktur modul praktikum (Markdown).

Pemakaian: python check_modul.py <berkas.md> [--strict]
Kode keluar: 0 = tidak ada error, 1 = ada error (atau warning saat --strict).

Yang diperiksa:
  ERROR  banner "bahan dasar untuk website" tidak ada
  ERROR  bagian wajib tidak ada (Hero, Sebelum mulai, Bagian A, Bagian B,
         Checklist akhir, Troubleshooting, Kode lengkap)
  ERROR  placeholder {{...}} atau komentar template tersisa
  ERROR  langkah tidak berurutan (### Langkah 1, 2, 3, ...)
  ERROR  pagar kode (```) tidak berpasangan
  ERROR  blok kode ber-info-string tanpa copy=on/off
  ERROR  id [[CHECKLIST id=...]] ganda
  WARN   kurung kode tidak seimbang (blok bahasa berkurung; potongan dengan "..."/"…" dilewati)
  WARN   bagian A tanpa subbagian A1, atau kode subbagian tidak berurutan
  WARN   kode praktikum (Bagian B / Kode lengkap) bertanda copy=on
  WARN   blok Kode lengkap tidak ada
"""
import re
import sys

BRACKET_LANGS = {"css", "js", "javascript", "ts", "json", "c", "cpp", "c++", "java", "php", "go", "rust", "cs", "csharp", "kotlin", "scss"}
PAIRS = {"{": "}", "(": ")", "[": "]"}


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    path = sys.argv[1]
    strict = "--strict" in sys.argv
    text = open(path, encoding="utf-8").read()
    lines = text.split("\n")
    errors, warns = [], []

    # --- banner ---
    if "bahan dasar untuk website" not in text.lower():
        errors.append("Banner 'bahan dasar untuk website modul' tidak ditemukan di awal berkas.")

    # --- placeholder & komentar template ---
    for i, l in enumerate(lines, 1):
        if re.search(r"\{\{[^}]*\}\}", l):
            errors.append(f"Baris {i}: placeholder tersisa -> {l.strip()[:70]}")
    if "<!--" in text and re.search(r"<!--\s*(TEMPLATE|OPSIONAL|WAJIB)", text):
        errors.append("Komentar instruksi template (TEMPLATE/OPSIONAL/WAJIB) masih ada.")

    # --- pagar kode ---
    fences = [i for i, l in enumerate(lines, 1) if l.lstrip().startswith("```")]
    if len(fences) % 2:
        errors.append("Jumlah pagar kode ``` ganjil (ada blok yang tidak tertutup).")

    # --- ambil blok kode ---
    blocks = []  # (start_line, info, body, section_hint)
    section = ""
    in_code = False
    cur = None
    for i, l in enumerate(lines, 1):
        s = l.lstrip()
        if not in_code:
            m = re.match(r"^(#{1,3})\s+(.*)", l)
            if m and len(m.group(1)) <= 2:
                section = m.group(2).strip()
            if s.startswith("```"):
                in_code = True
                cur = [i, s[3:].strip(), [], section]
        else:
            if s.startswith("```"):
                in_code = False
                blocks.append((cur[0], cur[1], "\n".join(cur[2]), cur[3]))
                cur = None
            else:
                cur[2].append(l)

    # --- info-string: copy= wajib ---
    for start, info, body, sec in blocks:
        if "{" in info:
            if not re.search(r"copy=(on|off)", info):
                errors.append(f"Baris {start}: blok kode tanpa copy=on/off -> ```{info[:60]}")
        # kurung seimbang
        lang = info.split()[0].lower() if info else ""
        if lang in BRACKET_LANGS and "…" not in body and "..." not in body:
            stack = []
            ok = True
            # buang string dan komentar sederhana supaya tidak salah hitung
            b = re.sub(r"/\*.*?\*/", "", body, flags=re.S)
            b = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', "", b)
            for ch in b:
                if ch in PAIRS:
                    stack.append(ch)
                elif ch in PAIRS.values():
                    if not stack or PAIRS[stack.pop()] != ch:
                        ok = False
                        break
            if not ok or stack:
                warns.append(f"Baris {start}: kurung tidak seimbang pada blok {lang}.")
        # copy=on pada kode praktikum
        if re.search(r"copy=on", info) and re.search(r"(Langkah|Kode lengkap|BAGIAN B|Praktikum)", sec, re.I):
            warns.append(f"Baris {start}: blok copy=on berada di bagian praktikum ('{sec[:40]}'). Sengaja?")

    # --- bagian wajib ---
    def has(pattern):
        return re.search(pattern, text, re.I | re.M) is not None

    required = {
        "Hero": r"^##\s+Hero\b",
        "Sebelum mulai": r"^###\s+Sebelum mulai",
        "Bagian A": r"^##\s+BAGIAN A\b",
        "Bagian B": r"^##\s+BAGIAN B\b",
        "Checklist akhir": r"^##\s+Checklist akhir",
        "Troubleshooting": r"^##\s+Troubleshooting",
        "Kode lengkap": r"^##\s+Kode lengkap",
    }
    for name, pat in required.items():
        if not has(pat):
            errors.append(f"Bagian wajib tidak ada: {name}")

    # --- subbagian A ---
    a_items = re.findall(r"^###\s+A(\d+)\b", text, re.M)
    if not a_items:
        warns.append("Bagian A tidak punya subbagian bernomor (### A1 · ...).")
    else:
        nums = [int(x) for x in a_items]
        if nums != list(range(1, len(nums) + 1)):
            warns.append(f"Subbagian A tidak berurutan: {nums}")

    # --- langkah berurutan ---
    steps = [int(x) for x in re.findall(r"^###\s+Langkah\s+(\d+)\b", text, re.M)]
    if not steps:
        errors.append("Tidak ada '### Langkah N' di Bagian B.")
    elif steps != list(range(1, len(steps) + 1)):
        errors.append(f"Nomor langkah tidak berurutan: {steps}")

    # --- id checklist ---
    ids = re.findall(r"\[\[CHECKLIST\s+id=([\w-]+)\]\]", text)
    dup = {x for x in ids if ids.count(x) > 1}
    if dup:
        errors.append(f"id checklist ganda: {sorted(dup)}")

    # --- ringkasan ---
    print(f"Berkas : {path}")
    print(f"Langkah: {len(steps)} · Subbagian A: {len(a_items)} · Blok kode: {len(blocks)} · Checklist: {len(ids)}")
    for e in errors:
        print(f"ERROR  {e}")
    for w in warns:
        print(f"WARN   {w}")
    if not errors and not warns:
        print("OK     Tidak ada masalah.")
    elif not errors:
        print("OK     Tidak ada error (ada warning untuk ditinjau).")
    return 1 if errors or (strict and warns) else 0


if __name__ == "__main__":
    sys.exit(main())
