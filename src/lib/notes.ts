import fs from "node:fs";
import path from "node:path";

export type Note = {
  slug: string;
  title: string;
  date: string;
  description: string;
  body: string;
};

const NOTES_DIR = path.join(process.cwd(), "src/content/notes");

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  if (!raw.startsWith("---\n")) {
    return { data: {}, body: raw.trim() };
  }
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) {
    return { data: {}, body: raw.trim() };
  }
  const block = raw.slice(4, end);
  const data: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    data[key] = value;
  }
  return { data, body: raw.slice(end + 5).trim() };
}

function readNoteFile(filename: string): Note | null {
  if (!filename.endsWith(".md")) return null;
  const slug = filename.slice(0, -3);
  if (!slug || slug.startsWith(".")) return null;
  const raw = fs.readFileSync(path.join(NOTES_DIR, filename), "utf8");
  const { data, body } = parseFrontmatter(raw);
  return {
    slug,
    title: data.title || slug,
    date: data.date || "",
    description: data.description || "",
    body,
  };
}

export function getAllNotes(): Note[] {
  return getNotes();
}

export function getNotes(): Note[] {
  if (!fs.existsSync(NOTES_DIR)) return [];
  return fs
    .readdirSync(NOTES_DIR)
    .map(readNoteFile)
    .filter((note): note is Note => note !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getNote(slug: string): Note | undefined {
  return getNotes().find((note) => note.slug === slug);
}
