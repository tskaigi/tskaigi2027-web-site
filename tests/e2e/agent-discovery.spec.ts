import { access, readFile } from "node:fs/promises";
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

test("every URL in the API catalog, AI catalog, and OpenAPI description is in the build output", async () => {
  const apiCatalog: { linkset: { "service-desc": { href: string }[] }[] } = JSON.parse(
    await readFile("dist/.well-known/api-catalog", "utf8"),
  );
  const aiCatalog: { entries: { url: string }[] } = JSON.parse(
    await readFile("dist/.well-known/ai-catalog.json", "utf8"),
  );
  const openapi: { paths: Record<string, unknown> } = JSON.parse(
    await readFile("dist/api/openapi.json", "utf8"),
  );
  const urls = [
    ...apiCatalog.linkset.flatMap((entry) => entry["service-desc"].map(({ href }) => href)),
    ...aiCatalog.entries.map(({ url }) => url),
    ...Object.keys(openapi.paths),
  ];
  const missing = await Promise.all(
    urls.map((url) =>
      access(`dist${new URL(url, site).pathname}`).then(
        () => undefined,
        () => url,
      ),
    ),
  );

  expect(missing.filter((url) => url !== undefined)).toEqual([]);
});
