import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Modo normal: compila a ../pocketbase/pb_public para que PocketBase sirva la app.
// Modo "demo": un solo index.html con datos de ejemplo, sin servidor (vista previa).
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === "demo" ? [viteSingleFile()] : [])],
  base: "./",
  build: {
    outDir: mode === "demo" ? "dist-demo" : "../pocketbase/pb_public",
    emptyOutDir: true,
  },
  server: {
    host: true,
    proxy: { "/api": "http://127.0.0.1:8090", "/_": "http://127.0.0.1:8090" },
  },
}));
