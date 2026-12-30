import { verifyUnsubscribeToken } from "./unsubscribe-token";

export type UnsubscribeDeps = {
  secret: string | undefined;
  markUnsubscribed: (identity: {
    id: string;
    email: string;
  }) => Promise<void>;
};

export function readUnsubscribeToken(
  token: string | string[] | undefined,
): string | null {
  const value = Array.isArray(token) ? token[0] : token;
  return value && value.length > 0 ? value : null;
}

export async function handleUnsubscribePost(
  token: string | string[] | undefined,
  deps: UnsubscribeDeps,
): Promise<boolean> {
  const value = readUnsubscribeToken(token);
  if (!value || !deps.secret) return false;
  const identity = verifyUnsubscribeToken(value, deps.secret);
  if (!identity) return false;
  await deps.markUnsubscribed(identity);
  return true;
}

export function isUnsubscribeTokenValid(
  token: string | string[] | undefined,
  secret: string | undefined,
): boolean {
  const value = readUnsubscribeToken(token);
  if (!value || !secret) return false;
  return verifyUnsubscribeToken(value, secret) !== null;
}
