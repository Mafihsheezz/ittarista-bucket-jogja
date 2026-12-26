-- Konten Beranda versi desain HIFI: label tombol hero + label harga (maks. 3) yang tertaut ke produk.
-- Jalankan sekali di SQL Editor Supabase setelah 0001_schema.sql.
alter table public.banners
  add column if not exists cta_primary text,
  add column if not exists cta_secondary text,
  add column if not exists tags jsonb not null default '[]';  -- [{ "label": "Satin 15 tangkai Rp170.000", "product_id": 1 }]
