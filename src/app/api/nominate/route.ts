import { handleNominate } from "@/lib/nominate";
import { getServiceClient } from "@/lib/supabase";
import { jsonError, parseBody } from "@/lib/parse-body";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await parseBody(request);
  try {
    return await handleNominate(body, {
      insertNomination: async (row) => {
        const supabase = getServiceClient();
        const { error } = await supabase.from("spotlight_nominations").insert(row);
        return { error };
      },
    });
  } catch {
    return jsonError(500);
  }
}
