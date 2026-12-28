/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Chemins relatifs : fonctionnera sur GitHub Pages comme sur un autre hébergeur statique.
  base: "./",
  plugins: [react()],
  // Le poids réel est surveillé par `pnpm size` (R-10).
  build: { chunkSizeWarningLimit: 600 },
  test: { include: ["tests/engine/**/*.test.ts", "tests/ui/**/*.test.ts"] },
});
