import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://apache2op.github.io",
  base: "/sarthi-technology",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
