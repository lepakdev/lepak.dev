import { z } from "zod";
import { isHoneypotTripped } from "./honeypot";
import { jsonError, jsonOk } from "./parse-body";
import {
  WELCOME_FROM,
  WELCOME_LIST_UNSUBSCRIBE,
  WELCOME_REPLY_TO,
  WELCOME_SUBJECT,
  welcomeEmailHtml,
  welcomeEmailPlainText,
} from "./welcome-email";

const subscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email()),
  source: z.enum(["hero", "footer", "notes", "lepak"]).optional(),
  website: z.unknown().optional(),
});

export type SubscribeInsert = {
  email: string;
  source: "hero" | "footer" | "notes" | "lepak";
};

export type SubscribeDeps = {
  insertSubscriber: (
    row: SubscribeInsert,
  ) => Promise<{ error: { code?: string } | null }>;
  sendWelcome: (email: string) => Promise<void>;
  resendEnabled: boolean;
};

export async function handleSubscribe(
  body: Record<string, unknown> | null,
  deps: SubscribeDeps,
): Promise<Response> {
  if (body && isHoneypotTripped(body.website)) {
    return jsonOk();
  }
  if (!body) return jsonError(400);

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) return jsonError(400);

  const source = parsed.data.source ?? "hero";
  const { error } = await deps.insertSubscriber({
    email: parsed.data.email,
    source,
  });

  if (error?.code === "23505") {
    return jsonOk();
  }
  if (error) return jsonError(500);

  if (deps.resendEnabled) {
    try {
      await deps.sendWelcome(parsed.data.email);
    } catch {
      // Subscription succeeded; welcome mail is best-effort.
    }
  }

  return jsonOk();
}

export async function sendWelcomeEmail(email: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: WELCOME_FROM,
    replyTo: WELCOME_REPLY_TO,
    to: email,
    subject: WELCOME_SUBJECT,
    text: welcomeEmailPlainText(),
    html: welcomeEmailHtml(),
    headers: {
      "List-Unsubscribe": WELCOME_LIST_UNSUBSCRIBE,
    },
  });
  if (error) {
    throw new Error("welcome email failed");
  }
}
