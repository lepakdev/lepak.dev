import { createHmac, timingSafeEqual } from "node:crypto";

export type UnsubscribeIdentity = {
  id: string;
  email: string;
};

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function signUnsubscribeToken(
  identity: UnsubscribeIdentity,
  secret: string,
): string {
  const payload = Buffer.from(
    JSON.stringify({ id: identity.id, email: identity.email }),
    "utf8",
  ).toString("base64url");
  return `${payload}.${signPayload(payload, secret)}`;
}

export function verifyUnsubscribeToken(
  token: string,
  secret: string,
): UnsubscribeIdentity | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;

  const expected = signPayload(payload, secret);
  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (
    actualBuf.length !== expectedBuf.length ||
    !timingSafeEqual(actualBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as UnsubscribeIdentity).id !== "string" ||
      typeof (parsed as UnsubscribeIdentity).email !== "string"
    ) {
      return null;
    }
    return {
      id: (parsed as UnsubscribeIdentity).id,
      email: (parsed as UnsubscribeIdentity).email,
    };
  } catch {
    return null;
  }
}

export function unsubscribeUrl(token: string): string {
  return `https://lepak.dev/api/unsubscribe?t=${encodeURIComponent(token)}`;
}
