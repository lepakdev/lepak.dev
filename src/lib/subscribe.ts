import { z } from "zod";
import {
  CONFIRM_FROM,
  CONFIRM_REPLY_TO,
  CONFIRM_SUBJECT,
  confirmEmailHtml,
  confirmEmailPlainText,
} from "./confirm-email";
import {
  confirmTokenExpiresAt,
  createConfirmToken,
  hashConfirmToken,
} from "./confirm-token";
import { isHoneypotTripped } from "./honeypot";
import { jsonError, jsonOk } from "./parse-body";
import {
  WELCOME_FROM,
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

export type SubscriberLookup = {
  confirmed_at: string | null;
  unsubscribed_at: string | null;
};

export type SubscribeDeps = {
  findSubscriber: (email: string) => Promise<SubscriberLookup | null>;
  insertSubscriber: (
    row: SubscribeInsert & {
      confirm_token_hash: string;
      confirm_token_expires_at: string;
    },
  ) => Promise<{ error: { code?: string } | null }>;
  refreshConfirmToken: (row: {
    email: string;
    confirm_token_hash: string;
    confirm_token_expires_at: string;
  }) => Promise<void>;
  sendConfirm: (email: string, token: string) => Promise<void>;
  resendEnabled: boolean;
  now?: () => Date;
  createToken?: () => string;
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
  const email = parsed.data.email;
  const now = deps.now?.() ?? new Date();
  const token = (deps.createToken ?? createConfirmToken)();
  const tokenHash = hashConfirmToken(token);
  const expiresAt = confirmTokenExpiresAt(now);

  const existing = await deps.findSubscriber(email);
  if (existing?.confirmed_at && !existing.unsubscribed_at) {
    await deps.refreshConfirmToken({
      email,
      confirm_token_hash: tokenHash,
      confirm_token_expires_at: expiresAt,
    });
    return jsonOk();
  }

  if (!existing) {
    const { error } = await deps.insertSubscriber({
      email,
      source,
      confirm_token_hash: tokenHash,
      confirm_token_expires_at: expiresAt,
    });
    if (error?.code === "23505") {
      const raced = await deps.findSubscriber(email);
      if (raced?.confirmed_at && !raced.unsubscribed_at) return jsonOk();
      await deps.refreshConfirmToken({
        email,
        confirm_token_hash: tokenHash,
        confirm_token_expires_at: expiresAt,
      });
    } else if (error) {
      return jsonError(500);
    }
  } else {
    await deps.refreshConfirmToken({
      email,
      confirm_token_hash: tokenHash,
      confirm_token_expires_at: expiresAt,
    });
  }

  if (deps.resendEnabled) {
    void deps.sendConfirm(email, token).catch(() => {
      // Confirmation mail is best-effort; the generic 200 still stands.
    });
  }

  return jsonOk();
}

export async function sendConfirmEmail(
  email: string,
  token: string,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: CONFIRM_FROM,
    replyTo: CONFIRM_REPLY_TO,
    to: email,
    subject: CONFIRM_SUBJECT,
    text: confirmEmailPlainText(token),
    html: confirmEmailHtml(token),
  });
  if (error) {
    throw new Error("confirm email failed");
  }
}

export async function sendWelcomeEmail(email: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const secret = process.env.UNSUBSCRIBE_SECRET;
  if (!apiKey || !secret) return;
  const { findSubscriberByEmail } = await import("./subscribers");
  const { signUnsubscribeToken, unsubscribeUrl } = await import(
    "./unsubscribe-token"
  );
  const subscriber = await findSubscriberByEmail(email);
  if (!subscriber) return;
  const token = signUnsubscribeToken(
    { id: subscriber.id, email: subscriber.email },
    secret,
  );
  const httpsUnsubscribe = unsubscribeUrl(token);
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: WELCOME_FROM,
    replyTo: WELCOME_REPLY_TO,
    to: email,
    subject: WELCOME_SUBJECT,
    text: welcomeEmailPlainText(httpsUnsubscribe),
    html: welcomeEmailHtml(httpsUnsubscribe),
    headers: {
      "List-Unsubscribe": `<${httpsUnsubscribe}>, <mailto:hello@lepak.dev?subject=unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  if (error) {
    throw new Error("welcome email failed");
  }
}
