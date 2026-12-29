import type { MetadataRoute } from "next";
import { getComics } from "@/lib/comics";
import { getAllNotes } from "@/lib/notes";
import { hasPublishedNotes } from "@/lib/sections";

export default function sitemap(): MetadataRoute.Sitemap {
  const publishedNotes = getAllNotes();
  const notes = publishedNotes.map((note) => ({
    url: `https://lepak.dev/notes/${note.slug}`,
    lastModified: note.date || undefined,
  }));
  const comics = getComics().map((comic) => ({
    url: `https://lepak.dev/comics/${comic.slug}`,
  }));

  return [
    { url: "https://lepak.dev" },
    ...(hasPublishedNotes(publishedNotes.length)
      ? [{ url: "https://lepak.dev/notes" }, ...notes]
      : []),
    { url: "https://lepak.dev/comics" },
    { url: "https://lepak.dev/feed.xml" },
    ...comics,
  ];
}
