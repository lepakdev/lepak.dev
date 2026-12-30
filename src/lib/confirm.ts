import {
  hashConfirmToken,
  isConfirmTokenShape,
} from "./confirm-token";

export type ConfirmResult = "confirmed" | "expired";
export type ConfirmPreview = "pending" | "expired";

export type ConfirmDeps = {
  consumeToken: (
    hash: string,
    nowIso: string,
  ) => Promise<{ email: string } | null>;
  sendWelcome: (email: string) => Promise<void>;
  resendEnabled: boolean;
  now?: () => Date;
};

export type ConfirmPreviewDeps = {
  findPendingToken?: (
    hash: string,
    nowIso: string,
  ) => Promise<boolean>;
  now?: () => Date;
};

export function readConfirmToken(
  token: string | string[] | undefined,
): string | null {
  const value = Array.isArray(token) ? token[0] : token;
  return value && isConfirmTokenShape(value) ? value : null;
}

export async function previewConfirm(
  token: string | string[] | undefined,
  deps: ConfirmPreviewDeps = {},
): Promise<ConfirmPreview> {
  const value = readConfirmToken(token);
  if (!value) return "expired";
  if (!deps.findPendingToken) return "pending";

  const now = deps.now?.() ?? new Date();
  const pending = await deps.findPendingToken(
    hashConfirmToken(value),
    now.toISOString(),
  );
  return pending ? "pending" : "expired";
}

export async function handleConfirm(
  token: string | string[] | undefined,
  deps: ConfirmDeps,
): Promise<ConfirmResult> {
  const value = readConfirmToken(token);
  if (!value) return "expired";

  const now = deps.now?.() ?? new Date();
  const consumed = await deps.consumeToken(
    hashConfirmToken(value),
    now.toISOString(),
  );
  if (!consumed) return "expired";

  if (deps.resendEnabled) {
    try {
      await deps.sendWelcome(consumed.email);
    } catch {
      // Confirmation succeeded; welcome mail is best-effort.
    }
  }

  return "confirmed";
}
