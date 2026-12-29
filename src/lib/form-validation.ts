export const REQUIRED_FIELD_ERROR = "This one's required.";
export const BAD_URL_ERROR = "Enter a full link, like https://github.com/you.";
export const STORY_TOO_SHORT_ERROR = "Give us a bit more, at least 10 characters.";
export const SERVER_ERROR = "Something broke on our end. Try again in a minute.";
export const NOMINATE_BAD_REQUEST =
  "Could not submit that just now. Check the fields and try again.";
export const PITCH_BAD_REQUEST =
  "Could not send that just now. Check the fields and try again.";
export const SUBSCRIBE_BAD_REQUEST = "Enter a valid email address.";

export function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateNomination(fields: {
  handle: string;
  profileUrl: string;
  shipped: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!fields.handle.trim()) errors.handle = REQUIRED_FIELD_ERROR;

  const profileUrl = fields.profileUrl.trim();
  if (!profileUrl) errors.profileUrl = REQUIRED_FIELD_ERROR;
  else if (!isHttpUrl(profileUrl)) errors.profileUrl = BAD_URL_ERROR;

  if (!fields.shipped.trim()) errors.shipped = REQUIRED_FIELD_ERROR;
  return errors;
}

export function validateComicPitch(story: string): Record<string, string> {
  const trimmed = story.trim();
  if (!trimmed) return { story: REQUIRED_FIELD_ERROR };
  if (trimmed.length < 10) return { story: STORY_TOO_SHORT_ERROR };
  return {};
}

export function submitFailureMessage(
  status: number | "network",
  badRequestCopy: string,
): string {
  if (status === 400) return badRequestCopy;
  return SERVER_ERROR;
}
