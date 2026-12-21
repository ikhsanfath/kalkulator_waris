create table if not exists public.wedding_data (
  owner uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.wedding_data enable row level security;
drop policy if exists "milik sendiri" on public.wedding_data;
create policy "milik sendiri" on public.wedding_data for all to authenticated
  using (auth.uid() = owner) with check (auth.uid() = owner);
grant select, insert, update on public.wedding_data to authenticated;
