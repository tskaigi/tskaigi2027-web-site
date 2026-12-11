import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: {
    astro: true,
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
