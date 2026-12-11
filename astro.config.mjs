// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://2027.tskaigi.org",
  trailingSlash: "always",
  prefetch: {
    prefetchAll: true,
  },
  i18n: {
    locales: ["ja", "en"],
    defaultLocale: "ja",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
