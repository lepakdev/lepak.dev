const ALLOWED_HOSTS = new Set(["github.com", "x.com", "twitter.com"]);

export function normalizeProfileUrl(raw: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;

  let host = parsed.hostname.toLowerCase();
  if (host.startsWith("www.")) {
    host = host.slice(4);
  }
  if (!ALLOWED_HOSTS.has(host)) return null;

  const pathname = parsed.pathname;
  if (!pathname || pathname === "/") return null;
  if (pathname.length > 255) return null;

  const normalized = `https://${host}${pathname}${parsed.search}`;
  if (normalized.length > 255) return null;
  return normalized;
}
