import type { APIRoute } from "astro";
import { locales } from "../../lib/i18n";
import { eventJsonLd } from "../../lib/site";

export const GET: APIRoute = () =>
  Response.json(Object.fromEntries(locales.map((locale) => [locale, eventJsonLd(locale)])));
