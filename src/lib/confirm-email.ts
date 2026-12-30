import { confirmEmailText, renderConfirmEmail } from "./email-html";
import { WELCOME_FROM, WELCOME_REPLY_TO } from "./welcome-email";

export const CONFIRM_FROM = WELCOME_FROM;
export const CONFIRM_REPLY_TO = WELCOME_REPLY_TO;
export const CONFIRM_SUBJECT = "Confirm your lepak.dev subscription";
export const CONFIRM_PREHEADER = "One click, then new strips arrive a day before X.";

export function confirmUrl(token: string): string {
  return `https://lepak.dev/confirm?token=${encodeURIComponent(token)}`;
}

export function confirmEmailHtml(token: string): string {
  return renderConfirmEmail(confirmUrl(token));
}

export function confirmEmailPlainText(token: string): string {
  return confirmEmailText(confirmUrl(token));
}
