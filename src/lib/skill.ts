export const skillName = "tskaigi-2027";

export const skillDescription =
  "Answer questions about TSKaigi 2027, a TypeScript conference held on May 21 and 22, 2027, from its official website.";

export const skillMarkdown = `---
name: ${skillName}
description: ${skillDescription}
---

# TSKaigi 2027

Use the official website at https://2027.tskaigi.org/ as the source.

## Event information

Fetch https://2027.tskaigi.org/api/event.json.
It returns a schema.org Event object for each language, keyed by \`ja\` and \`en\`, with the event name, description, start and end dates, and venue address.

## Page content

https://2027.tskaigi.org/sitemap.xml lists every page.
Japanese pages are at \`/\` and English pages are under \`/en/\`.
To read a page as Markdown, request its URL with the \`Accept: text/markdown\` header, or append \`index.md\` to its URL.
`;
