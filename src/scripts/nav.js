/* Sidebar: drawer di layar sempit + scrollspy. */

export function initNav() {
  const sb = document.querySelector(".sidebar");
  const bd = document.querySelector(".backdrop");
  const btn = document.getElementById("menu-btn");
  if (!sb || !bd || !btn) return;

  const close = () => {
    sb.classList.remove("open");
    bd.classList.remove("show");
    btn.setAttribute("aria-expanded", "false");
  };
  btn.addEventListener("click", () => {
    const open = !sb.classList.contains("open");
    sb.classList.toggle("open", open);
    bd.classList.toggle("show", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  bd.addEventListener("click", close);
  sb.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));

  if (!("IntersectionObserver" in window)) return;
  const links = {};
  document.querySelectorAll(".toc a").forEach((a) => {
    links[a.getAttribute("href").slice(1)] = a;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const a = links[en.target.id];
      if (!a) return;
      document.querySelectorAll(".toc a.active").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".toc a.active-parent").forEach((x) => x.classList.remove("active-parent"));
      a.classList.add("active");
      // Sub-link aktif: induknya tetap ditandai supaya posisi tetap terbaca.
      if (a.classList.contains("toc-sub")) {
        const parent = a.parentNode.previousElementSibling;
        if (parent && parent.tagName === "A") parent.classList.add("active-parent");
      }
    });
  }, { rootMargin: "-60px 0px -60% 0px" });
  Object.keys(links).forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}
