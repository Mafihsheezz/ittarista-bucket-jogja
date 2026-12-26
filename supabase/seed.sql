-- =====================================================================
-- Data awal Ittarista Bucket Jogja (jalankan setelah 0001_schema.sql)
-- Harga diambil dari katalog PDF klien. Produk contoh tanpa foto:
-- foto diunggah lewat dashboard admin.
-- =====================================================================

insert into public.store_settings (id, maps_url) values (1, 'https://maps.app.goo.gl/KmVADGawhsFCkqXaA') on conflict (id) do nothing;

insert into public.categories (name, slug, sort_order, is_visible, seo_description) values
  ('Satin', 'satin', 1, true, 'Buket bunga satin handmade, bisa gliter atau non gliter.'),
  ('Snack', 'snack', 2, true, 'Buket snack untuk wisuda dan ulang tahun.'),
  ('Uang', 'uang', 3, true, 'Buket uang dengan nominal sesuai keinginan.'),
  ('Boneka', 'boneka', 4, true, 'Buket boneka wisuda dan boneka lucu.'),
  ('Coklat', 'coklat', 5, true, 'Buket coklat untuk momen manis.'),
  ('Kopi', 'kopi', 6, true, 'Buket kopi sachet dan kopi kekinian.'),
  ('Artificial', 'artificial', 7, true, 'Buket bunga artificial yang awet.'),
  ('Skripsi', 'skripsi', 8, true, 'Buket dari lembaran skripsi, kenang-kenangan kelulusan.'),
  ('Buket Kosong', 'buket-kosong', 9, true, 'Buket kosong, isi sendiri sesuai keinginan.'),
  -- tidak tampil di website (PP 28/2024 Pasal 434: produk tembakau tidak dijual lewat situs tanpa verifikasi umur)
  ('Kopi + Rokok', 'kopi-rokok', 90, false, null),
  ('Rokok', 'rokok', 91, false, null);

insert into public.occasions (name, slug, sort_order) values
  ('Wisuda', 'wisuda', 1), ('Ulang Tahun', 'ulang-tahun', 2), ('Anniversary', 'anniversary', 3),
  ('Sidang & Skripsi', 'sidang-skripsi', 4), ('Lamaran', 'lamaran', 5), ('Hari Ibu', 'hari-ibu', 6), ('Valentine', 'valentine', 7);

-- ---------- produk builder (Rakit Buket) ----------
insert into public.products (code, name, slug, category_id, description, price_type, builder_kind, base_price, status, sort_order)
values
  ('RKT-SAT', 'Rakit Buket Satin', 'rakit-buket-satin', (select id from public.categories where slug = 'satin'),
   'Pilih jumlah tangkai dan finishing gliter atau non gliter, lalu tambahkan hiasan sesuai selera.', 'builder', 'satin', 35000, 'ready', 0),
  ('RKT-SKR', 'Rakit Buket Skripsi', 'rakit-buket-skripsi', (select id from public.categories where slug = 'skripsi'),
   'Buket dari lembaran skripsi. Kertas dari kamu atau full kertas skripsi dari kami.', 'builder', 'skripsi', 45000, 'ready', 0);

-- Satin: 3–40 tangkai, non gliter & gliter
with p as (select id from public.products where slug = 'rakit-buket-satin'),
v(stems, non_gliter, gliter, ord) as (values
  (3, 35000, 40000, 1), (5, 55000, 65000, 2), (7, 70000, 85000, 3), (10, 95000, 115000, 4), (15, 140000, 170000, 5),
  (20, 185000, 225000, 6), (25, 225000, 275000, 7), (30, 270000, 330000, 8), (35, 320000, 390000, 9), (40, 370000, 450000, 10))
insert into public.builder_options (product_id, label, stems, finish, price, sort_order)
select p.id, v.stems || ' tangkai, non gliter', v.stems, 'non_gliter', v.non_gliter, v.ord from p, v
union all
select p.id, v.stems || ' tangkai, gliter', v.stems, 'gliter', v.gliter, v.ord from p, v;

-- Skripsi: 10–35 tangkai, tiga jenis kertas
with p as (select id from public.products where slug = 'rakit-buket-skripsi'),
v(stems, klien_gliter, klien_non, full_non, ord) as (values
  (10, 65000, 60000, 45000, 1), (15, 82000, 77000, 63000, 2), (20, 107000, 102000, 80000, 3),
  (25, 125000, 120000, 98000, 4), (30, 150000, 145000, 115000, 5), (35, 168000, 163000, 133000, 6))
insert into public.builder_options (product_id, label, stems, finish, price, sort_order)
select p.id, v.stems || ' tangkai, kertas dari kamu + cello + gliter', v.stems, 'skripsi_klien_gliter', v.klien_gliter, v.ord from p, v
union all
select p.id, v.stems || ' tangkai, kertas dari kamu, non gliter', v.stems, 'skripsi_klien_non_gliter', v.klien_non, v.ord from p, v
union all
select p.id, v.stems || ' tangkai, full kertas skripsi, non gliter', v.stems, 'skripsi_full_non_gliter', v.full_non, v.ord from p, v;

-- ---------- tambahan ----------
insert into public.addons (name, price, is_active, sort_order) values
  ('Kupu-kupu', 2000, true, 1), ('Lampu LED', 5000, true, 2), ('Mahkota kecil', 15000, true, 3),
  ('Tille salju', 15000, true, 4), ('Selendang', 5000, true, 5),
  ('Mutiara', 0, false, 6);  -- harga belum jelas di katalog ("1Rp/@"), aktifkan setelah dikonfirmasi klien

insert into public.addon_links (addon_id, category_id)
select a.id, c.id from public.addons a, public.categories c where c.slug in ('satin', 'skripsi');

-- ---------- produk contoh (ganti/hapus lewat admin) ----------
insert into public.products (code, name, slug, category_id, description, base_price, status, label, is_featured, sort_order) values
  ('SAT-15P', 'Buket Satin Pink 15 Tangkai', 'buket-satin-pink-15-tangkai', (select id from public.categories where slug = 'satin'),
   '15 tangkai mawar satin pink lembut dengan kertas wrapping Korea dan pita serasi.', 140000, 'ready', 'best_seller', true, 1),
  ('BON-WIS', 'Buket Boneka Wisuda & Coklat', 'buket-boneka-wisuda-coklat', (select id from public.categories where slug = 'boneka'),
   'Boneka wisuda dengan coklat dan hiasan bunga satin.', 185000, 'ready', 'best_seller', true, 2),
  ('SNK-PCK', 'Buket Snack Pocky & Beng-Beng', 'buket-snack-pocky-beng-beng', (select id from public.categories where slug = 'snack'),
   'Rangkaian snack favorit dengan wrapping transparan.', 95000, 'ready', null, true, 3),
  ('UNG-20', 'Buket Uang 20 Lembar', 'buket-uang-20-lembar', (select id from public.categories where slug = 'uang'),
   'Harga belum termasuk nominal uang. Lembaran uang disiapkan sesuai permintaan.', 60000, 'preorder', null, false, 4);
update public.products set preorder_days = 1 where slug = 'buket-uang-20-lembar';

insert into public.product_occasions (product_id, occasion_id)
select p.id, o.id from public.products p, public.occasions o
where (p.slug, o.slug) in (('buket-satin-pink-15-tangkai', 'anniversary'), ('buket-satin-pink-15-tangkai', 'ulang-tahun'),
                           ('buket-boneka-wisuda-coklat', 'wisuda'), ('buket-snack-pocky-beng-beng', 'wisuda'),
                           ('buket-uang-20-lembar', 'ulang-tahun'));

insert into public.product_variants (product_id, name, price, sort_order)
select id, 'Non gliter', 140000, 1 from public.products where slug = 'buket-satin-pink-15-tangkai'
union all
select id, 'Gliter', 170000, 2 from public.products where slug = 'buket-satin-pink-15-tangkai';

-- ---------- FAQ ----------
insert into public.faqs (question, answer, category, show_on_home, sort_order) values
  ('Bisa kirim hari ini (same-day)?', 'Bisa untuk pesanan sebelum pukul 14.00 WIB, khusus produk berstatus Ready dan selama antrean hari itu belum penuh.', 'Pengiriman', true, 1),
  ('Berapa ongkir dan area pengirimannya?', 'Kami mengantar dalam radius 10 km dari workshop di Pleret, Bantul. Ongkir dihitung admin sesuai jarak dan dikonfirmasi lewat WhatsApp.', 'Pengiriman', true, 2),
  ('Metode pembayaran apa saja?', 'Transfer bank, e-wallet, dan QRIS. Detail pembayaran dikirim admin setelah pesanan dikonfirmasi.', 'Pembayaran', true, 3),
  ('Kartu ucapan gratis?', 'Ya, setiap buket mendapat kartu ucapan gratis. Tulis ucapanmu di kolom kartu ucapan saat memesan.', 'Pesanan', true, 4),
  ('Bisa ambil sendiri di workshop?', 'Bisa. Pilih "Ambil sendiri" saat memesan, lalu chat admin untuk jam pengambilan.', 'Pengiriman', true, 5),
  ('Berapa lama pesanan pre-order?', 'Produk berstatus Pre-Order biasanya siap 1–2 hari. Estimasinya tertulis di halaman produk.', 'Pesanan', false, 6);
