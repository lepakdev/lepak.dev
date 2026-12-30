import { getServiceClient } from "./supabase";

export type SubscriberRow = {
  id: string;
  email: string;
  source: string;
  confirmed_at: string | null;
  confirm_token_hash: string | null;
  confirm_token_expires_at: string | null;
  unsubscribed_at: string | null;
};

const SUBSCRIBER_COLUMNS =
  "id, email, source, confirmed_at, confirm_token_hash, confirm_token_expires_at, unsubscribed_at";

export function isActiveSubscriber(row: {
  confirmed_at: string | null;
  unsubscribed_at: string | null;
}): boolean {
  return Boolean(row.confirmed_at) && !row.unsubscribed_at;
}

export async function findSubscriberByEmail(
  email: string,
): Promise<SubscriberRow | null> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("subscribers")
    .select(SUBSCRIBER_COLUMNS)
    .eq("email", email)
    .maybeSingle();
  if (error) throw new Error("subscriber lookup failed");
  return data;
}

export async function insertPendingSubscriber(row: {
  email: string;
  source: string;
  confirm_token_hash: string;
  confirm_token_expires_at: string;
}): Promise<{ error: { code?: string } | null }> {
  const supabase = getServiceClient();
  const { error } = await supabase.from("subscribers").insert(row);
  return { error };
}

export async function refreshPendingConfirmToken(row: {
  email: string;
  confirm_token_hash: string;
  confirm_token_expires_at: string;
}): Promise<void> {
  const supabase = getServiceClient();
  const { error } = await supabase
    .from("subscribers")
    .update({
      confirm_token_hash: row.confirm_token_hash,
      confirm_token_expires_at: row.confirm_token_expires_at,
    })
    .eq("email", row.email)
    .or("confirmed_at.is.null,unsubscribed_at.not.is.null");
  if (error) throw new Error("subscriber token update failed");
}

export async function findPendingConfirmToken(hash: string, nowIso: string) {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("subscribers")
    .select("id")
    .eq("confirm_token_hash", hash)
    .gt("confirm_token_expires_at", nowIso)
    .or("confirmed_at.is.null,unsubscribed_at.not.is.null")
    .maybeSingle();
  if (error) throw new Error("subscriber confirm lookup failed");
  return Boolean(data);
}

export async function consumeConfirmToken(hash: string, nowIso: string) {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("subscribers")
    .update({
      confirmed_at: nowIso,
      unsubscribed_at: null,
      confirm_token_hash: null,
      confirm_token_expires_at: null,
    })
    .eq("confirm_token_hash", hash)
    .gt("confirm_token_expires_at", nowIso)
    .or("confirmed_at.is.null,unsubscribed_at.not.is.null")
    .select("id, email")
    .maybeSingle();
  if (error) throw new Error("subscriber confirm failed");
  return data;
}

export async function markSubscriberUnsubscribed(identity: {
  id: string;
  email: string;
}): Promise<void> {
  const supabase = getServiceClient();
  const { error } = await supabase
    .from("subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("id", identity.id)
    .eq("email", identity.email)
    .not("confirmed_at", "is", null)
    .is("unsubscribed_at", null);
  if (error) throw new Error("subscriber unsubscribe failed");
}

export async function listConfirmedSubscribers(): Promise<
  Array<{ email: string }>
> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("subscribers")
    .select("email")
    .not("confirmed_at", "is", null)
    .is("unsubscribed_at", null);
  if (error) throw new Error("confirmed subscriber list failed");
  return data ?? [];
}

export async function countConfirmedSubscribers(): Promise<number> {
  const supabase = getServiceClient();
  const { count, error } = await supabase
    .from("subscribers")
    .select("id", { count: "exact", head: true })
    .not("confirmed_at", "is", null)
    .is("unsubscribed_at", null);
  if (error) throw new Error("confirmed subscriber count failed");
  return count ?? 0;
}
