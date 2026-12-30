const TOKEN_PATHS = [
  "/confirm",
  "/unsubscribe",
  "/api/confirm",
  "/api/unsubscribe",
];

function pathOf(url: string): string {
  try {
    return new URL(url, "https://lepak.dev").pathname;
  } catch {
    return url.split(/[?#]/, 1)[0] ?? url;
  }
}

export function redactAnalyticsUrl(url: string): string {
  const path = pathOf(url);
  const redact = TOKEN_PATHS.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
  if (!redact) return url;

  try {
    const parsed = new URL(url, "https://lepak.dev");
    parsed.search = "";
    parsed.hash = "";
    if (/^https?:\/\//i.test(url)) return parsed.toString();
    return `${parsed.pathname}`;
  } catch {
    return path;
  }
}
