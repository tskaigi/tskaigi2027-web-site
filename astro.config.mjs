// @ts-check
import { readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import TurndownService from "turndown";

const site = "https://2027.tskaigi.org";

export default defineConfig({
  site,
  trailingSlash: "always",
  prefetch: {
    prefetchAll: true,
  },
  i18n: {
    locales: ["ja", "en"],
    defaultLocale: "ja",
  },
  integrations: [
    {
      name: "agent-readable-pages",
      hooks: {
        "astro:build:done": async ({ dir, pages }) => {
          const turndown = new TurndownService({ headingStyle: "atx" }).remove([
            "title",
            "script",
            "style",
          ]);
          await Promise.all(
            pages.map(async ({ pathname }) =>
              writeFile(
                new URL(`${pathname}index.md`, dir),
                turndown.turndown(await readFile(new URL(`${pathname}index.html`, dir), "utf8")),
              ),
            ),
          );
          await writeFile(
            new URL("sitemap.xml", dir),
            [
              '<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
              ...pages.map(({ pathname }) => `  <url><loc>${site}/${pathname}</loc></url>`),
              "</urlset>",
              "",
            ].join("\n"),
          );
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
