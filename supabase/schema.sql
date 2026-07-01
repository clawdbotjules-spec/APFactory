-- 21 Edge — Supabase schema
-- Run in the Supabase SQL editor, then seed casinos from lib/casino-seed-data.ts
-- (or via the seed block at the bottom).

-- ============================================================
-- Profiles (extends auth.users)
-- ============================================================
create table if not exists profiles (
  id uuid references auth.users primary key,
  display_name text,
  email text,
  trial_start timestamptz default now(),
  stripe_customer_id text,
  subscription_status text default 'trialing', -- 'trialing' | 'active' | 'canceled' | 'expired'
  subscription_end timestamptz,
  created_at timestamptz default now()
);

-- Auto-create a profile row on signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Practice sessions
-- ============================================================
create table if not exists practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  type text not null, -- 'basic_strategy' | 'counting' | 'deviations'
  hands_played int default 0,
  correct int default 0,
  accuracy numeric(5,2),
  duration_seconds int,
  created_at timestamptz default now()
);

create index if not exists practice_sessions_user_idx
  on practice_sessions (user_id, created_at desc);

-- ============================================================
-- Casinos
-- ============================================================
create table if not exists casinos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  state text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  min_bet int,
  max_bet int,
  num_decks int,
  penetration text,
  rules jsonb, -- { "h17": true, "das": true, "surrender": true }
  num_tables int,
  status text default 'approved', -- 'approved' | 'pending'
  submitted_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- ============================================================
-- Casino reviews
-- ============================================================
create table if not exists casino_reviews (
  id uuid primary key default gen_random_uuid(),
  casino_id uuid references casinos(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  rating int check (rating between 1 and 5),
  review_text text,
  tags text[],
  created_at timestamptz default now()
);

create index if not exists casino_reviews_casino_idx
  on casino_reviews (casino_id, created_at desc);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table profiles enable row level security;
alter table practice_sessions enable row level security;
alter table casinos enable row level security;
alter table casino_reviews enable row level security;

-- Profiles: owner read/update only.
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- Practice sessions: owner read/write.
create policy "sessions_select_own" on practice_sessions
  for select using (auth.uid() = user_id);
create policy "sessions_insert_own" on practice_sessions
  for insert with check (auth.uid() = user_id);
create policy "sessions_delete_own" on practice_sessions
  for delete using (auth.uid() = user_id);

-- Casinos: approved rows are public; users can submit pending casinos.
create policy "casinos_select_approved" on casinos
  for select using (status = 'approved' or submitted_by = auth.uid());
create policy "casinos_insert_pending" on casinos
  for insert with check (auth.uid() = submitted_by and status = 'pending');

-- Reviews: publicly readable; authors write their own.
create policy "reviews_select_all" on casino_reviews
  for select using (true);
create policy "reviews_insert_own" on casino_reviews
  for insert with check (auth.uid() = user_id);
create policy "reviews_update_own" on casino_reviews
  for update using (auth.uid() = user_id);
create policy "reviews_delete_own" on casino_reviews
  for delete using (auth.uid() = user_id);
