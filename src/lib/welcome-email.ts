import { getLatestReleasedComic, comicIndexLabel } from "./comics";
import {
  EMAIL_UNSUBSCRIBE_MAILTO,
  renderWelcomeEmail,
  welcomeEmailText,
  type EmailStrip,
} from "./email-html";

export const WELCOME_FROM = "lepak.dev <hello@lepak.dev>";
export const WELCOME_REPLY_TO = "baghavan@gmail.com";
export const WELCOME_SUBJECT = "You're in. Here's the latest strip.";
export const WELCOME_LIST_UNSUBSCRIBE_POST = "List-Unsubscribe=One-Click";

export function welcomeListUnsubscribe(httpsUrl: string): string {
  return `<${httpsUrl}>, <${EMAIL_UNSUBSCRIBE_MAILTO}>`;
}

export function latestWelcomeStrip(): EmailStrip {
  const comic = getLatestReleasedComic();
  return {
    numberLabel: comicIndexLabel(comic.number),
    dateLabel: comic.releasedOn,
    title: comic.title,
    imageUrl: `https://lepak.dev${comic.emailImage}`,
    alt: comic.emailAlt,
    stripUrl: `https://lepak.dev/comics/${comic.slug}`,
  };
}

export function welcomeEmailHtml(unsubscribeHref: string): string {
  return renderWelcomeEmail(latestWelcomeStrip(), unsubscribeHref);
}

export function welcomeEmailPlainText(unsubscribeHref: string): string {
  return welcomeEmailText(latestWelcomeStrip(), unsubscribeHref);
}
