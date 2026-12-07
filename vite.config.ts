import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // relative paths so the build works on GitHub Pages (/<repo>/) and when opened from any folder
  base: "./",
  // the bundle is mostly verified game data (wiki text), not code
  build: { chunkSizeWarningLimit: 700 },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
});
