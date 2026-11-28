import { defineConfig } from "astro/config";

// Situs statis murni: `npm run build` menghasilkan folder dist/ berisi HTML, CSS, JS.
export default defineConfig({
  // Whitespace di dalam contoh kode tidak boleh dipadatkan.
  compressHTML: false,
  vite: {
    build: {
      // Plotly (bundle basic, ~1,15 MB min / ~400 KB gzip) memang besar dan
      // sengaja dimuat terpisah hanya saat widget mendekati layar.
      chunkSizeWarningLimit: 1300,
    },
  },
});
