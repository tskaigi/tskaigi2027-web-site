import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const site = "https://2027.tskaigi.org";
const pages = ["/", "/en/"];

const hex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

test("sitemap lists every page by its canonical URL", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();

  expect(pages.filter((path) => !sitemap.includes(`<loc>${site}${path}</loc>`))).toEqual([]);
});

for (const path of pages) {
  test(`${path} has a Markdown version of its body`, async ({ request }) => {
    const response = await request.get(`${path}index.md`);

    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("# TSKaigi 2027");
  });
}

test("skills index digest matches the served SKILL.md", async ({ request }) => {
  const index: { skills: { url: string; digest: string; description?: string }[] } = await (
    await request.get("/.well-known/agent-skills/index.json")
  ).json();
  const skills = await Promise.all(
    index.skills.map(async (skill) => ({
      ...skill,
      body: await (await request.get(skill.url)).text(),
    })),
  );

  expect(
    await Promise.all(
      skills.map(async ({ body }) =>
        hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body))),
      ),
    ),
  ).toEqual(skills.map(({ digest }) => digest.replace("sha256:", "")));
  expect(skills.every(({ description }) => description)).toBe(true);
});

test("every URL in the API catalog, AI catalog, and OpenAPI description is served", async ({
  request,
}) => {
  const apiCatalog: { linkset: { "service-desc": { href: string }[] }[] } = JSON.parse(
    await readFile("dist/.well-known/api-catalog", "utf8"),
  );
  const aiCatalog: { entries: { url: string }[] } = await (
    await request.get("/.well-known/ai-catalog.json")
  ).json();
  const openapi: { paths: Record<string, unknown> } = await (
    await request.get("/api/openapi.json")
  ).json();
  const urls = [
    ...apiCatalog.linkset.flatMap((entry) => entry["service-desc"].map(({ href }) => href)),
    ...aiCatalog.entries.map(({ url }) => url),
    ...Object.keys(openapi.paths),
  ];
  const statuses = await Promise.all(
    urls.map(async (url) => (await request.get(url.replace(site, ""))).status()),
  );

  expect(statuses).toEqual(urls.map(() => 200));
});
