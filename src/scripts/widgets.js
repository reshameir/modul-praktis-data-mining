/* Pemasang widget. Isi case cukup menulis:
     <div data-widget="kmeans-steps"></div>
   Kode widget (dan Plotly) baru diunduh saat elemennya mendekati layar,
   jadi halaman tetap ringan sampai mahasiswa menggulir ke sana. */

const LOADERS = {
  "kmeans-steps": () => import("../widgets/kmeans-steps.js"),
  "regresi-garis": () => import("../widgets/regresi-garis.js"),
};

async function mountOne(el) {
  const name = el.getAttribute("data-widget");
  const load = LOADERS[name];
  if (!load) return;
  try {
    const mod = await load();
    await mod.mount(el);
  } catch (err) {
    console.error(`Widget ${name} gagal dimuat`, err);
    el.classList.add("viz");
    el.innerHTML = '<p class="viz-error">Visual gagal dimuat. Coba muat ulang halaman.</p>';
  }
}

export function initWidgets() {
  const els = [...document.querySelectorAll("[data-widget]")];
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach(mountOne);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        mountOne(en.target);
      });
    },
    { rootMargin: "400px 0px" },
  );
  els.forEach((el) => {
    el.classList.add("viz");
    el.innerHTML = '<p class="viz-loading">Memuat visual…</p>';
    io.observe(el);
  });
}
