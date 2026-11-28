import { defineConfig } from "astro/config";

// Situs statis murni: `npm run build` menghasilkan folder dist/ berisi HTML, CSS, JS.
export default defineConfig({
  // Whitespace di dalam contoh kode tidak boleh dipadatkan.
  compressHTML: false,
});
