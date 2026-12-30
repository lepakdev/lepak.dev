# lepak.dev

## Dispatch email

`emails/dispatch.html` is the Resend broadcast template. Replace `{{NUMBER}}`, `{{DATE}}`, `{{TITLE}}`, `{{IMAGE_URL}}`, `{{ALT}}`, and `{{STRIP_URL}}` before sending. Leave `{{{RESEND_UNSUBSCRIBE_URL}}}` unchanged so Resend can fill the unsubscribe link. Subject: `Lepak-lah, Dev: <Title>`. Only released strips get an email image under `public/comics/email/`.

Only confirmed subscriber rows (`confirmed_at is not null` and `unsubscribed_at is null`) get synced to the Resend segment. Unconfirmed sign-ups stay in `subscribers` until they click the confirmation link.

## Double opt-in

`POST /api/subscribe` stores a SHA-256 of a 48-hour confirm token and emails the link. `GET /confirm?token=...` shows a confirmation button and does not consume the token. `POST /api/confirm?token=...` confirms the address once, then sends the welcome email. Confirm and welcome mail use reply-to `hello@lepak.dev`. Apply `supabase/migrations/20261230000000_add_subscriber_double_opt_in.sql` before deploying this flow. Do not store the raw token.

## Unsubscribe

Welcome mail uses RFC 8058 one-click unsubscribe at `POST /api/unsubscribe?t=...`. The token is an HMAC over the subscriber id and email, signed with `UNSUBSCRIBE_SECRET`. `GET` shows a confirmation button that POSTs.
