import { test, type Page } from "@playwright/test";

const siteOrigin = "https://2027.tskaigi.org";

const linkedPaths = async (page: Page): Promise<string[]> => {
  const hrefs = await page
    .locator('a[href], link[rel="alternate"][hreflang]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute("href") ?? ""));
  const pageOrigin = new URL(page.url()).origin;
  return hrefs
    .map((href) => new URL(href, page.url()))
    .filter((url) => url.origin === pageOrigin || url.origin === siteOrigin)
    .map((url) => url.pathname);
};

const fileName = (path: string): string =>
  path.replaceAll("/", "-").replace(/^-|-$/g, "") || "index";

const capture = async (
  page: Page,
  project: string,
  path: string,
  visited: ReadonlySet<string>,
): Promise<ReadonlySet<string>> => {
  if (visited.has(path)) {
    return visited;
  }
  await page.goto(path);
  await page.screenshot({ path: `screenshots/${project}/${fileName(path)}.png`, fullPage: true });
  const next = await linkedPaths(page);
  return next.reduce<Promise<ReadonlySet<string>>>(
    async (seen, linked) => capture(page, project, linked, await seen),
    Promise.resolve(new Set([...visited, path])),
  );
};

test("captures every page reachable from the top page", async ({ page }, testInfo) => {
  await capture(page, testInfo.project.name, "/", new Set());
});
