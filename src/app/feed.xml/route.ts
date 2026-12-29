import { getNotes } from "@/lib/notes";
import { buildRss } from "@/lib/rss";

export const runtime = "nodejs";

export function GET() {
  const xml = buildRss(getNotes());
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
