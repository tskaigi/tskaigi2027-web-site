# tskaigi2027-web-site

## Setup

```sh
bun install
bunx playwright install chromium
```

## Directories

| Directory         | Contents                                                                   |
| ----------------- | -------------------------------------------------------------------------- |
| `src/pages/`      | Pages, with English pages under `src/pages/en/`                            |
| `src/layouts/`    | Page layouts                                                               |
| `src/components/` | Components                                                                 |
| `src/lib/`        | Shared logic used by pages and components                                  |
| `worker/`         | Cloudflare Worker that serves Markdown to agents and sets response headers |
| `tests/e2e/`      | Playwright end-to-end tests                                                |

## Commands

| Command            | Action                                                         |
| ------------------ | -------------------------------------------------------------- |
| `bun run dev`      | Start the Astro dev server                                     |
| `bun run build`    | Build the static site to `dist/`                               |
| `bun run preview`  | Preview the built site                                         |
| `bun run check`    | Check formatting, lint, and types with Vite+ and `astro check` |
| `bun run fix`      | Apply formatting and lint fixes with Vite+                     |
| `bun run test:e2e` | Run Playwright tests and screenshots against `dist/`           |
