-- =====================================================================
-- Ittarista Bucket Jogja — skema database (Supabase / Postgres)
-- Jalankan sekali di Supabase Dashboard → SQL Editor, lalu jalankan seed.sql
-- Publik (anon) hanya bisa MEMBACA data yang tampil; admin bisa semuanya.
-- =====================================================================

-- ---------- admin ----------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'Admin',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- dipakai GitHub Actions agar project gratis tidak di-pause
create or replace function public.ping()
returns timestamptz language sql stable as $$ select now(); $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- katalog ----------
create table public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  cover_url text,
  seo_description text,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.occasions (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  sort_order int not null default 0
);

create table public.products (
  id bigint generated always as identity primary key,
  code text unique,
  name text not null,
  slug text not null unique,
  category_id bigint references public.categories (id) on delete set null,
  description text,
  price_type text not null default 'fixed' check (price_type in ('fixed', 'builder')),
  builder_kind text check (builder_kind in ('satin', 'skripsi')),
  base_price int not null default 0 check (base_price >= 0),
  compare_price int check (compare_price is null or compare_price >= 0),
  status text not null default 'ready' check (status in ('ready', 'preorder', 'soldout', 'hidden')),
  preorder_days int check (preorder_days is null or preorder_days >= 0),
  label text check (label in ('best_seller', 'new', 'promo')),
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

create table public.product_occasions (
  product_id bigint not null references public.products (id) on delete cascade,
  occasion_id bigint not null references public.occasions (id) on delete cascade,
  primary key (product_id, occasion_id)
);

create table public.product_images (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  url text not null,
  path text,              -- path di storage, untuk hapus file
  alt text,
  sort_order int not null default 0   -- foto pertama = foto utama
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.product_variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  name text not null,
  price int not null check (price >= 0),
  image_id bigint references public.product_images (id) on delete set null,
  sort_order int not null default 0
);

create table public.builder_options (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  label text not null,
  stems int not null check (stems > 0),
  finish text not null check (finish in ('gliter', 'non_gliter', 'skripsi_klien_gliter', 'skripsi_klien_non_gliter', 'skripsi_full_non_gliter')),
  price int not null check (price >= 0),
  sort_order int not null default 0,
  unique (product_id, stems, finish)
);

create table public.addons (
  id bigint generated always as identity primary key,
  name text not null,
  price int not null default 0 check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  sort_order int not null default 0
);

create table public.addon_links (
  id bigint generated always as identity primary key,
  addon_id bigint not null references public.addons (id) on delete cascade,
  category_id bigint references public.categories (id) on delete cascade,
  product_id bigint references public.products (id) on delete cascade,
  check (category_id is not null or product_id is not null)
);

-- ---------- konten ----------
-- Konten Beranda: hero/banner per tempat tampil, bisa dijadwalkan
create table public.banners (
  id bigint generated always as identity primary key,
  placement text not null default 'beranda_hero' check (placement in ('beranda_hero', 'rakit_hero', 'katalog_hero')),
  title text,
  subtitle text,
  image_desktop text,
  image_mobile text,
  link text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  sort_order int not null default 0
);

create table public.gallery_items (
  id bigint generated always as identity primary key,
  image_url text not null,
  path text,
  occasion_id bigint references public.occasions (id) on delete set null,
  caption text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  category text not null default 'Umum',
  show_on_home boolean not null default false,   -- tampil di section FAQ Beranda (maks 5)
  is_visible boolean not null default true,
  sort_order int not null default 0
);

create table public.store_settings (
  id smallint primary key default 1 check (id = 1),     -- hanya 1 baris
  wa_number text not null default '6285691696572',      -- format 62…, tanpa + dan spasi
  open_hours text not null default 'Senin–Minggu, 08.00–20.00 WIB',
  cutoff_time time not null default '14:00',
  delivery_slots jsonb not null default '["09.00–12.00","12.00–15.00","15.00–18.00","18.00–20.00"]',
  service_radius_km int not null default 10,
  queue_full boolean not null default false,            -- mode antrean penuh: same-day dimatikan
  allow_pickup boolean not null default true,
  instagram_url text default 'https://www.instagram.com/ittaaristabucketjogja/',
  address text default 'Kanggotan RT.01/RW.05, Pleret, Bantul, Yogyakarta',
  maps_url text,
  maps_embed_url text,
  updated_at timestamptz not null default now()
);
create trigger store_settings_touch before update on public.store_settings
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.occasions enable row level security;
alter table public.products enable row level security;
alter table public.product_occasions enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.builder_options enable row level security;
alter table public.addons enable row level security;
alter table public.addon_links enable row level security;
alter table public.banners enable row level security;
alter table public.gallery_items enable row level security;
alter table public.faqs enable row level security;
alter table public.store_settings enable row level security;

-- helper: produk boleh tampil ke publik?
create or replace function public.product_is_public(pid bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.products p
    left join public.categories c on c.id = p.category_id
    where p.id = pid and p.status <> 'hidden' and coalesce(c.is_visible, true)
  );
$$;

-- baca publik
create policy "public read categories" on public.categories for select using (is_visible or public.is_admin());
create policy "public read occasions" on public.occasions for select using (true);
create policy "public read products" on public.products for select using (public.product_is_public(id) or public.is_admin());
create policy "public read product_occasions" on public.product_occasions for select using (public.product_is_public(product_id) or public.is_admin());
create policy "public read product_images" on public.product_images for select using (public.product_is_public(product_id) or public.is_admin());
create policy "public read product_variants" on public.product_variants for select using (public.product_is_public(product_id) or public.is_admin());
create policy "public read builder_options" on public.builder_options for select using (public.product_is_public(product_id) or public.is_admin());
create policy "public read addons" on public.addons for select using (is_active or public.is_admin());
create policy "public read addon_links" on public.addon_links for select using (true);
create policy "public read banners" on public.banners for select using (
  (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_admin()
);
create policy "public read gallery" on public.gallery_items for select using (is_visible or public.is_admin());
create policy "public read faqs" on public.faqs for select using (is_visible or public.is_admin());
create policy "public read settings" on public.store_settings for select using (true);
create policy "admin read self" on public.admins for select using (user_id = auth.uid());

-- tulis: hanya admin
do $$
declare t text;
begin
  foreach t in array array['categories','occasions','products','product_occasions','product_images','product_variants',
                           'builder_options','addons','addon_links','banners','gallery_items','faqs','store_settings']
  loop
    execute format('create policy "admin insert %1$s" on public.%1$I for insert with check (public.is_admin())', t);
    execute format('create policy "admin update %1$s" on public.%1$I for update using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "admin delete %1$s" on public.%1$I for delete using (public.is_admin())', t);
  end loop;
end $$;

-- ---------- Storage: bucket "media" (foto produk, galeri, banner) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "public read media" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Akses Data API. Project Supabase baru bisa dibuat tanpa grant otomatis,
-- jadi hak akses diberikan di sini. Siapa boleh baca/ubah baris tetap diatur RLS di atas.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
