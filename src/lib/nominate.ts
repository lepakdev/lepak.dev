import { z } from "zod";
import { isHoneypotTripped } from "./honeypot";
import { jsonError, jsonOk } from "./parse-body";
import { normalizeProfileUrl } from "./profile-url";

const nominateSchema = z.object({
  mode: z.enum(["nominate", "self"]),
  handle: z.string().trim().min(1).max(80),
  profileUrl: z.string().trim().min(1).max(255),
  shipped: z.string().trim().min(1).max(500),
  website: z.unknown().optional(),
});

export type NominationInsert = {
  mode: "nominate" | "self";
  handle: string;
  profile_url: string;
  shipped: string;
};

export type NominateDeps = {
  insertNomination: (
    row: NominationInsert,
  ) => Promise<{ error: { code?: string } | null }>;
};

export async function handleNominate(
  body: Record<string, unknown> | null,
  deps: NominateDeps,
): Promise<Response> {
  if (body && isHoneypotTripped(body.website)) {
    return jsonOk();
  }
  if (!body) return jsonError(400);

  const parsed = nominateSchema.safeParse(body);
  if (!parsed.success) return jsonError(400);

  const profileUrl = normalizeProfileUrl(parsed.data.profileUrl);
  if (!profileUrl) return jsonError(400);

  const { error } = await deps.insertNomination({
    mode: parsed.data.mode,
    handle: parsed.data.handle,
    profile_url: profileUrl,
    shipped: parsed.data.shipped,
  });
  if (error) return jsonError(500);
  return jsonOk();
}
