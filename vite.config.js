import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(projectRoot, "index.html"),
        surprise: resolve(projectRoot, "surprise.html"),
        letters: resolve(projectRoot, "letters.html"),
      },
    },
  },
});
