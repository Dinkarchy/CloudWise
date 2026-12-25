-- Run this in your Supabase SQL Editor to create the scenarios table

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  workload jsonb not null,
  recommendation jsonb not null,
  costs jsonb not null,
  elasticity jsonb not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.scenarios enable row level security;

-- Allow public read/insert for hackathon demo (no auth required)
drop policy if exists "Allow public read" on public.scenarios;
create policy "Allow public read"
  on public.scenarios
  for select
  using (true);

drop policy if exists "Allow public insert" on public.scenarios;
create policy "Allow public insert"
  on public.scenarios
  for insert
  with check (true);
