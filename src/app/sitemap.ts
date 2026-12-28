import type { MetadataRoute } from "next";
import { getComics } from "@/lib/comics";
import { getNotes } from "@/lib/notes";

export default function sitemap(): MetadataRoute.Sitemap {
  const notes = getNotes().map((note) => ({
    url: `https://lepak.dev/notes/${note.slug}`,
    lastModified: note.date || undefined,
  }));
  const comics = getComics().map((comic) => ({
    url: `https://lepak.dev/comics/${comic.slug}`,
  }));

  return [
    { url: "https://lepak.dev" },
    { url: "https://lepak.dev/notes" },
    { url: "https://lepak.dev/comics" },
    { url: "https://lepak.dev/feed.xml" },
    ...notes,
    ...comics,
  ];
}
