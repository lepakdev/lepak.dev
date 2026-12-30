# lepak.dev

## Dispatch email

`emails/dispatch.html` is the Resend broadcast template. Replace `{{NUMBER}}`, `{{DATE}}`, `{{TITLE}}`, `{{IMAGE_URL}}`, `{{ALT}}`, and `{{STRIP_URL}}` before sending. Leave `{{{RESEND_UNSUBSCRIBE_URL}}}` unchanged so Resend can fill the unsubscribe link. Subject: `Lepak-lah, Dev: <Title>`. Only released strips get an email image under `public/comics/email/`.
