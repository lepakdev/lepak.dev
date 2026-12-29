import { z } from "zod";
import { isHoneypotTripped } from "./honeypot";
import { jsonError, jsonOk } from "./parse-body";

const comicPitchSchema = z.object({
  story: z.string().trim().min(10).max(600),
  creditHandle: z.string().optional(),
  website: z.unknown().optional(),
});

export type ComicPitchInsert = {
  story: string;
  credit_handle: string | null;
};

export type ComicPitchDeps = {
  insertPitch: (
    row: ComicPitchInsert,
  ) => Promise<{ error: { code?: string } | null }>;
};

function normalizeCreditHandle(value: string | undefined): string | null | "invalid" {
  if (value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > 80) return "invalid";
  return trimmed;
}

export async function handleComicPitch(
  body: Record<string, unknown> | null,
  deps: ComicPitchDeps,
): Promise<Response> {
  if (body && isHoneypotTripped(body.website)) {
    return jsonOk();
  }
  if (!body) return jsonError(400);

  const parsed = comicPitchSchema.safeParse(body);
  if (!parsed.success) return jsonError(400);

  const creditHandle = normalizeCreditHandle(parsed.data.creditHandle);
  if (creditHandle === "invalid") return jsonError(400);

  const { error } = await deps.insertPitch({
    story: parsed.data.story,
    credit_handle: creditHandle,
  });
  if (error) return jsonError(500);
  return jsonOk();
}
