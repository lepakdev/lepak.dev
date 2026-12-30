import { createHash, randomBytes } from "node:crypto";

export const CONFIRM_TOKEN_BYTES = 32;
export const CONFIRM_TOKEN_TTL_MS = 48 * 60 * 60 * 1000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43,128}$/;

export function createConfirmToken(): string {
  return randomBytes(CONFIRM_TOKEN_BYTES).toString("base64url");
}

export function hashConfirmToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function confirmTokenExpiresAt(now: Date = new Date()): string {
  return new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS).toISOString();
}

export function isConfirmTokenShape(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}

export function isConfirmTokenExpired(
  expiresAt: string | null,
  now: Date = new Date(),
): boolean {
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() <= now.getTime();
}
