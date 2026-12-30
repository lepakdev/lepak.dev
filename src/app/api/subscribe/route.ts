import { after } from "next/server";
import { handleSubscribe, sendConfirmEmail } from "@/lib/subscribe";
import {
  findSubscriberByEmail,
  insertPendingSubscriber,
  refreshPendingConfirmToken,
} from "@/lib/subscribers";
import { jsonError, parseBody } from "@/lib/parse-body";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await parseBody(request);
  try {
    return await handleSubscribe(body, {
      findSubscriber: findSubscriberByEmail,
      insertSubscriber: insertPendingSubscriber,
      refreshConfirmToken: refreshPendingConfirmToken,
      sendConfirm: (email, token) => {
        after(() => sendConfirmEmail(email, token));
        return Promise.resolve();
      },
      resendEnabled: Boolean(process.env.RESEND_API_KEY),
    });
  } catch {
    return jsonError(500);
  }
}
