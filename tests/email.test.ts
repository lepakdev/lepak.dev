import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { getLatestReleasedComic } from "../src/lib/comics";
import {
  EMAIL_UNSUBSCRIBE_MAILTO,
  renderDispatchEmail,
} from "../src/lib/email-html";
import {
  WELCOME_FROM,
  WELCOME_LIST_UNSUBSCRIBE,
  WELCOME_REPLY_TO,
  WELCOME_SUBJECT,
  welcomeEmailHtml,
} from "../src/lib/welcome-email";

describe("welcome email", () => {
  it("uses the locked subject, latest released strip, and mailto unsubscribe", () => {
    const html = welcomeEmailHtml();
    const latest = getLatestReleasedComic();
    assert.equal(WELCOME_SUBJECT, "You're in. Here's the latest strip.");
    assert.equal(WELCOME_FROM, "lepak.dev <hello@lepak.dev>");
    assert.equal(WELCOME_REPLY_TO, "baghavan@gmail.com");
    assert.equal(latest.slug, "01-stakeholder-alignment");
    assert.match(html, /You're in\. Here's the latest strip\.|New strips land here a day before they hit X\./);
    assert.match(html, /New strips land here a day before they hit X\./);
    assert.match(html, /You'll get each new strip of The dev called Dev, at most twice a week\. No strip, no email\./);
    assert.match(html, /You see every strip 24 hours before it goes up on X\./);
    assert.match(html, /Hit reply and say hi\. A human reads these\./);
    assert.match(html, /https:\/\/lepak\.dev\/comics\/email\/01-stakeholder-alignment\.jpg/);
    assert.match(html, /Panel 1: Morning guys!/);
    assert.match(html, /#01 · 29 Dec 2026/);
    assert.match(html, new RegExp(EMAIL_UNSUBSCRIBE_MAILTO.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.equal(
      WELCOME_LIST_UNSUBSCRIBE,
      "<mailto:hello@lepak.dev?subject=unsubscribe>",
    );
    assert.doesNotMatch(html, /02-multi-layered-verification/);
    assert.match(html, /color-scheme" content="light dark"/);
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
