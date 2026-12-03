/* Komponen blok kode (.cb): highlight, nomor baris, dan tombol Salin.
   Disederhanakan dari situs PWEB (tanpa preview HTML/CSS).

   Kode ditulis di halaman modul dalam <script type="text/plain"> di dalam .cb.
     data-lang   python | text
     data-file   label di kepala blok, mis. "Sel Colab · Langkah 3"
     data-note   petunjuk posisi sel (opsional)
     data-copy="off"  kode praktikum: tanpa tombol Salin, salin diblokir,
                      supaya mahasiswa mengetik sendiri di Colab. */
import { esc, dedent } from "./util.js";
import { highlight } from "./highlight.js";

const LABEL_COPY = "Salin";

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}

function copy(text, btn) {
  const done = () => {
    btn.textContent = "Tersalin ✓";
    btn.classList.add("copied");
    setTimeout(() => { btn.textContent = LABEL_COPY; btn.classList.remove("copied"); }, 1600);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done, () => { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}

function buildBlock(cb) {
  const srcEl = cb.querySelector('script[type="text/plain"]');
  if (!srcEl) return;
  const code = dedent(srcEl.textContent).replace(/<\\\//g, "</");
  const lang = cb.getAttribute("data-lang") || "text";
  const file = cb.getAttribute("data-file") || (lang === "python" ? "Sel Colab" : "Rumus");
  const note = cb.getAttribute("data-note");
  const noCopy = cb.getAttribute("data-copy") === "off";

  const nums = code.split("\n").map((_, i) => i + 1);
  const rightHead = noCopy
    ? '<span class="cb-nocopy-badge" title="Ketik kode ini sendiri di Colab">Ketik sendiri</span>'
    : '<button type="button" class="cb-copy">' + LABEL_COPY + "</button>";

  cb.innerHTML =
    '<div class="cb-head"><span class="cb-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
    '<span class="cb-file">' + esc(file) + "</span>" +
    (note ? '<span class="cb-note">' + esc(note) + "</span>" : "") +
    rightHead + "</div>" +
    '<div class="cb-code"><pre class="cb-ln" aria-hidden="true">' + nums.join("\n") + "</pre>" +
    '<pre class="cb-pre"><code>' + highlight(lang, code) + "</code></pre></div>";

  if (noCopy) {
    const pre = cb.querySelector(".cb-pre");
    const block = (e) => e.preventDefault();
    pre.addEventListener("copy", block);
    pre.addEventListener("cut", block);
  } else {
    cb.querySelector(".cb-copy").addEventListener("click", (e) => copy(code, e.currentTarget));
  }
}

export function initCodeBlocks() {
  document.querySelectorAll(".cb").forEach(buildBlock);
}
