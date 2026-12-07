import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the bundle is mostly verified game data (wiki text), not code
  build: { chunkSizeWarningLimit: 700 },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
});
