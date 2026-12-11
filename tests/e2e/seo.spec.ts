import { expect, test } from "@playwright/test";
import { descriptions } from "../../src/lib/site";

const pages = [
  { path: "/", locale: "ja", canonical: "https://2027.tskaigi.org/" },
  { path: "/en/", locale: "en", canonical: "https://2027.tskaigi.org/en/" },
] as const;

for (const { path, locale, canonical } of pages) {
  test(`${path} declares its language, canonical URL and description`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      descriptions[locale],
    );
  });

  test(`${path} links every language version`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveAttribute(
      "href",
      "https://2027.tskaigi.org/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://2027.tskaigi.org/en/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://2027.tskaigi.org/",
    );
  });

  test(`${path} has Event structured data`, async ({ page }) => {
    await page.goto(path);

    const jsonLd: unknown = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? "",
    );

    expect(jsonLd).toMatchObject({
      "@type": "Event",
      name: "TSKaigi 2027",
      description: descriptions[locale],
      startDate: "2027-05-21T10:00:00+09:00",
      endDate: "2027-05-22T19:00:00+09:00",
      location: { "@type": "Place", address: { postalCode: "135-0063" } },
    });
  });
}
