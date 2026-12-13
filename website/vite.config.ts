import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  // Absolute asset paths: the same files are served at /, /ar/ and, for the
  // 404 page, at whatever address was mistyped.
  base: "/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        en: page("./index.html"),
        ar: page("./ar/index.html"),
        notFound: page("./404.html"),
      },
    },
  },
});
