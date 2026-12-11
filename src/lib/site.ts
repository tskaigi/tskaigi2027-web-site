import type { Locale } from "./i18n";

export const siteName = "TSKaigi 2027";

export const descriptions: Record<Locale, string> = {
  ja: "TSKaigi 2027 は、2027年5月21日と22日に有明セントラルタワーホール＆カンファレンスで開催する TypeScript の技術カンファレンスです。",
  en: "TSKaigi 2027 is a TypeScript conference held on May 21 and 22, 2027.",
};

export const eventJsonLd = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "Event",
  name: siteName,
  description: descriptions[locale],
  startDate: "2027-05-21T10:00:00+09:00",
  endDate: "2027-05-22T19:00:00+09:00",
  eventStatus: "https://schema.org/EventScheduled",
  location: {
    "@type": "Place",
    name: "有明セントラルタワーホール＆カンファレンス",
    address: {
      "@type": "PostalAddress",
      postalCode: "135-0063",
      addressRegion: "東京都",
      addressLocality: "江東区",
      streetAddress: "有明３丁目７−１８ 有明セントラルタワー 3F・4F",
      addressCountry: "JP",
    },
  },
});
