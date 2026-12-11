import { expect, test } from "@playwright/test";
import worker from "../../worker/index";

const assetsReturning = (status: number) => ({
  fetch: (request: Request) =>
    Promise.resolve(
      new Response(new URL(request.url).pathname, {
        status,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    ),
});

const serve = (path: string, headers: HeadersInit = {}, status = 200) =>
  worker.fetch(new Request(`https://2027.tskaigi.org${path}`, { headers }), {
    ASSETS: assetsReturning(status),
  });

test("serves the Markdown version of a page to clients that accept Markdown", async () => {
  const response = await serve("/en/", { Accept: "text/markdown" });

  expect(await response.text()).toBe("/en/index.md");
  expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
  expect(response.headers.get("Vary")).toBe("Accept");
});

test("serves the HTML page with discovery links to browsers", async () => {
  const response = await serve("/", { Accept: "text/html" });

  expect(await response.text()).toBe("/");
  expect(response.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
  expect(response.headers.get("Vary")).toBe("Accept");
  expect(response.headers.get("Link")).toBe(
    '</.well-known/api-catalog>; rel="api-catalog", </api/openapi.json>; rel="service-desc"',
  );
});

test("keeps the not-found response when a page has no Markdown version", async () => {
  const response = await serve("/missing/", { Accept: "text/markdown" }, 404);

  expect(response.status).toBe(404);
  expect(response.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
});

test("serves the API catalog as a linkset that any origin can read", async () => {
  const response = await serve("/.well-known/api-catalog");

  expect(response.headers.get("Content-Type")).toBe(
    'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
  );
  expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
});

test("leaves files outside pages and well-known paths unchanged", async () => {
  const response = await serve("/robots.txt", { Accept: "text/markdown" });

  expect(await response.text()).toBe("/robots.txt");
  expect(response.headers.get("Link")).toBeNull();
  expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
});
