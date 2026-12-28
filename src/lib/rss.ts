import { SITE_DESCRIPTION } from "./jsonld";
import type { Note } from "./notes";
import { escapeXml } from "./xml";

const SITE_URL = "https://lepak.dev";

export function buildRss(notes: Note[]): string {
  const items = notes
    .map((note) => {
      const link = `${SITE_URL}/notes/${note.slug}`;
      return [
        "    <item>",
        `      <title>${escapeXml(note.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid>${escapeXml(link)}</guid>`,
        note.date ? `      <pubDate>${escapeXml(note.date)}</pubDate>` : null,
        `      <description>${escapeXml(note.description || note.title)}</description>`,
        "    </item>",
      ]
        .filter((line): line is string => line !== null)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    `    <title>${escapeXml("lepak.dev")}</title>`,
    `    <link>${escapeXml(SITE_URL)}</link>`,
    `    <description>${escapeXml(SITE_DESCRIPTION)}</description>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
