import { handleSubscribe, sendWelcomeEmail } from "@/lib/subscribe";
import { getServiceClient } from "@/lib/supabase";
import { jsonError, parseBody } from "@/lib/parse-body";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await parseBody(request);
  try {
    return await handleSubscribe(body, {
      insertSubscriber: async (row) => {
        const supabase = getServiceClient();
        const { error } = await supabase.from("subscribers").insert(row);
        return { error };
      },
      sendWelcome: sendWelcomeEmail,
      resendEnabled: Boolean(process.env.RESEND_API_KEY),
    });
  } catch {
    return jsonError(500);
  }
}
