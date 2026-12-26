# Ittarista Bucket Jogja — Website Katalog

Website katalog buket dengan pemesanan lewat WhatsApp dan dashboard admin untuk CRUD katalog.

**Teknologi:** React 19 + Vite + TypeScript · Tailwind CSS v4 · React Router · TanStack Query · Zustand (keranjang) · Supabase (database, login admin, storage foto) · Cloudflare Workers (hosting statis).

---

## 1. Jalankan di laptop (mode demo)

Perlu Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Tanpa file `.env`, website jalan dalam **mode demo** memakai data contoh (`src/lib/demo.ts`) supaya tampilan bisa dicek dulu. Dashboard admin baru bisa dipakai setelah Supabase terhubung.

## 2. Hubungkan Supabase (gratis)

1. Buat project di https://supabase.com (region Singapore paling dekat).
2. Buka **SQL Editor**, jalankan isi `supabase/migrations/0001_schema.sql`, lalu `supabase/migrations/0002_konten_beranda.sql`, lalu `supabase/seed.sql`. (Kalau 0001 sudah pernah dijalankan, cukup jalankan 0002.)
   Ini membuat semua tabel, aturan keamanan (RLS), bucket foto `media`, dan data awal (harga rakit buket, tambahan, kategori, FAQ, beberapa produk contoh).
3. Salin `.env.example` menjadi `.env`, isi dari **Project Settings → API Keys**:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_KEY` = **Publishable key** (atau anon public key). Jangan pernah memakai secret / service_role key di sini.
4. Buat akun admin: **Authentication → Users → Add user** (isi email + password, centang Auto Confirm).
5. Jadikan user itu admin, di SQL Editor:
   ```sql
   insert into public.admins (user_id, name)
   select id, 'Admin Ittarista' from auth.users where email = 'email-admin@contoh.com';
   ```
6. Jalankan ulang `npm run dev`, lalu masuk di http://localhost:5173/admin/login.

Untuk link **Lupa password**, isi **Authentication → URL Configuration**: Site URL = alamat website, dan tambahkan `https://domain-kamu/admin/reset-password` ke Redirect URLs.

## 3. Deploy ke Cloudflare Workers (gratis)

1. Push project ini ke repository GitHub (private boleh).
2. Cloudflare Dashboard → **Workers & Pages → Create → Import a repository** → pilih repo.
3. Isi:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
4. **Settings → Variables and secrets** (bagian _Build_): tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_KEY`, lalu deploy ulang.
5. Website tampil di `https://ittarista-bucket-jogja.<akun>.workers.dev`. Domain sendiri bisa ditambah di **Settings → Domains & Routes**.

`wrangler.jsonc` sudah mengatur fallback single-page application, jadi `/produk/...` dan `/admin/...` tidak 404 saat di-refresh. Setiap push ke GitHub otomatis build & deploy ulang.

Deploy manual dari laptop juga bisa: `npx wrangler login` lalu `npm run deploy`.

## SEO

- Alamat website ditulis di satu tempat: `SITE_URL` di `src/lib/site.ts`. Kalau pindah ke domain sendiri, ganti di situ lalu push.
- Setiap build otomatis membuat `sitemap.xml` (halaman, kategori, dan produk dari Supabase) dan `robots.txt` (halaman `/admin` tidak diindeks).
- Judul, deskripsi, pratinjau link, dan data terstruktur Google (profil toko & produk) diatur komponen `Seo`.
- Daftarkan website di [Google Search Console](https://search.google.com/search-console), lalu kirim `https://<alamat-website>/sitemap.xml`.
- Gambar pratinjau link ada di `public/og.jpg` (1200×630).

## 4. Jaga Supabase tetap aktif & ada backup

Di GitHub repo → **Settings → Secrets and variables → Actions**, tambahkan:

| Secret            | Isi                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `SUPABASE_URL`    | Project URL                                                                               |
| `SUPABASE_KEY`    | Publishable / anon key                                                                    |
| `SUPABASE_DB_URL` | Connection string Postgres (Supabase → Connect → Session pooler), lengkap dengan password |

- `keepalive.yml` memanggil database tiap 3 hari supaya project gratis tidak di-pause karena sepi.
- `backup.yml` membuat backup database tiap minggu, tersimpan 90 hari di tab **Actions → artifact**.

## 5. Struktur folder

```
src/
  App.tsx               routing semua halaman
  index.css             token warna, font, tombol (dari DESIGN.md)
  lib/
    api.ts              hook data halaman publik
    admin.ts            login admin, upload foto (kompres WebP), CRUD
    wa.ts               template pesan WhatsApp
    demo.ts             data contoh mode demo
  store/cart.ts         keranjang (tersimpan di browser)
  components/
    layout/PublicLayout.tsx   navbar, footer, drawer keranjang, tombol WA
    ui/                 kartu produk, akordion, isian pesanan
    admin/              layout & CRUD admin
  pages/                Beranda, Katalog, Detail Produk, Rakit Buket, Keranjang, Galeri, info
  pages/admin/          Login, Dashboard, Produk, Kategori & Momen, Tambahan, Konten Beranda, Galeri, FAQ, Pengaturan, Akun
supabase/
  migrations/0001_schema.sql   tabel + RLS + bucket foto
  migrations/0002_konten_beranda.sql  label tombol & label harga hero
  seed.sql                     data awal
```

## 6. Catatan sebelum rilis

- Isi **Kebijakan Pemesanan** (`src/pages/Info.tsx`) masih umum, konfirmasikan ke klien.
- Harga tambahan **Mutiara** belum jelas di katalog, sementara nonaktif di tabel `addons`.
- Kategori **Rokok** dan **Kopi + Rokok** sengaja disembunyikan (PP 28/2024 Pasal 434).
- Ganti foto contoh di `public/demo/` dan `public/og.jpg` dengan foto asli resolusi tinggi dari klien; upload foto produk lewat admin.
- Paket gratis Supabase: database 0,5 GB, storage 1 GB, egress 5 GB/bulan. Foto otomatis dikompres ke WebP ±100–200 KB saat diunggah.

## Menulis kode

Ikuti [docs/CLEAN_CODE.md](docs/CLEAN_CODE.md). Sebelum commit:

```bash
npm run format
npm run check
```
