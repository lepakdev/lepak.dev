-- Additive double opt-in columns. Existing rows stay unconfirmed (confirmed_at remains null).
alter table public.subscribers
  add column if not exists confirmed_at timestamptz,
  add column if not exists confirm_token_hash text,
  add column if not exists confirm_token_expires_at timestamptz,
  add column if not exists unsubscribed_at timestamptz;

create unique index if not exists subscribers_confirm_token_hash_uidx
  on public.subscribers (confirm_token_hash)
  where confirm_token_hash is not null;
