create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  source text not null default 'hero' check (source in ('hero', 'footer', 'notes', 'lepak')),
  created_at timestamptz not null default now()
);

create unique index if not exists subscribers_email_lower_uidx
  on public.subscribers (lower(email));

alter table public.subscribers enable row level security;
revoke all on table public.subscribers from anon, authenticated;

create table if not exists public.spotlight_nominations (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('nominate', 'self')),
  handle text not null check (char_length(trim(handle)) between 1 and 80),
  profile_url text not null check (
    char_length(profile_url) <= 255
    and profile_url ~ '^https://(github\.com|x\.com|twitter\.com)/'
  ),
  shipped text not null check (char_length(trim(shipped)) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'invited', 'published', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.spotlight_nominations enable row level security;
revoke all on table public.spotlight_nominations from anon, authenticated;
