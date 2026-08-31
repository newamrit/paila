import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    /* Inlines ALL JS + CSS into dist/index.html — the deployed site is a
       single self-contained file, immune to asset-path issues on any host
       (preview iframes, cPanel subfolders, addon domains). */
    viteSingleFile(),
  ],
  base: "./",
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    hmr: {
      port: 3000,
    },
  },
});
