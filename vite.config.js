import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/*
 * The single-file plugin inlines all JS/CSS into dist/index.html so the site
 * works no matter which path it is served from (preview iframes, cPanel
 * subfolders, addon domains). It is loaded defensively: if a build
 * environment doesn't have it installed yet, the build still succeeds with a
 * normal relative-asset output instead of failing the whole config.
 */
export default defineConfig(async () => {
  const plugins = [react(), tailwindcss()];
  try {
    const { viteSingleFile } = await import("vite-plugin-singlefile");
    plugins.push(viteSingleFile());
  } catch {
    /* plugin unavailable — fall back to standard split-asset build */
  }
  return {
    /* relative asset paths — safe for any sub-path deployment */
    base: "./",
    plugins,
    server: {
      host: "0.0.0.0",
      port: 3000,
      strictPort: true,
      hmr: {
        port: 3000,
      },
    },
  };
});
