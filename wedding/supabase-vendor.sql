create table if not exists public.app_admins (uid uuid primary key references auth.users on delete cascade);
alter table public.app_admins enable row level security;
drop policy if exists "cek diri" on public.app_admins;
create policy "cek diri" on public.app_admins for select to authenticated using (uid = auth.uid());
grant select on public.app_admins to authenticated;

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null, category text not null, city text, description text,
  price_from bigint, price_to bigint, contact text, whatsapp text, phone text,
  address text, website text, instagram text, portfolio text,
  photos text[] not null default '{}', published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.vendors enable row level security;
drop policy if exists "lihat" on public.vendors;
drop policy if exists "admin" on public.vendors;
create policy "lihat" on public.vendors for select using (published);
create policy "admin" on public.vendors for all to authenticated
  using (exists (select 1 from public.app_admins where uid = auth.uid()))
  with check (exists (select 1 from public.app_admins where uid = auth.uid()));
grant select on public.vendors to anon, authenticated;
grant insert, update, delete on public.vendors to authenticated;

insert into storage.buckets (id, name, public) values ('vendor','vendor',true) on conflict do nothing;
drop policy if exists "admin foto vendor" on storage.objects;
create policy "admin foto vendor" on storage.objects for all to authenticated
  using (bucket_id = 'vendor' and exists (select 1 from public.app_admins where uid = auth.uid()))
  with check (bucket_id = 'vendor' and exists (select 1 from public.app_admins where uid = auth.uid()));

-- Jadikan kamu admin: ganti email di bawah.
insert into public.app_admins select id from auth.users where email = 'EMAIL_KAMU' on conflict do nothing;
