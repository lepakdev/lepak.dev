import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { getLatestReleasedComic } from "../src/lib/comics";
import {
  EMAIL_UNSUBSCRIBE_MAILTO,
  renderConfirmEmail,
  renderDispatchEmail,
} from "../src/lib/email-html";
import {
  CONFIRM_FROM,
  CONFIRM_REPLY_TO,
  CONFIRM_SUBJECT,
  confirmEmailHtml,
  confirmEmailPlainText,
} from "../src/lib/confirm-email";
import {
  WELCOME_FROM,
  WELCOME_LIST_UNSUBSCRIBE_POST,
  WELCOME_REPLY_TO,
  WELCOME_SUBJECT,
  welcomeEmailHtml,
  welcomeListUnsubscribe,
} from "../src/lib/welcome-email";

describe("welcome email", () => {
  it("uses the locked subject, latest released strip, and HTTPS unsubscribe", () => {
    const unsubscribeHref =
      "https://lepak.dev/api/unsubscribe?t=payload.signature";
    const html = welcomeEmailHtml(unsubscribeHref);
    const latest = getLatestReleasedComic();
    assert.equal(WELCOME_SUBJECT, "You're in. Here's the latest strip.");
    assert.equal(WELCOME_FROM, "lepak.dev <hello@lepak.dev>");
    assert.equal(WELCOME_REPLY_TO, "hello@lepak.dev");
    assert.equal(latest.slug, "02-multi-layered-verification");
    assert.match(html, /You're in\. Here's the latest strip\.|New strips land here a day before they hit X\./);
    assert.match(html, /New strips land here a day before they hit X\./);
    assert.match(html, /You'll get each new strip of The dev called Dev, at most twice a week\. No strip, no email\./);
    assert.match(html, /You see every strip 24 hours before it goes up on X\./);
    assert.match(html, /Hit reply and say hi\. A human reads these\./);
    assert.match(html, /https:\/\/lepak\.dev\/comics\/email\/02-multi-layered-verification\.jpg/);
    assert.doesNotMatch(html, /https:\/\/lepak\.dev\/comics\/02-multi-layered-verification\.jpg/);
    assert.match(html, /width="560"/);
    assert.match(html, /max-width:560px/);
    assert.match(html, /Four-panel comic: a manager asks for multi-layered age verification tomorrow/);
    assert.match(html, /#02 · 29 Dec 2026/);
    assert.match(html, /https:\/\/lepak\.dev\/api\/unsubscribe\?t=payload\.signature/);
    assert.equal(
      welcomeListUnsubscribe(unsubscribeHref),
      `<${unsubscribeHref}>, <${EMAIL_UNSUBSCRIBE_MAILTO}>`,
    );
    assert.equal(WELCOME_LIST_UNSUBSCRIBE_POST, "List-Unsubscribe=One-Click");
    assert.match(html, /02-multi-layered-verification/);
    assert.match(html, /color-scheme" content="light dark"/);
    assert.match(
      html,
      /New strips land here a day before they hit X\.<\/div>\s*<span style="display:none;max-height:0;overflow:hidden;">(?:&#847;&zwnj;&nbsp;){100}<\/span>/,
    );
  });
});

describe("confirm email", () => {
  it("uses the locked confirm copy, invert-safe button, and footer without unsubscribe", () => {
    const token = "e".repeat(43);
    const html = confirmEmailHtml(token);
    assert.equal(CONFIRM_SUBJECT, "Confirm your lepak.dev subscription");
    assert.equal(CONFIRM_FROM, "lepak.dev <hello@lepak.dev>");
    assert.equal(CONFIRM_REPLY_TO, "hello@lepak.dev");
    assert.match(html, /One click, then new strips arrive a day before X\./);
    assert.match(
      html,
      /Confirm this address and new strips of The dev called Dev will reach you a day before they hit X\./,
    );
    assert.match(html, /The link works once and expires in 48 hours\./);
    assert.match(html, /Confirm subscription/);
    assert.match(html, /https:\/\/lepak\.dev\/confirm\?token=eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee/);
    assert.match(html, /Didn't sign up\? Ignore this email and nothing happens\./);
    assert.match(
      html,
      /Someone signed up at lepak\.dev with this address\. © 2026 lepak\.dev\. All rights reserved\. · Kuala Lumpur, Malaysia/,
    );
    assert.match(html, /background-color:#1A1A1A/);
    assert.match(html, /color:#FFFFFF/);
    assert.doesNotMatch(html, /Unsubscribe/);
    assert.equal(html, renderConfirmEmail(`https://lepak.dev/confirm?token=${token}`));
    assert.match(html, /One click, then new strips arrive a day before X\.<\/div>/);
    assert.doesNotMatch(html, /&#847;|&zwnj;/);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(hrefs, [
      `https://lepak.dev/confirm?token=${token}`,
    ]);
    const text = confirmEmailPlainText(token);
    assert.match(text, /Confirm this address and new strips of The dev called Dev will reach you a day before they hit X\./);
    assert.match(text, /The link works once and expires in 48 hours\./);
    assert.match(text, /Confirm subscription: https:\/\/lepak\.dev\/confirm\?token=eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee/);
    assert.match(text, /Didn't sign up\? Ignore this email and nothing happens\./);
    assert.match(
      text,
      /Someone signed up at lepak\.dev with this address\. © 2026 lepak\.dev\. All rights reserved\. · Kuala Lumpur, Malaysia/,
    );
  });
});

describe("dispatch template", () => {
  it("keeps Resend placeholders and the broadcast unsubscribe URL", () => {
    const html = readFileSync("emails/dispatch.html", "utf8");
    assert.match(html, /\{\{NUMBER\}\}/);
    assert.match(html, /\{\{DATE\}\}/);
    assert.match(html, /\{\{TITLE\}\}/);
    assert.match(html, /\{\{IMAGE_URL\}\}/);
    assert.match(html, /\{\{ALT\}\}/);
    assert.match(html, /\{\{STRIP_URL\}\}/);
    assert.match(html, /\{\{\{RESEND_UNSUBSCRIBE_URL\}\}\}/);
    assert.match(html, /New strip, a day before it's on X\./);
    assert.match(html, /Lived through this one\? Hit reply\. We might draw yours next\./);
    assert.match(html, /Share this strip/);
    assert.doesNotMatch(html, /02-multi-layered-verification/);
    assert.match(
      html,
      /New strip, a day before it's on X\.<\/div>\s*<span style="display:none;max-height:0;overflow:hidden;">(?:&#847;&zwnj;&nbsp;){100}<\/span>/,
    );
  });

  it("renders the same shared footer for a filled dispatch", () => {
    const html = renderDispatchEmail(
      {
        numberLabel: "#01",
        dateLabel: "29 Dec 2026",
        title: "Stakeholder Alignment",
        imageUrl: "https://lepak.dev/comics/email/01-stakeholder-alignment.jpg",
        alt: "Panel 1: test",
        stripUrl: "https://lepak.dev/comics/01-stakeholder-alignment",
      },
      "{{{RESEND_UNSUBSCRIBE_URL}}}",
    );
    assert.match(html, /Unsubscribe/);
  });
});
