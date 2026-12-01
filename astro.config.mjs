import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://sarthi.technology",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
