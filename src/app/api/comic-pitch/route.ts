import { handleComicPitch } from "@/lib/comic-pitch";
import { getServiceClient } from "@/lib/supabase";
import { jsonError, parseBody } from "@/lib/parse-body";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await parseBody(request);
  try {
    return await handleComicPitch(body, {
      insertPitch: async (row) => {
        const supabase = getServiceClient();
        const { error } = await supabase.from("comic_pitches").insert(row);
        return { error };
      },
    });
  } catch {
    return jsonError(500);
  }
}
