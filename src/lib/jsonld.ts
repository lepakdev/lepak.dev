export const SITE_DESCRIPTION =
  "lepak.dev is a Malaysian developer collective, based in Kuala Lumpur, for experienced engineers shipping real systems: dev spotlights, technical notes, and Lepak & Ship nights.";

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "lepak.dev",
        url: "https://lepak.dev",
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "Organization",
        name: "lepak.dev",
        url: "https://lepak.dev",
      },
    ],
  };
}
