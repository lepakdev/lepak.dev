export const EMAIL_UNSUBSCRIBE_MAILTO =
  "mailto:hello@lepak.dev?subject=unsubscribe";

const FONT_SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const FONT_MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

export type EmailStrip = {
  numberLabel: string;
  dateLabel: string;
  title: string;
  imageUrl: string;
  alt: string;
  stripUrl: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wordmarkRow(strip: EmailStrip): string {
  return `<tr>
            <td style="padding:0 0 24px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="font-family:${FONT_MONO};font-size:15px;line-height:1.4;color:#1A1A1A;">
                    lepak<span style="color:#E09F3E;">.</span>dev
                  </td>
                  <td align="right" style="font-family:${FONT_MONO};font-size:12px;line-height:1.4;color:#6B6F76;">
                    ${escapeHtml(strip.numberLabel)} · ${escapeHtml(strip.dateLabel)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
}

function stripRow(strip: EmailStrip): string {
  return `<tr>
            <td style="padding:0 0 24px 0;">
              <a href="${escapeHtml(strip.stripUrl)}" style="text-decoration:none;">
                <img src="${escapeHtml(strip.imageUrl)}" width="560" height="560" alt="${escapeHtml(strip.alt)}" style="display:block;width:100%;max-width:560px;height:auto;border:1px solid #E5E5E5;" />
              </a>
            </td>
          </tr>`;
}

function footerRow(unsubscribeHref: string): string {
  const linkStyle =
    "color:#1A1A1A;text-decoration:underline;display:inline-block;min-height:44px;line-height:44px;";
  return `<tr>
            <td style="padding:24px 0 0 0;border-top:1px solid #E5E5E5;font-family:${FONT_SANS};font-size:12px;line-height:1.5;color:#6B6F76;">
              You subscribed at lepak.dev to see new strips 24 hours before X.
              <a href="${unsubscribeHref}" style="${linkStyle}">Unsubscribe</a>
              · © 2026 lepak.dev. All rights reserved. · Kuala Lumpur, Malaysia
            </td>
          </tr>`;
}

function shell(preheader: string, inner: string): string {
  return `<!DOCTYPE html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="supported-color-schemes" content="light dark" />
    <title>lepak.dev</title>
  </head>
  <body style="margin:0;padding:0;background:#FFFFFF;color:#1A1A1A;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;">
            ${inner}
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function bodyParagraph(text: string): string {
  return `<tr>
            <td style="padding:0 0 16px 0;font-family:${FONT_SANS};font-size:16px;line-height:1.5;color:#1A1A1A;">
              ${text}
            </td>
          </tr>`;
}

export function renderWelcomeEmail(strip: EmailStrip): string {
  return shell(
    "New strips land here a day before they hit X.",
    [
      wordmarkRow(strip),
      stripRow(strip),
      bodyParagraph(
        "You'll get each new strip of The dev called Dev, at most twice a week. No strip, no email.",
      ),
      bodyParagraph("You see every strip 24 hours before it goes up on X."),
      bodyParagraph("Hit reply and say hi. A human reads these."),
      footerRow(EMAIL_UNSUBSCRIBE_MAILTO),
    ].join(""),
  );
}

export function renderDispatchEmail(
  strip: EmailStrip,
  unsubscribeHref: string,
): string {
  const linkStyle = "color:#1A1A1A;text-decoration:underline;";
  return shell(
    "New strip, a day before it's on X.",
    [
      wordmarkRow(strip),
      stripRow(strip),
      bodyParagraph("Lived through this one? Hit reply. We might draw yours next."),
      bodyParagraph(
        `Forwarded this? Get the next strip a day early at <a href="https://lepak.dev" style="${linkStyle}">lepak.dev</a>.`,
      ),
      bodyParagraph(
        `<a href="${escapeHtml(strip.stripUrl)}" style="${linkStyle}">Share this strip</a>`,
      ),
      footerRow(unsubscribeHref),
    ].join(""),
  );
}

export function welcomeEmailText(strip: EmailStrip): string {
  return [
    "You'll get each new strip of The dev called Dev, at most twice a week. No strip, no email.",
    "You see every strip 24 hours before it goes up on X.",
    "Hit reply and say hi. A human reads these.",
    "",
    `${strip.numberLabel} · ${strip.title}`,
    strip.stripUrl,
    "",
    "You subscribed at lepak.dev to see new strips 24 hours before X. Unsubscribe: mailto:hello@lepak.dev?subject=unsubscribe · © 2026 lepak.dev. All rights reserved. · Kuala Lumpur, Malaysia",
  ].join("\n");
}
