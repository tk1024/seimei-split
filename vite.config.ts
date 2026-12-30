import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        core: "src/core.ts",
        reading: "src/reading.ts",
      },
      formats: ["es"],
    },
  },
});
