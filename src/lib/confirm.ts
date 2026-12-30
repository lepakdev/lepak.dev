import {
  hashConfirmToken,
  isConfirmTokenShape,
} from "./confirm-token";

export type ConfirmResult = "confirmed" | "expired";

export type ConfirmDeps = {
  consumeToken: (
    hash: string,
    nowIso: string,
  ) => Promise<{ email: string } | null>;
  sendWelcome: (email: string) => Promise<void>;
  resendEnabled: boolean;
  now?: () => Date;
};

export async function handleConfirm(
  token: string | string[] | undefined,
  deps: ConfirmDeps,
): Promise<ConfirmResult> {
  const value = Array.isArray(token) ? token[0] : token;
  if (!value || !isConfirmTokenShape(value)) return "expired";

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
