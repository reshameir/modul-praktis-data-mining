"""Ubah docs/modul-regresi.md menjadi src/modules/regresi/content.html (pola content.html K-Means).

Jalankan dari root repo:  npm run content:regresi
Draf md tetap sumber kebenaran: ubah md dulu, lalu jalankan skrip ini, jangan edit content.html
dengan tangan. Visual SVG dibuat oleh scripts/svg_regresi.py (penanda [[VISUAL: <kunci> — ...]]).
Blok kode text di Bagian A diberi label berurutan dari TEXT_LABELS; kalau menambah atau
menghapus blok text di md, sesuaikan daftar itu. Hanya memakai pustaka standar Python."""
import html, re, sys
sys.path.insert(0, __import__("os").path.dirname(__file__))
from svg_regresi import VISUALS

SRC, OUT = sys.argv[1], sys.argv[2]
COLAB = "https://colab.research.google.com/github/reshameir/modul-praktis-data-mining/blob/main/notebooks/regresi-praktik.ipynb"
TEXT_LABELS = iter([
    "Regresi linier sederhana", "Garis regresi data suhu",
    "Residual", "Rumus a dan b (slide kuliah)", "Rumus a dan b (bentuk rata-rata)",
    "Rumus MAE", "Rumus MSE", "Rumus RMSE", "Rumus R²", "Rumus MAPE dan MPE",
    "Regresi linier berganda", "Contoh model berganda",
    "Model berganda yang didapat",
])
CHECK_PREFIX = {"pra": "pra", "cek-awal": "cek", "self-check": "sc", "akhir": "end"}
CALLOUT = {"INFO": "callout", "KONSEP": "callout concept", "WARN": "callout warn", "OK": "callout ok", "A11Y": "callout a11y"}
SECTION_ID = {"Checklist akhir sesi": "checklist", "Tantangan tambahan (opsional)": "tantangan",
              "Troubleshooting": "troubleshooting", "Kode lengkap": "kode-lengkap"}


def inline(s):
    codes = []
    def keep(m):
        codes.append("<code>" + html.escape(m.group(1), quote=False) + "</code>")
        return f"\x00{len(codes) - 1}\x00"
    s = re.sub(r"`([^`]+)`", keep, s)
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", s)
    s = s.replace("Shift+Enter", "<kbd>Shift</kbd>+<kbd>Enter</kbd>")
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], s)


def table(rows):
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    head, body = cells[0], cells[2:]
    o = ['  <div class="tbl">', "    <table>",
         "      <thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead>", "      <tbody>"]
    o += ["        <tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body]
    o += ["      </tbody>", "    </table>", "  </div>"]
    return o


def code_block(lang, attrs, body):
    a = dict(re.findall(r'(\w+)="([^"]*)"', attrs))
    copy = re.search(r"copy=(on|off)", attrs).group(1)
    label = a.get("file") or next(TEXT_LABELS)
    parts = [f'data-lang="{lang}"', f'data-file="{html.escape(label)}"']
    if "note" in a:
        parts.append(f'data-note="{html.escape(a["note"])}"')
    if copy == "off":
        parts.append('data-copy="off"')
    assert "</script" not in body
    return [f'  <div class="cb" {" ".join(parts)}>', '<script type="text/plain">', body.rstrip("\n"), "</script>", "  </div>"]


def chips(line):
    m = re.match(r"\*(.+?)\*$", line.strip())
    bits = [b.strip() for b in m.group(1).split("·")]
    out = []
    for b in bits:
        if b.startswith("Chips:"):
            out += [c.strip() for c in b[6:].split(",")]
        else:
            out.append(b)
    return '<div class="chips">' + "".join(f'<span class="chip">{html.escape(c)}</span>' for c in out) + "</div>"


lines = open(SRC, encoding="utf8").read().split("\n")
start = lines.index("## Hero")
lines = lines[start + 1:]

out = ["<!-- Isi case Regresi Linier. Fragmen HTML biasa: disisipkan apa adanya ke dalam layout case.",
       "     Sumber teks: docs/modul-regresi.md. Kalau isi diubah, ubah keduanya.",
       "     Dibuat dari md dengan skrip konversi; visual SVG inline memakai class .fig di widgets.css.",
       "     Contoh kode ditulis di dalam <div class=\"cb\"> sebagai script type=\"text/plain\".",
       "     data-copy=\"off\" = kode praktikum, sengaja dikunci supaya diketik sendiri di Colab. -->", ""]

i = 0
open_block = None  # "section" | None
part = None
first_para_in_step1 = False


def close():
    global open_block
    if open_block:
        out.append("</section>")
        out.append("")
        open_block = None


# ---------- HERO ----------
hero = []
while not lines[i].startswith("---"):
    hero.append(lines[i]); i += 1
h = [l for l in hero if l.strip()]
eyebrow = h[0].strip("*")
title = h[1][2:]
lead = h[2]
meta_lines = [l for l in h if l.startswith("- ") and not l.startswith("- [ ]")]
meta = [l[2:] for l in meta_lines]
howto = []
k = h.index(meta_lines[-1]) + 1
while not h[k].startswith("###"):
    howto.append((h[k].strip("*"), h[k + 1])); k += 2
checks = [l[6:] for l in h if l.startswith("- [ ]")]
out += ['<!-- ============================== HERO ============================== -->',
        '<section class="hero" id="mulai">',
        f'  <span class="eyebrow">{html.escape(eyebrow)}</span>',
        f"  <h1>{inline(title)}</h1>",
        f'  <p class="lead">{inline(lead)}</p>',
        '  <ul class="meta-row">'] + [f"    <li>{inline(m)}</li>" for m in meta] + ["  </ul>", "", '  <div class="howto">']
for t, d in howto:
    d = inline(d)
    d = d.replace("Tombol Open in Colab", 'Tombol <span class="tag-demo">Open in Colab</span>')
    d = d.replace("Kode di modul ini tidak bisa disalin", 'Kode berlabel <span class="tag-demo">Ketik sendiri</span> tidak bisa disalin')
    d = d.replace("Klik Tandai selesai", 'Klik <span class="tag-demo">Tandai selesai</span>')
    out.append(f"    <div><b>{html.escape(t)}</b>{d}</div>")
out += ["  </div>", "", "  <h3>Sebelum mulai</h3>", '  <ul class="checklist">']
out += [f'    <li><label><input type="checkbox" id="pra-{n + 1}"><span>{inline(c)}</span></label></li>' for n, c in enumerate(checks)]
out += ["  </ul>", "</section>", ""]

# ---------- BODY ----------
para = []
step_no = 0


def flush_para():
    global para, first_para_in_step1
    if para:
        out.append(f"  <p>{inline(' '.join(para))}</p>")
        para = []
        if first_para_in_step1:
            out.extend(['  <div class="colab-row">',
                    f'    <a class="colab-btn" href="{COLAB}" target="_blank" rel="noopener">▶ Open in Colab</a>',
                    "    <small>Terbuka di tab baru. Butuh login akun Google.</small>", "  </div>"])
            first_para_in_step1 = False


n_steps = sum(1 for l in lines if l.startswith("### Langkah "))
while i < len(lines):
    l = lines[i]
    s = l.strip()
    if s == "---" or s == "":
        flush_para(); i += 1; continue
    m = re.match(r"## BAGIAN ([AB]) · (.+)$", l)
    if m:
        flush_para(); close()
        letter, dur = m.groups()
        i += 1
        while not lines[i].strip(): i += 1
        h2 = lines[i][3:]; i += 1
        while not lines[i].strip(): i += 1
        intro = lines[i]; i += 1
        label = f"Bagian {letter} · {dur}" + (f" · {n_steps} langkah" if letter == "B" else "")
        out += [f'<!-- ============================== BAGIAN {letter} ============================== -->',
                f'<div class="part" id="bagian-{letter.lower()}">', f'  <div class="part-label">{label}</div>',
                f"  <h2>{inline(h2)}</h2>", f"  <p>{inline(intro)}</p>", "</div>", ""]
        continue
    m = re.match(r"### (A\d) · (.+)$", l)
    if m:
        flush_para(); close()
        code, t = m.groups()
        ch = chips(lines[i + 1]); i += 2
        out += [f"<!-- {code} -->", f'<section class="block" id="{code.lower()}">', '  <div class="block-head">',
                f'    <div class="block-num">{code}</div>', '    <div class="block-title">', f"      <h2>{inline(t)}</h2>",
                f"      {ch}", "    </div>", "  </div>"]
        open_block = "section"
        continue
    m = re.match(r"### Langkah (\d+) · (.+)$", l)
    if m:
        flush_para(); close()
        n, t = m.groups()
        ch = chips(lines[i + 1]); i += 2
        out += [f"<!-- Langkah {n} -->", f'<section class="block step" id="langkah-{n}" data-step>', '  <div class="block-head">',
                f'    <div class="block-num"><span>{n}</span></div>', '    <div class="block-title">', f"      <h2>{inline(t)}</h2>",
                f"      {ch}", "    </div>", "  </div>"]
        open_block = "section"
        first_para_in_step1 = n == "1"
        continue
    m = re.match(r"## (.+)$", l)
    if m and m.group(1) in SECTION_ID:
        flush_para(); close()
        t = m.group(1)
        if t == "Checklist akhir sesi":
            out.append('<!-- ============================== PENUTUP ============================== -->')
        out += [f'<section class="block" id="{SECTION_ID[t]}">', f"  <h2>{inline(t)}</h2>"]
        open_block = "section"; i += 1; continue
    if s.startswith("> [!"):
        flush_para()
        m = re.match(r"> \[!(\w+)\] \*\*(.+?)\*\*\s*$", s)
        kind, label = m.groups()
        label = label[:-1] if label.endswith(".") else label
        body = []
        i += 1
        while i < len(lines) and lines[i].startswith(">"):
            body.append(lines[i][1:].strip()); i += 1
        out += [f'  <div class="{CALLOUT[kind]}">', f'    <span class="callout-label">{inline(label)}</span>',
                f"    <p>{inline(' '.join(body))}</p>", "  </div>"]
        continue
    if s == "[[COBA JAWAB]]":
        flush_para()
        i += 1
        q = []
        while not lines[i].startswith("**Jawaban:**"):
            q.append(lines[i]); i += 1
        ans = lines[i][len("**Jawaban:**"):].strip(); i += 1
        out += ['  <div class="callout quiz">', '    <span class="callout-label">Coba jawab</span>',
                f"    <p>{inline(' '.join(q))}</p>", '    <details class="answer">', "      <summary>Lihat jawaban</summary>",
                f"      <p>{inline(ans)}</p>", "    </details>", "  </div>"]
        continue
    m = re.match(r"\[\[CHECKLIST id=([\w-]+)\]\]", s)
    if m:
        flush_para()
        pre = CHECK_PREFIX[m.group(1)]
        i += 1
        items = []
        while i < len(lines) and lines[i].startswith("- [ ]"):
            items.append(lines[i][6:]); i += 1
        out.append('  <ul class="checklist">')
        out += [f'    <li><label><input type="checkbox" id="{pre}-{n + 1}"><span>{inline(c)}</span></label></li>' for n, c in enumerate(items)]
        out.append("  </ul>")
        continue
    m = re.match(r"\[\[WIDGET: ([\w-]+)((?: [\w-]+=[\w-]+)*)\]\]$", s)
    if m:
        flush_para()
        attrs = "".join(f' data-{k}="{v}"' for k, v in re.findall(r"([\w-]+)=([\w-]+)", m.group(2)))
        out.append(f'  <div data-widget="{m.group(1)}"{attrs}></div>')
        i += 1; continue
    m = re.match(r"\[\[VISUAL: ([\w-]+) — ", s)
    if m:
        flush_para()
        fn, cls, cap = VISUALS[m.group(1)]
        c = "fig narrow" if cls == "narrow" else "fig"
        out += [f"  <!-- Visual: {m.group(1)} (SVG inline; ikut tema lewat class di widgets.css) -->", f'  <figure class="{c}">',
                "    " + fn(), f"    <figcaption>{inline(cap)}</figcaption>", "  </figure>"]
        i += 1; continue
    m = re.match(r"```(\w+) \{(.*)\}$", s)
    if m:
        flush_para()
        lang, attrs = m.groups()
        i += 1; body = []
        while lines[i] != "```":
            body.append(lines[i]); i += 1
        i += 1
        out += code_block(lang, attrs, "\n".join(body))
        continue
    if s.startswith("|"):
        flush_para()
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            rows.append(lines[i]); i += 1
        out += table(rows); continue
    if re.match(r"(- |\d+\. )", s):
        flush_para()
        ordered = bool(re.match(r"\d+\. ", s))
        items = []
        while i < len(lines) and re.match(r"(- |\d+\. )", lines[i]):
            items.append(re.sub(r"^(- |\d+\. )", "", lines[i])); i += 1
        out.append('  <ol class="steps-list">' if ordered else "  <ul>")
        out += [f"    <li>{inline(t)}</li>" for t in items]
        out.append("  </ol>" if ordered else "  </ul>")
        continue
    para.append(s); i += 1

flush_para(); close()
while out and out[-1] == "":
    out.pop()
open(OUT, "w", encoding="utf8", newline="\n").write("\n".join(out) + "\n")
print("ok", OUT, "steps:", n_steps)
