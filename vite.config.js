import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  /* relative asset paths — safe for any sub-path deployment */
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    hmr: { port: 3000 },
  },
  /* if the environment serves the built output via `vite preview`,
     bind it to the same port 3000 the preview expects */
  preview: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
});
