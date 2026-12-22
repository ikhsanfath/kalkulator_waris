create or replace function public.ambil_rsvp(p_slug text)
returns table(nama text, hadir text, jumlah int)
language sql security definer set search_path = public as $$
  select distinct on (lower(u.nama)) u.nama, u.hadir, u.jumlah from ucapan u
  where u.slug = p_slug and u.hadir is not null
    and exists (select 1 from app_admins a where a.uid = auth.uid())
  order by lower(u.nama), u.dibuat desc
$$;
revoke all on function public.ambil_rsvp(text) from public, anon;
grant execute on function public.ambil_rsvp(text) to authenticated;
