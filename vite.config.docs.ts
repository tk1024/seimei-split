import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "seimei-split.js",
    },
    rolldownOptions: {
      output: { banner: `/*! Adapted from google/brotli v1.2.1. Copyright 2017 Google Inc.\n${readFileSync("LICENSES/MIT-Brotli.txt", "utf8")}*/` },
    },
    outDir: "docs",
    emptyOutDir: false,
  },
});
