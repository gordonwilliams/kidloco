-- KidLoco shared leaderboard schema.
-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor → New query).
--
-- Kid-safety design:
-- * The ONLY personal data stored is a made-up "driver name" + score + stars.
--   No accounts, no email, no location, no chat, nothing else.
-- * Row Level Security is ON. The public (anon) role may only:
--     - SELECT scores (to show the leaderboard), and
--     - INSERT a score that passes the checks below.
--   No UPDATE, no DELETE from the public — nobody can edit or wipe the board.
-- * Checks keep junk out: sane score/star ranges, short driver names,
--   route ids that look like slugs. (Add new route ids here as routes ship,
--   or relax the route_id check if you prefer.)

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  route_id text not null
    check (route_id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  driver_name text not null
    check (char_length(driver_name) between 1 and 16),
  score integer not null
    check (score between 0 and 100000),
  stars integer not null
    check (stars between 0 and 3),
  created_at timestamptz not null default now()
);

create index if not exists scores_route_score_idx
  on public.scores (route_id, score desc, created_at asc);

alter table public.scores enable row level security;

-- Public leaderboard read.
drop policy if exists "scores are publicly readable" on public.scores;
create policy "scores are publicly readable"
  on public.scores
  for select
  to anon, authenticated
  using (true);

-- Public score submission (checks above still apply).
drop policy if exists "anyone can submit a score" on public.scores;
create policy "anyone can submit a score"
  on public.scores
  for insert
  to anon, authenticated
  with check (
    char_length(driver_name) between 1 and 16
    and score between 0 and 100000
    and stars between 0 and 3
  );

-- No update/delete policies: with RLS on, that means denied for anon.
-- Manage/clean the board yourself in the Supabase Table Editor
-- (e.g. delete a silly driver name) using your dashboard login.

grant select, insert on public.scores to anon, authenticated;
