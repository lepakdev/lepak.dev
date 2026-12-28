create table if not exists public.comic_pitches (
  id uuid primary key default gen_random_uuid(),
  story text not null check (char_length(trim(story)) between 10 and 600),
  credit_handle text check (
    credit_handle is null
    or char_length(trim(credit_handle)) between 1 and 80
  ),
  status text not null default 'pending' check (status in ('pending', 'shortlisted', 'drawn', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.comic_pitches enable row level security;
revoke all on table public.comic_pitches from anon, authenticated;
