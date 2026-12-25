# Ummativerse

One stop web for ummah. Situs statis tanpa build: HTML, CSS, dan JavaScript biasa, dihosting di GitHub Pages.

## Struktur

```
index.html, 404.html   beranda dan halaman galat
assets/css|js|img      gaya, skrip (MODULES, konfigurasi), dan logo bersama
<layanan>/             waris, zakat, haid, ruang-bintang, undangan, wedding, wedding-talk, quran
supabase/sql|functions skema basis data dan fungsi server
tests/                 uji mesin hitung: npm test
```

Tiap layanan hidup di foldernya sendiri dengan CSS dan JavaScript sendiri, jadi tidak saling bentrok. Yang dipakai bersama hanya bilah atas, kaki halaman, dan favicon.

## Menambah layanan baru

1. Buat folder, misalnya `zakat/`, dengan `index.html` di dalamnya.
2. Pasang bilah bersama di halamannya:
   ```html
   <link rel="stylesheet" href="../assets/css/site.css">
   ...
   <div id="uv-bar"></div>
   <script src="../assets/js/site.js" data-root="../" data-active="zakat"></script>
   ```
3. Di `assets/js/site.js`, ubah baris layanannya di `MODULES`: isi `href: 'zakat/'` dan `ready: true`. Kartu di beranda, tautan di bilah atas, dan kaki halaman ikut otomatis.

Pakai alamat relatif (`../assets/...`), bukan `/assets/...`, supaya situs jalan di `user.github.io/repo/` maupun di domain sendiri.

## Menjalankan lokal

Buka `index.html` langsung di browser, atau jalankan server sederhana: `python -m http.server 8000`.
Ruang Bintang Islam memuat pustaka dan peta dari internet (Astronomy Engine, MapLibre, OpenFreeMap, Esri, Nominatim), jadi butuh koneksi dan sebaiknya dibuka lewat http, bukan file.

## Deploy

Setiap push ke `main` menjalankan uji lalu menerbitkan situs lewat GitHub Actions. Pengaturan sekali saja: Settings, Pages, Source: **GitHub Actions**.

## Memakai domain ummativerse.com (nanti)

1. Di penyedia domain, arahkan DNS ke GitHub Pages: empat record `A` ke `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, dan satu `CNAME` untuk `www` ke `ikhsanfath.github.io`.
2. Buat berkas `CNAME` di akar repo berisi satu baris: `ummativerse.com`.
3. Settings, Pages, isi Custom domain, lalu centang Enforce HTTPS setelah sertifikat siap.

## Catatan

Semua alat hanya membantu perhitungan dan informasi. Bukan pengganti fatwa ulama, putusan pengadilan, atau penetapan resmi pemerintah.
