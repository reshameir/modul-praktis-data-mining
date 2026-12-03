"""SVG inline untuk modul regresi, dipakai scripts/buat_content_regresi.py.
Memakai class .fig di src/styles/widgets.css supaya ikut tema terang/gelap. Identitas
kelompok dibawa bentuk marker + label, bukan warna saja. VISUALS: kunci -> (fungsi, kelas, caption)."""
import random

def f(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s

def T(x, y, s, cls="", anchor=None, extra=""):
    a = f' text-anchor="{anchor}"' if anchor else ""
    c = f' class="{cls}"' if cls else ""
    return f'<text x="{f(x)}" y="{f(y)}"{a}{c}{extra}>{s}</text>'

def marker(id_):
    return (f'<defs><marker id="{id_}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto-start-reverse"><path class="arrow" d="M0 0L10 5L0 10Z"/></marker></defs>')

def circ(x, y, cls, r=4.5):
    return f'<circle class="{cls} pt" cx="{f(x)}" cy="{f(y)}" r="{r}"/>'

def sq(x, y, cls, s=9):
    return f'<rect class="{cls} pt" x="{f(x - s / 2)}" y="{f(y - s / 2)}" width="{s}" height="{s}"/>'

def dia(x, y, cls, r=6):
    return f'<path class="{cls} pt" d="M{f(x)} {f(y - r)}L{f(x + r)} {f(y)}L{f(x)} {f(y + r)}L{f(x - r)} {f(y)}Z"/>'

def svg(vb, label, body, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<svg{c} viewBox="{vb}" role="img" aria-label="{label}">{"".join(body)}</svg>'

# Data slide suhu vs cacat
SX = [24, 22, 21, 20, 22, 19, 20, 23, 24, 25]
SY = [10, 5, 6, 3, 6, 4, 5, 9, 11, 13]
A, B = -9728 / 360, 14 / 9
YBAR = 7.2

# ---------------------------------------------------------------- 1 tiga-pertanyaan
def _card(x, y, w, h, kind):
    o = []
    acc = kind == "reg"
    o.append(f'<rect class="{"box-acc" if acc else "box"}" x="{x}" y="{y}" width="{w}" height="{h}" rx="10"/>')
    title = {"reg": "Regresi", "cls": "Klasifikasi", "clu": "Clustering"}[kind]
    q = {"reg": ["Berapa jam tiket", "ini selesai?"],
         "cls": ["Apakah tiket ini melewati", "batas 8 jam?"],
         "clu": ["Jenis tiket apa saja", "yang sering muncul?"]}[kind]
    ans = {"reg": "Jawaban: angka (mis. 5,2 jam)", "cls": "Jawaban: kategori (Ya / Tidak)",
           "clu": "Data tanpa jawaban: kelompok"}[kind]
    o.append(T(x + 14, y + 24, title, "b"))
    if acc:
        o.append(T(x + w - 14, y + 24, "topik hari ini", "sm mut", "end"))
    o.append(T(x + 14, y + 44, q[0], "sm"))
    o.append(T(x + 14, y + 60, q[1], "sm"))
    ax0, ay0, aw, ah = x + 22, y + 72, w - 44, h - 116
    o.append(f'<path class="ax" d="M{ax0} {ay0}V{ay0 + ah}H{ax0 + aw}"/>')
    P = lambda u, v: (ax0 + 6 + u * (aw - 12), ay0 + ah - 6 - v * (ah - 12))
    if kind == "reg":
        pts = [(0.05, 0.12), (0.15, 0.3), (0.25, 0.22), (0.35, 0.45), (0.45, 0.38), (0.55, 0.6), (0.65, 0.52),
               (0.75, 0.75), (0.85, 0.7), (0.95, 0.9)]
        x1, y1 = P(0, 0.12); x2, y2 = P(1, 0.88)
        o.append(f'<path class="acc-ln" d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}"/>')
        o += [circ(*P(u, v), "s1", 4) for u, v in pts]
    elif kind == "cls":
        no = [(0.08, 0.2), (0.2, 0.1), (0.15, 0.4), (0.32, 0.25), (0.28, 0.5), (0.42, 0.15)]
        ya = [(0.6, 0.85), (0.72, 0.6), (0.85, 0.8), (0.68, 0.95), (0.9, 0.55), (0.55, 0.7)]
        x1, y1 = P(0.15, 1); x2, y2 = P(0.95, 0.05)
        o.append(f'<path class="dash" d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}"/>')
        o += [circ(*P(u, v), "s1", 4) for u, v in no] + [sq(*P(u, v), "s2", 8) for u, v in ya]
        o.append(T(*P(0.05, 0.62), "Tidak", "sm b"))
        o.append(T(*P(0.97, 0.22), "Ya", "sm b", "end"))
    else:
        g1 = [(0.1, 0.75), (0.2, 0.85), (0.15, 0.62), (0.25, 0.7)]
        g2 = [(0.7, 0.85), (0.8, 0.78), (0.75, 0.95), (0.88, 0.9)]
        g3 = [(0.45, 0.15), (0.55, 0.25), (0.5, 0.05), (0.62, 0.12)]
        o += [circ(*P(u, v), "s1", 4) for u, v in g1] + [sq(*P(u, v), "s2", 8) for u, v in g2]
        o += [dia(*P(u, v), "s3", 5.5) for u, v in g3]
    o.append(T(x + 14, y + h - 16, ans, "sm b"))
    return o

def v_tiga():
    lab = ("Tiga jenis pertanyaan tentang tiket helpdesk. Regresi: berapa jam tiket selesai, jawabannya angka. "
           "Klasifikasi: apakah tiket melewati batas 8 jam, jawabannya kategori Ya atau Tidak. "
           "Clustering: jenis tiket apa saja yang sering muncul, data tanpa jawaban dikelompokkan.")
    wide = []
    for i, k in enumerate(["reg", "cls", "clu"]):
        wide += _card(6 + i * 252, 6, 238, 236, k)
    tall = []
    for i, k in enumerate(["reg", "cls", "clu"]):
        tall += _card(8, 6 + i * 232, 344, 220, k)
    return svg("0 0 762 248", lab, wide, "v-wide") + svg("0 0 360 702", lab, tall, "v-tall")

# ---------------------------------------------------------------- 2 anatomi-garis
def v_anatomi():
    o = [marker("ah-r2")]
    ox, oy = 60, 262
    o.append(f'<path class="ax" d="M{ox} 20V{oy}H500"/>')
    o.append(T(500, oy + 20, "x", "mut sm", "end"))
    o.append(T(ox - 10, 26, "ŷ", "mut sm", "end"))
    xa, ya, xb, yb = ox, 196, 480, 64
    sl = (ya - yb) / (xb - xa)
    o.append(f'<path class="acc-ln" d="M{xa} {ya}L{xb} {yb}"/>')
    o.append(circ(xa, ya, "acc", 6))
    o.append(T(ox - 10, ya + 4, "a", "b", "end"))
    o.append(f'<path class="ln" d="M120 230L72 202" marker-end="url(#ah-r2)"/>')
    o.append(T(126, 236, "a (intercept): nilai ŷ saat x = 0", "sm b"))
    p1x = 260; p1y = ya - sl * (p1x - xa); p2x = 350; p2y = p1y; p3y = ya - sl * (p2x - xa)
    o.append(f'<path class="dash" d="M{p1x} {f(p1y)}H{p2x}V{f(p3y)}"/>')
    o.append(T((p1x + p2x) / 2, p1y + 20, "x naik 1", "sm", "middle"))
    o.append(T(p2x + 10, (p2y + p3y) / 2 + 4, "ŷ naik b", "sm b"))
    o.append(T(90, 36, "ŷ = a + b·x", "b"))
    o.append(T(90, 58, "b > 0: garis naik, b < 0: turun", "sm mut"))
    o.append(T(90, 78, "b = 0: garis datar", "sm mut"))
    lab = ("Garis lurus y topi sama dengan a ditambah b kali x. Titik a adalah tempat garis memotong sumbu tegak, "
           "yaitu nilai y topi saat x sama dengan 0. Segitiga kecil menunjukkan: setiap x naik 1, y topi naik sebesar b.")
    return svg("0 0 520 290", lab, o)

# ---------------------------------------------------------------- 3 residual-kotak
def _sx(x, x0, w, lo=18.5, hi=25.5):
    return x0 + (x - lo) / (hi - lo) * w

def _sy(y, y0, h, lo=0, hi=14):
    return y0 + h - (y - lo) / (hi - lo) * h

def v_residual():
    x0, y0, w, h = 70, 20, 420, 236
    X = lambda x: _sx(x, x0, w); Y = lambda y: _sy(y, y0, h)
    o = [f'<path class="ax" d="M{x0} {y0}V{y0 + h}H{x0 + w}"/>']
    for t in range(19, 26):
        o.append(T(X(t), y0 + h + 17, str(t), "mut sm", "middle"))
    for t in (0, 5, 10):
        o.append(T(x0 - 8, Y(t) + 4, str(t), "mut sm", "end"))
    o.append(T(x0 + w, y0 + h + 34, "Suhu (°C) →", "mut sm", "end"))
    o.append(T(x0 + 8, y0 + 4, "Cacat", "mut sm"))
    o.append(f'<path class="acc-ln" d="M{f(X(18.7))} {f(Y(A + B * 18.7))}L{f(X(25.3))} {f(Y(A + B * 25.3))}"/>')
    # kotak e² untuk tiga titik terpilih (indeks hari-1)
    kotak = {5: "kanan", 1: "kiri", 9: "kiri"}
    for i, (x, y) in enumerate(zip(SX, SY)):
        yh = A + B * x
        px, py, ph = X(x), Y(y), Y(yh)
        if i in kotak:
            s = abs(py - ph)
            sx_ = px if kotak[i] == "kanan" else px - s
            o.append(f'<rect class="sq" x="{f(sx_)}" y="{f(min(py, ph))}" width="{f(s)}" height="{f(s)}"/>')
        o.append(f'<path class="dash" d="M{f(px)} {f(py)}V{f(ph)}"/>')
    o += [circ(X(x), Y(y), "s1", 5) for x, y in zip(SX, SY)]
    o.append(T(X(22.7), Y(2.2), "garis putus-putus:", "sm mut"))
    o.append(T(X(22.7), Y(2.2) + 20, "e = y − ŷ", "sm b"))
    o.append(T(X(22) - 42, Y(5) + 22, "e²", "sm b", "middle"))
    lab = ("Sepuluh titik data suhu dan jumlah cacat dengan garis regresi. Dari setiap titik ditarik garis tegak "
           "putus-putus ke garis regresi, yaitu residual e sama dengan y dikurangi y topi. Tiga residual digambar "
           "sebagai kotak dengan sisi sepanjang residualnya.")
    return svg("0 0 520 300", lab, o)

# ---------------------------------------------------------------- 4 pola-residual
def _panel(x, y, w, h, kind):
    rnd = random.Random({"baik": 3, "lengkung": 5, "corong": 8}[kind])
    o = []
    title = {"baik": "Baik", "lengkung": "Hubungan tidak lurus", "corong": "Sebaran melebar"}[kind]
    verdict = {"baik": ("✓ acak, lebar sama", "ok"), "lengkung": ("✗ membentuk lengkung", "bad"),
               "corong": ("✗ membentuk corong", "bad")}[kind]
    o.append(T(x + w / 2, y + 14, title, "b", "middle"))
    ax0, ay0, aw, ah = x + 10, y + 24, w - 20, h - 60
    o.append(f'<path class="ax" d="M{ax0} {ay0}V{ay0 + ah}H{ax0 + aw}"/>')
    mid = ay0 + ah / 2
    o.append(f'<path class="dash" d="M{ax0} {f(mid)}H{ax0 + aw}"/>')
    for k in range(26):
        u = 0.04 + k * 0.92 / 25
        if kind == "baik":
            v = rnd.uniform(-0.32, 0.32)
        elif kind == "lengkung":
            v = 2.2 * (u - 0.5) ** 2 - 0.2 + rnd.uniform(-0.07, 0.07)
        else:
            v = rnd.uniform(-1, 1) * (0.04 + 0.42 * u)
        o.append(circ(ax0 + 6 + u * (aw - 12), mid - v * (ah / 2) / 0.5, "s1", 3.6))
    o.append(T(x + w / 2, y + h - 18, verdict[0], f"sm b {verdict[1]}", "middle"))
    o.append(T(x + w / 2, y + h - 2, "sumbu datar: prediksi · tegak: residual", "sm mut", "middle"))
    return o

def v_pola():
    lab = ("Tiga plot residual. Baik: titik tersebar acak dalam pita mendatar dengan lebar sama. "
           "Hubungan tidak lurus: titik membentuk lengkung U. Sebaran melebar: titik membentuk corong yang makin lebar ke kanan.")
    wide, tall = [], []
    for i, k in enumerate(["baik", "lengkung", "corong"]):
        wide += _panel(6 + i * 252, 6, 240, 210, k)
        tall += _panel(20, 6 + i * 214, 320, 204, k)
    return svg("0 0 762 222", lab, wide, "v-wide") + svg("0 0 360 650", lab, tall, "v-tall")

# ---------------------------------------------------------------- 5 mae-vs-mse
_MP = [(0.05, 0.2), (0.15, 0.2), (0.25, 0.37), (0.35, 0.3), (0.45, 0.46), (0.6, 0.15), (0.72, 0.6),
       (0.82, 0.58), (0.92, 0.74)]

def _mm(kind):
    o = [f'<path class="ax" d="M50 28V252H310"/>']
    o.append(T(180, 16, "MAE: panjang garis" if kind == "mae" else "MSE: luas kotak", "b", "middle"))
    X = lambda u: 60 + u * 240; Y = lambda v: 250 - v * 210
    L = lambda u: 0.15 + 0.6 * u
    o.append(f'<path class="acc-ln" d="M{f(X(0))} {f(Y(L(0)))}L{f(X(1))} {f(Y(L(1)))}"/>')
    for u, v in _MP:
        px, py, ph = X(u), Y(v), Y(L(u))
        if kind == "mae":
            o.append(f'<path class="res" d="M{f(px)} {f(py)}V{f(ph)}"/>')
        else:
            s = abs(py - ph)
            o.append(f'<rect class="sq" x="{f(px - s)}" y="{f(min(py, ph))}" width="{f(s)}" height="{f(s)}"/>')
    o += [circ(X(u), Y(v), "s1", 4.5) for u, v in _MP]
    o.append(T(X(0.6) + 10, Y(0.15) + 4, "outlier", "sm b"))
    o.append(T(180, 272, "x →", "mut sm", "middle"))
    return o

def v_maemse():
    l1 = "MAE: residual digambar sebagai garis tegak. Garis milik outlier hanya beberapa kali lebih panjang dari yang lain."
    l2 = "MSE: residual digambar sebagai kotak. Kotak milik outlier jauh lebih besar dari semua kotak lain."
    return ('<div class="fig-pair">' + svg("0 0 330 282", l1, _mm("mae")) +
            '<div class="fig-arrow" aria-hidden="true">kuadratkan <span class="h">→</span><span class="v">↓</span></div>' +
            svg("0 0 330 282", l2, _mm("mse")) + '</div>')

# ---------------------------------------------------------------- 6 r2
def _r2(kind):
    x0, y0, w, h = 50, 30, 260, 222
    X = lambda x: _sx(x, x0, w); Y = lambda y: _sy(y, y0, h)
    o = [f'<path class="ax" d="M{x0} {y0}V{y0 + h}H{x0 + w}"/>']
    if kind == "mean":
        o.append(T(180, 16, "Tebak rata-rata saja", "b", "middle"))
        o.append(f'<path class="s2-ln" d="M{x0} {f(Y(YBAR))}H{x0 + w}"/>')
        o.append(T(x0 + w - 2, Y(YBAR) + 16, "ȳ = 7,2", "sm b", "end"))
        hat = lambda x: YBAR
        o.append(T(x0 + 8, y0 + 12, "Σ(y − ȳ)² = 99,6", "sm b"))
    else:
        o.append(T(180, 16, "Garis regresi", "b", "middle"))
        o.append(f'<path class="acc-ln" d="M{f(X(18.7))} {f(Y(A + B * 18.7))}L{f(X(25.3))} {f(Y(A + B * 25.3))}"/>')
        hat = lambda x: A + B * x
        o.append(T(x0 + 8, y0 + 12, "Σ(y − ŷ)² = 12,5", "sm b"))
    for x, y in zip(SX, SY):
        o.append(f'<path class="res" d="M{f(X(x))} {f(Y(y))}V{f(Y(hat(x)))}"/>')
    o += [circ(X(x), Y(y), "s1", 4.5) for x, y in zip(SX, SY)]
    o.append(T(180, 272, "Suhu (°C) →", "mut sm", "middle"))
    return o

def v_r2():
    l1 = "Tebak rata-rata saja: garis datar di 7,2 cacat. Residual ke garis itu panjang, jumlah kuadratnya 99,6."
    l2 = "Garis regresi: residual ke garis jauh lebih pendek, jumlah kuadratnya 12,5."
    return ('<div class="fig-pair">' + svg("0 0 330 282", l1, _r2("mean")) +
            '<div class="fig-arrow" aria-hidden="true">vs <span class="h">→</span><span class="v">↓</span></div>' +
            svg("0 0 330 282", l2, _r2("reg")) + '</div>')

# ---------------------------------------------------------------- 7 dummy
def _table(x, y, cols, header, rows, rh=30, hi_row=None):
    o = []
    cx = x
    for j, cw in enumerate(cols):
        o.append(f'<rect class="box-acc" x="{cx}" y="{y}" width="{cw}" height="{rh}"/>')
        o.append(T(cx + cw / 2, y + 20, header[j], "sm b", "middle"))
        for i, row in enumerate(rows):
            o.append(f'<rect class="box" x="{cx}" y="{y + rh * (i + 1)}" width="{cw}" height="{rh}"/>')
            o.append(T(cx + cw / 2, y + rh * (i + 1) + 20, row[j], "b" if i == hi_row else "", "middle"))
        cx += cw
    return o

def v_dummy():
    lab = ("Kolom Prioritas berisi Rendah, Sedang, Tinggi diubah dengan get_dummies drop_first True menjadi dua kolom "
           "Prioritas_Sedang dan Prioritas_Tinggi. Rendah menjadi 0 dan 0, Sedang menjadi 1 dan 0, Tinggi menjadi 0 dan 1. "
           "Rendah adalah kategori acuan.")
    rowsL = [["Rendah"], ["Sedang"], ["Tinggi"]]
    rowsR = [["0", "0"], ["1", "0"], ["0", "1"]]
    w = [marker("ah-r7")]
    w += _table(20, 30, [120], ["Prioritas"], rowsL, hi_row=0)
    w.append(f'<path class="ln" d="M160 90H300" marker-end="url(#ah-r7)"/>')
    w.append(T(230, 80, "get_dummies", "sm b", "middle"))
    w.append(T(230, 108, "drop_first=True", "sm mut", "middle"))
    w += _table(320, 30, [150, 150], ["Prioritas_Sedang", "Prioritas_Tinggi"], rowsR, hi_row=0)
    w.append(T(320, 172, "Baris tebal: Rendah = kedua kolom 0 (kategori acuan)", "sm mut"))
    t = [marker("ah-r7t")]
    t += _table(110, 8, [140], ["Prioritas"], rowsL, hi_row=0)
    t.append(f'<path class="ln" d="M180 136V196" marker-end="url(#ah-r7t)"/>')
    t.append(T(192, 162, "get_dummies", "sm b"))
    t.append(T(192, 180, "drop_first=True", "sm mut"))
    t += _table(30, 206, [150, 150], ["Prioritas_Sedang", "Prioritas_Tinggi"], rowsR, hi_row=0)
    t.append(T(30, 350, "Baris tebal: Rendah = kedua kolom 0", "sm mut"))
    t.append(T(30, 368, "(kategori acuan)", "sm mut"))
    return svg("0 0 640 184", lab, w, "v-wide") + svg("0 0 360 378", lab, t, "v-tall")

# ---------------------------------------------------------------- 8 split
def v_split():
    lab = ("Tiga ratus tiket diacak lalu dibagi dua. Data latih 80 persen, 240 tiket, dipakai fit untuk mencari a dan b. "
           "Data uji 20 persen, 60 tiket, disimpan dan hanya dipakai untuk menghitung MAE, RMSE, dan R kuadrat.")
    rnd = random.Random(42)
    uji = set(rnd.sample(range(30), 6))
    def tokens(x0, y0, per_row, step):
        o = []
        for k in range(30):
            x = x0 + (k % per_row) * step; y = y0 + (k // per_row) * 24
            o.append(sq(x, y, "s2", 11) if k in uji else circ(x, y, "s1", 6))
        return o
    w = [marker("ah-r8")]
    w.append(T(30, 18, "300 tiket diacak (1 simbol = 10 tiket)", "sm mut"))
    w += tokens(40, 38, 30, 23.5)
    w.append('<rect class="box" x="30" y="70" width="440" height="96" rx="10"/>')
    w.append(circ(50, 96, "s1", 6)); w.append(T(64, 101, "Data latih · 80% · 240 tiket", "b"))
    w.append(T(50, 124, "dipakai fit(): mencari a dan b", "sm"))
    w.append(T(50, 146, "model belajar hanya dari sini", "sm mut"))
    w.append('<rect class="box-acc" x="540" y="70" width="200" height="96" rx="10"/>')
    w.append(sq(560, 96, "s2", 11)); w.append(T(574, 101, "Data uji · 20%", "b"))
    w.append(T(560, 124, "60 tiket, hanya untuk", "sm"))
    w.append(T(560, 146, "menilai: MAE, RMSE, R²", "sm b"))
    w.append(f'<path class="ln" d="M470 118H534" marker-end="url(#ah-r8)"/>')
    w.append(T(502, 110, "model", "sm b", "middle"))
    t = [marker("ah-r8t")]
    t.append(T(20, 16, "300 tiket diacak (1 simbol = 10 tiket)", "sm mut"))
    t += tokens(30, 36, 15, 21.5)
    t.append('<rect class="box" x="20" y="96" width="320" height="96" rx="10"/>')
    t.append(circ(40, 122, "s1", 6)); t.append(T(54, 127, "Data latih · 80% · 240 tiket", "b"))
    t.append(T(40, 150, "dipakai fit(): mencari a dan b", "sm"))
    t.append(T(40, 172, "model belajar hanya dari sini", "sm mut"))
    t.append(f'<path class="ln" d="M180 192V230" marker-end="url(#ah-r8t)"/>')
    t.append(T(192, 216, "model", "sm b"))
    t.append('<rect class="box-acc" x="20" y="236" width="320" height="90" rx="10"/>')
    t.append(sq(40, 262, "s2", 11)); t.append(T(54, 267, "Data uji · 20% · 60 tiket", "b"))
    t.append(T(40, 290, "hanya untuk menilai:", "sm"))
    t.append(T(40, 310, "MAE, RMSE, R²", "sm b"))
    return svg("0 0 760 176", lab, w, "v-wide") + svg("0 0 360 334", lab, t, "v-tall")

VISUALS = {
    "tiga-pertanyaan": (v_tiga, "", "Tiga jenis pertanyaan, tiga jenis metode. Hari ini fokus ke regresi: jawabannya berupa angka."),
    "anatomi-garis": (v_anatomi, "narrow", "a menentukan posisi garis, b menentukan kemiringannya."),
    "residual-kotak": (v_residual, "narrow", "Garis putus-putus = residual. Least squares mencari garis dengan total luas kotak e² paling kecil."),
    "pola-residual": (v_pola, "", "Plot residual yang baik terlihat membosankan: acak, tanpa pola. Pola apa pun berarti ada yang belum ditangkap model."),
    "mae-vs-mse": (v_maemse, "", "Titik dan garis yang sama. Kuadrat membuat satu error besar jauh lebih berbobot daripada banyak error kecil."),
    "r2": (v_r2, "", "R² = 1 − 12,5 / 99,6 ≈ 0,87. Garis regresi menghapus sekitar 87% kesalahan tebakan rata-rata."),
    "dummy": (v_dummy, "", "Tiga kategori cukup diwakili dua kolom 0/1. Kategori acuan adalah yang kedua kolomnya 0."),
    "split": (v_split, "", "Model belajar dari data latih, lalu dinilai dengan data uji yang belum pernah dilihatnya."),
}
