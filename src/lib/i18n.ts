export const locales = ["ja", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ja";

export const ogLocales: Record<Locale, string> = {
  ja: "ja_JP",
  en: "en_US",
};

export const toLocale = (value: string | undefined): Locale =>
  locales.find((locale) => locale === value) ?? defaultLocale;

const prefixedLocales = locales.filter((locale) => locale !== defaultLocale);

export const pathWithoutLocale = (pathname: string): string =>
  pathname.replace(new RegExp(`^/(?:(?:${prefixedLocales.join("|")})(?:/|$))?`), "");
