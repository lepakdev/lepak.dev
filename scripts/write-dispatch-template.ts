import { writeFileSync } from "node:fs";
import { renderDispatchEmail } from "../src/lib/email-html";

const html = renderDispatchEmail(
  {
    numberLabel: "{{NUMBER}}",
    dateLabel: "{{DATE}}",
    title: "{{TITLE}}",
    imageUrl: "{{IMAGE_URL}}",
    alt: "{{ALT}}",
    stripUrl: "{{STRIP_URL}}",
  },
  "{{{RESEND_UNSUBSCRIBE_URL}}}",
);

writeFileSync(
  "emails/dispatch.html",
  html.replace("<title>lepak.dev</title>", "<title>Lepak-lah, Dev: {{TITLE}}</title>"),
);
