-- =====================================================================
-- Data awal Ittarista Bucket Jogja (jalankan setelah 0001_schema.sql)
-- Harga diambil dari katalog PDF klien. Produk dan galeri contoh memakai
-- foto di public/foto, isinya sama dengan mode demo (src/lib/demo.ts).
-- Semua bisa diganti/dihapus lewat dashboard admin.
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

-- ---------- foto sampul kategori ----------
update public.categories c
set cover_url = v.url
from (values
  ('satin', '/foto/satin-pink-4.webp'), ('snack', '/demo/snack.webp'), ('kopi', '/demo/kopi.webp'),
  ('boneka', '/foto/boneka-wisuda-pastel.webp'), ('coklat', '/foto/coklat-pink-lily.webp'),
  ('artificial', '/foto/artificial-lily-pink.webp'), ('uang', '/foto/uang-mawar.webp'),
  ('skripsi', '/foto/uang-wisuda-ring.webp')
) as v (slug, url)
where c.slug = v.slug;

-- ---------- produk contoh (ganti/hapus lewat admin) ----------
insert into public.products
  (code, name, slug, category_id, description, base_price, compare_price, status, preorder_days, label, is_featured, sort_order)
select v.code, v.name, v.slug, c.id, v.description, v.base_price, v.compare_price, v.status, v.preorder_days, v.label, v.is_featured, v.sort_order
from (values
  ('SAT-15P', 'Buket Satin Pink 15 Tangkai', 'buket-satin-pink-15-tangkai', 'satin',
   E'15 tangkai mawar satin pink lembut dengan kertas wrapping Korea dan pita serasi.\nIsi buket: 15 tangkai mawar satin handmade + daun & baby breath artificial\nUkuran: tinggi kurang lebih 50 cm, lebar 35 cm\nBahan: pita satin grade premium, kertas wrapping Korea anti-air',
   170000, null::int, 'ready', null::int, 'best_seller', true, 1),
  ('BON-PST', 'Buket Boneka Wisuda Pastel', 'buket-boneka-wisuda-pastel', 'boneka', null, 135000, null, 'ready', null, 'best_seller', true, 2),
  ('CKL-SQP', 'Buket Coklat Silverqueen Pink', 'buket-coklat-silverqueen-pink', 'coklat', null, 85000, 95000, 'ready', null, 'promo', true, 3),
  ('UNG-LAV', 'Buket Uang Lavender', 'buket-uang-lavender', 'uang', 'Harga belum termasuk nominal uang.', 120000, null, 'preorder', 2, 'best_seller', true, 4),
  ('BON-MBR', 'Buket Mawar Biru & Boneka Wisuda', 'buket-mawar-biru-dan-boneka-wisuda', 'boneka', null, 210000, null, 'ready', null, null, true, 5),
  ('ART-PMX', 'Buket Bunga Pastel Mix', 'buket-bunga-pastel-mix', 'artificial', null, 240000, null, 'preorder', 1, null, false, 6),
  ('CKL-HTM', 'Buket Coklat Hitam Sidang Skripsi', 'buket-coklat-hitam-sidang-skripsi', 'coklat', null, 115000, null, 'ready', null, null, false, 7),
  ('ART-LLY', 'Buket Artificial Lily Pink', 'buket-artificial-lily-pink', 'artificial', null, 285000, null, 'ready', null, 'best_seller', false, 8),
  ('ART-PTH', 'Buket Bunga Putih Pastel', 'buket-bunga-putih-pastel', 'artificial', null, 160000, null, 'ready', null, null, false, 9),
  ('CKL-BIR', 'Buket Coklat Biru Pastel', 'buket-coklat-biru-pastel', 'coklat', null, 95000, null, 'ready', null, null, false, 10),
  ('UNG-KPS', 'Buket Uang Kipas Elegan', 'buket-uang-kipas-elegan', 'uang', 'Harga belum termasuk nominal uang.', 350000, null, 'preorder', 2, 'best_seller', false, 11),
  ('BON-NVY', 'Buket Boneka Wisuda Navy', 'buket-boneka-wisuda-navy', 'boneka', null, 150000, null, 'ready', null, null, false, 12),
  ('SAT-DR25', 'Buket Satin Dusty Rose 25 Tangkai', 'buket-satin-dusty-rose-25-tangkai', 'satin', null, 250000, null, 'soldout', null, null, false, 13)
) as v (code, name, slug, category, description, base_price, compare_price, status, preorder_days, label, is_featured, sort_order)
join public.categories c on c.slug = v.category;

-- foto produk: sort_order 0 = foto utama
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, v.url, v.alt, v.sort_order
from (values
  ('rakit-buket-satin', '/foto/rakit-satin.webp', 'Rakit Buket Satin', 0),
  ('rakit-buket-skripsi', '/demo/jenis-skripsi.webp', 'Rakit Buket Skripsi', 0),
  ('buket-satin-pink-15-tangkai', '/foto/satin-pink-15.webp', 'Buket Satin Pink 15 Tangkai', 0),
  ('buket-satin-pink-15-tangkai', '/foto/satin-pink-2.webp', 'Tampak atas', 1),
  ('buket-satin-pink-15-tangkai', '/foto/satin-pink-4.webp', 'Varian gliter', 2),
  ('buket-satin-pink-15-tangkai', '/foto/satin-pink-3.webp', 'Ukuran mini', 3),
  ('buket-boneka-wisuda-pastel', '/foto/boneka-wisuda-pastel.webp', 'Buket Boneka Wisuda Pastel', 0),
  ('buket-coklat-silverqueen-pink', '/foto/coklat-silverqueen-pink.webp', 'Buket Coklat Silverqueen Pink', 0),
  ('buket-uang-lavender', '/foto/uang-lavender.webp', 'Buket Uang Lavender', 0),
  ('buket-mawar-biru-dan-boneka-wisuda', '/foto/boneka-mawar-biru.webp', 'Buket Mawar Biru & Boneka Wisuda', 0),
  ('buket-bunga-pastel-mix', '/foto/bunga-pastel-mix.webp', 'Buket Bunga Pastel Mix', 0),
  ('buket-coklat-hitam-sidang-skripsi', '/foto/coklat-hitam.webp', 'Buket Coklat Hitam Sidang Skripsi', 0),
  ('buket-artificial-lily-pink', '/foto/artificial-lily-pink.webp', 'Buket Artificial Lily Pink', 0),
  ('buket-bunga-putih-pastel', '/foto/bunga-putih-pastel.webp', 'Buket Bunga Putih Pastel', 0),
  ('buket-coklat-biru-pastel', '/foto/coklat-biru-pastel.webp', 'Buket Coklat Biru Pastel', 0),
  ('buket-uang-kipas-elegan', '/foto/uang-kipas.webp', 'Buket Uang Kipas Elegan', 0),
  ('buket-boneka-wisuda-navy', '/foto/boneka-wisuda-navy.webp', 'Buket Boneka Wisuda Navy', 0),
  ('buket-satin-dusty-rose-25-tangkai', '/foto/satin-dusty-rose.webp', 'Buket Satin Dusty Rose 25 Tangkai', 0)
) as v (slug, url, alt, sort_order)
join public.products p on p.slug = v.slug;

insert into public.product_occasions (product_id, occasion_id)
select p.id, o.id
from (values
  ('buket-satin-pink-15-tangkai', 'ulang-tahun'), ('buket-satin-pink-15-tangkai', 'anniversary'),
  ('buket-boneka-wisuda-pastel', 'wisuda'), ('buket-coklat-silverqueen-pink', 'ulang-tahun'),
  ('buket-uang-lavender', 'ulang-tahun'), ('buket-mawar-biru-dan-boneka-wisuda', 'wisuda'),
  ('buket-coklat-hitam-sidang-skripsi', 'sidang-skripsi'), ('buket-coklat-biru-pastel', 'wisuda'),
  ('buket-boneka-wisuda-navy', 'wisuda')
) as v (product, occasion)
join public.products p on p.slug = v.product
join public.occasions o on o.slug = v.occasion;

insert into public.product_variants (product_id, name, price, sort_order)
select p.id, v.name, v.price, v.sort_order
from (values ('Non Gliter', 140000, 1), ('Gliter', 170000, 2)) as v (name, price, sort_order)
cross join public.products p
where p.slug = 'buket-satin-pink-15-tangkai';

-- ---------- galeri ----------
insert into public.gallery_items (image_url, occasion_id, sort_order)
select v.url, o.id, v.sort_order
from (values
  ('/foto/galeri-a.webp', 'wisuda', 0), ('/foto/galeri-b.webp', 'ulang-tahun', 1),
  ('/foto/galeri-c.webp', 'anniversary', 2), ('/foto/galeri-d.webp', 'wisuda', 3),
  ('/foto/galeri-e.webp', 'hari-ibu', 4), ('/foto/galeri-f.webp', null, 5),
  ('/foto/galeri-g.webp', 'anniversary', 6), ('/foto/galeri-h.webp', 'ulang-tahun', 7)
) as v (url, occasion, sort_order)
left join public.occasions o on o.slug = v.occasion;

-- ---------- FAQ ----------
insert into public.faqs (question, answer, category, show_on_home, sort_order) values
  ('Bisa kirim hari ini (same-day)?', 'Bisa untuk pesanan sebelum pukul 14.00 WIB, khusus produk berstatus Ready dan selama antrean hari itu belum penuh.', 'Pengiriman', true, 1),
  ('Berapa ongkir dan area pengirimannya?', 'Kami mengantar dalam radius 10 km dari workshop di Pleret, Bantul. Ongkir dihitung admin sesuai jarak dan dikonfirmasi lewat WhatsApp.', 'Pengiriman', true, 2),
  ('Metode pembayaran apa saja?', 'Transfer bank, e-wallet, dan QRIS. Detail pembayaran dikirim admin setelah pesanan dikonfirmasi.', 'Pembayaran', true, 3),
  ('Kartu ucapan gratis?', 'Ya, setiap buket mendapat kartu ucapan gratis. Tulis ucapanmu di kolom kartu ucapan saat memesan.', 'Pesanan', true, 4),
  ('Bisa ambil sendiri di workshop?', 'Bisa. Pilih "Ambil sendiri" saat memesan, lalu chat admin untuk jam pengambilan.', 'Pengiriman', true, 5),
  ('Berapa lama pesanan pre-order?', 'Produk berstatus Pre-Order biasanya siap 1–2 hari. Estimasinya tertulis di halaman produk.', 'Pesanan', false, 6);
