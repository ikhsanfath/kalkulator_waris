create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text, nama text, hp text,
  setuju_privasi_pada timestamptz, versi_privasi text,
  dibuat timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "lihat sendiri" on public.profiles;
create policy "lihat sendiri" on public.profiles for select to authenticated using (id = auth.uid());
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create or replace function public.buat_profil() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, email, nama, hp, setuju_privasi_pada, versi_privasi)
  values (new.id, new.email, left(m->>'nama', 80), left(m->>'hp', 20),
          case when m->>'setuju_privasi' = 'true' then now() end, m->>'versi_privasi')
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists buat_profil on auth.users;
create trigger buat_profil after insert on auth.users for each row execute function public.buat_profil();

-- akun yang sudah ada
insert into public.profiles (id, email) select id, email from auth.users on conflict (id) do nothing;

-- melengkapi pendaftaran lewat Google
create or replace function public.lengkapi_profil(p_hp text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set hp = left(p_hp, 20), setuju_privasi_pada = now(), versi_privasi = '2026-12-28',
    nama = coalesce(nama, left(auth.jwt()->'user_metadata'->>'full_name', 80))
  where id = auth.uid();
$$;
revoke all on function public.lengkapi_profil(text) from public, anon;
grant execute on function public.lengkapi_profil(text) to authenticated;
