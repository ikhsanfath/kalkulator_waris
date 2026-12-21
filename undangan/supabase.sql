create table ucapan(id bigint generated always as identity primary key, slug text not null check(char_length(slug)<=80),
 nama text not null check(char_length(nama) between 1 and 60), hadir text check(hadir in('Hadir','Tidak Hadir')),
 jumlah int check(jumlah between 0 and 10), pesan text check(char_length(pesan)<=500), dibuat timestamptz default now());
alter table ucapan enable row level security;
create policy baca on ucapan for select using (pesan is not null);
create policy kirim on ucapan for insert with check (true);
grant select, insert on ucapan to anon;
