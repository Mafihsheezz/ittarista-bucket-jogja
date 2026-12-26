/**
 * Data contoh untuk "mode demo" (saat .env Supabase belum diisi).
 * Isinya sama dengan supabase/seed.sql (foto di /public/foto dan /public/demo).
 */
import type {
  Addon,
  AddonLink,
  BuilderOption,
  Category,
  Faq,
  GalleryItem,
  Occasion,
  Product,
  StoreSettings,
} from './types'

export const demoSettings: StoreSettings = {
  id: 1,
  wa_number: '6285691696572',
  open_hours: 'Senin–Minggu, 08.00–20.00 WIB',
  cutoff_time: '14:00',
  delivery_slots: ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00'],
  service_radius_km: 10,
  queue_full: false,
  allow_pickup: true,
  instagram_url: 'https://www.instagram.com/ittaaristabucketjogja/',
  address: 'Kanggotan RT.01/RW.05, Pleret, Bantul, Yogyakarta',
  maps_url: 'https://maps.app.goo.gl/KmVADGawhsFCkqXaA',
  maps_embed_url: null,
}

const cat = (id: number, name: string, slug: string, cover: string | null = null): Category => ({
  id,
  name,
  slug,
  cover_url: cover,
  seo_description: null,
  sort_order: id,
  is_visible: true,
})
export const demoCategories: Category[] = [
  cat(1, 'Satin', 'satin', '/foto/satin-pink-4.webp'),
  cat(2, 'Snack', 'snack', '/demo/snack.webp'),
  cat(3, 'Kopi', 'kopi', '/demo/kopi.webp'),
  cat(4, 'Boneka', 'boneka', '/foto/boneka-wisuda-pastel.webp'),
  cat(5, 'Coklat', 'coklat', '/foto/coklat-pink-lily.webp'),
  cat(6, 'Artificial', 'artificial', '/foto/artificial-lily-pink.webp'),
  cat(7, 'Uang', 'uang', '/foto/uang-mawar.webp'),
  cat(8, 'Skripsi', 'skripsi', '/foto/uang-wisuda-ring.webp'),
]

export const demoOccasions: Occasion[] = [
  'Wisuda',
  'Ulang Tahun',
  'Anniversary',
  'Sidang & Skripsi',
  'Lamaran',
  'Hari Ibu',
  'Valentine',
].map((name, i) => ({
  id: i + 1,
  name,
  slug: name.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-'),
  sort_order: i + 1,
}))

let imgId = 1
const p = (
  id: number,
  catId: number,
  name: string,
  price: number,
  img: string,
  extra: Partial<Product> = {},
): Product => {
  const c = demoCategories.find((x) => x.id === catId)!
  return {
    id,
    code: null,
    name,
    slug: name
      .toLowerCase()
      .replace(/&/g, 'dan')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+$/, ''),
    category_id: catId,
    description: null,
    price_type: 'fixed',
    builder_kind: null,
    base_price: price,
    compare_price: null,
    status: 'ready',
    preorder_days: null,
    label: null,
    is_featured: false,
    sort_order: id,
    category: { id: c.id, name: c.name, slug: c.slug },
    images: [{ id: imgId++, product_id: id, url: img, path: null, alt: name, sort_order: 0 }],
    variants: [],
    occasions: [],
    ...extra,
  }
}

export const demoProducts: Product[] = [
  p(1, 1, 'Buket Satin Pink 15 Tangkai', 170000, '/foto/satin-pink-15.webp', {
    label: 'best_seller',
    is_featured: true,
    description:
      '15 tangkai mawar satin pink lembut dengan kertas wrapping Korea dan pita serasi.\nIsi buket: 15 tangkai mawar satin handmade + daun & baby breath artificial\nUkuran: tinggi kurang lebih 50 cm, lebar 35 cm\nBahan: pita satin grade premium, kertas wrapping Korea anti-air',
    variants: [
      { id: 1, product_id: 1, name: 'Non Gliter', price: 140000, image_id: null, sort_order: 1 },
      { id: 2, product_id: 1, name: 'Gliter', price: 170000, image_id: null, sort_order: 2 },
    ],
    images: [
      {
        id: 901,
        product_id: 1,
        url: '/foto/satin-pink-15.webp',
        path: null,
        alt: 'Buket Satin Pink 15 Tangkai',
        sort_order: 0,
      },
      {
        id: 902,
        product_id: 1,
        url: '/foto/satin-pink-2.webp',
        path: null,
        alt: 'Tampak atas',
        sort_order: 1,
      },
      {
        id: 903,
        product_id: 1,
        url: '/foto/satin-pink-4.webp',
        path: null,
        alt: 'Varian gliter',
        sort_order: 2,
      },
      {
        id: 904,
        product_id: 1,
        url: '/foto/satin-pink-3.webp',
        path: null,
        alt: 'Ukuran mini',
        sort_order: 3,
      },
    ],
    occasions: [{ occasion_id: 2 }, { occasion_id: 3 }],
  }),
  p(2, 4, 'Buket Boneka Wisuda Pastel', 135000, '/foto/boneka-wisuda-pastel.webp', {
    label: 'best_seller',
    is_featured: true,
    occasions: [{ occasion_id: 1 }],
  }),
  p(3, 5, 'Buket Coklat Silverqueen Pink', 85000, '/foto/coklat-silverqueen-pink.webp', {
    label: 'promo',
    is_featured: true,
    compare_price: 95000,
    occasions: [{ occasion_id: 2 }],
  }),
  p(4, 7, 'Buket Uang Lavender', 120000, '/foto/uang-lavender.webp', {
    label: 'best_seller',
    is_featured: true,
    status: 'preorder',
    preorder_days: 2,
    description: 'Harga belum termasuk nominal uang.',
    occasions: [{ occasion_id: 2 }],
  }),
  p(5, 4, 'Buket Mawar Biru & Boneka Wisuda', 210000, '/foto/boneka-mawar-biru.webp', {
    is_featured: true,
    occasions: [{ occasion_id: 1 }],
  }),
  p(6, 6, 'Buket Bunga Pastel Mix', 240000, '/foto/bunga-pastel-mix.webp', {
    status: 'preorder',
    preorder_days: 1,
  }),
  p(7, 5, 'Buket Coklat Hitam Sidang Skripsi', 115000, '/foto/coklat-hitam.webp', {
    occasions: [{ occasion_id: 4 }],
  }),
  p(8, 6, 'Buket Artificial Lily Pink', 285000, '/foto/artificial-lily-pink.webp', {
    label: 'best_seller',
  }),
  p(9, 6, 'Buket Bunga Putih Pastel', 160000, '/foto/bunga-putih-pastel.webp'),
  p(10, 5, 'Buket Coklat Biru Pastel', 95000, '/foto/coklat-biru-pastel.webp', {
    occasions: [{ occasion_id: 1 }],
  }),
  p(11, 7, 'Buket Uang Kipas Elegan', 350000, '/foto/uang-kipas.webp', {
    status: 'preorder',
    preorder_days: 2,
    label: 'best_seller',
  }),
  p(12, 4, 'Buket Boneka Wisuda Navy', 150000, '/foto/boneka-wisuda-navy.webp', {
    occasions: [{ occasion_id: 1 }],
  }),
  p(13, 1, 'Buket Satin Dusty Rose 25 Tangkai', 250000, '/foto/satin-dusty-rose.webp', {
    status: 'soldout',
  }),
]

// produk builder (Rakit Buket)
export const demoBuilderProducts: Product[] = [
  {
    ...p(101, 1, 'Rakit Buket Satin', 35000, '/foto/rakit-satin.webp'),
    slug: 'rakit-buket-satin',
    price_type: 'builder',
    builder_kind: 'satin',
  },
  {
    ...p(102, 8, 'Rakit Buket Skripsi', 45000, '/demo/jenis-skripsi.webp'),
    slug: 'rakit-buket-skripsi',
    price_type: 'builder',
    builder_kind: 'skripsi',
  },
]

let optId = 1
const satin: [number, number, number][] = [
  [3, 35000, 40000],
  [5, 55000, 65000],
  [7, 70000, 85000],
  [10, 95000, 115000],
  [15, 140000, 170000],
  [20, 185000, 225000],
  [25, 225000, 275000],
  [30, 270000, 330000],
  [35, 320000, 390000],
  [40, 370000, 450000],
]
const skripsi: [number, number, number, number][] = [
  [10, 65000, 60000, 45000],
  [15, 82000, 77000, 63000],
  [20, 107000, 102000, 80000],
  [25, 125000, 120000, 98000],
  [30, 150000, 145000, 115000],
  [35, 168000, 163000, 133000],
]
export const demoBuilderOptions: BuilderOption[] = [
  ...satin.flatMap(([s, ng, g], i): BuilderOption[] => [
    {
      id: optId++,
      product_id: 101,
      label: `${s} tangkai, non gliter`,
      stems: s,
      finish: 'non_gliter',
      price: ng,
      sort_order: i,
    },
    {
      id: optId++,
      product_id: 101,
      label: `${s} tangkai, gliter`,
      stems: s,
      finish: 'gliter',
      price: g,
      sort_order: i,
    },
  ]),
  ...skripsi.flatMap(([s, kg, kn, fn], i): BuilderOption[] => [
    {
      id: optId++,
      product_id: 102,
      label: `${s} tangkai`,
      stems: s,
      finish: 'skripsi_klien_gliter',
      price: kg,
      sort_order: i,
    },
    {
      id: optId++,
      product_id: 102,
      label: `${s} tangkai`,
      stems: s,
      finish: 'skripsi_klien_non_gliter',
      price: kn,
      sort_order: i,
    },
    {
      id: optId++,
      product_id: 102,
      label: `${s} tangkai`,
      stems: s,
      finish: 'skripsi_full_non_gliter',
      price: fn,
      sort_order: i,
    },
  ]),
]

export const demoAddons: Addon[] = [
  ['Kupu-kupu', 2000],
  ['Lampu LED', 5000],
  ['Mahkota kecil', 15000],
  ['Tille salju', 15000],
  ['Selendang', 5000],
].map(([name, price], i) => ({
  id: i + 1,
  name: name as string,
  price: price as number,
  image_url: null,
  is_active: true,
  sort_order: i,
}))

export const demoAddonLinks: AddonLink[] = demoAddons.flatMap((a) => [
  { id: a.id * 10 + 1, addon_id: a.id, category_id: 1, product_id: null },
  { id: a.id * 10 + 8, addon_id: a.id, category_id: 8, product_id: null },
])

export const demoFaqs: Faq[] = (
  [
    [
      'Bisa kirim hari ini (same-day)?',
      'Bisa untuk pesanan sebelum pukul 14.00 WIB, khusus produk berstatus Ready dan selama antrean hari itu belum penuh.',
      'Same-day',
      true,
    ],
    [
      'Berapa ongkir dan area pengirimannya?',
      'Kami melayani pengantaran dalam radius 10 km dari studio kami di Kanggotan, Pleret, Bantul. Ongkos kirim dihitung sesuai jarak dan dikonfirmasi oleh admin melalui WhatsApp sebelum pembayaran.',
      'Pengiriman',
      true,
    ],
    [
      'Metode pembayaran apa saja?',
      'Kami menerima transfer bank, e-wallet, dan QRIS. Detail pembayaran dikirim admin setelah pesanan dikonfirmasi.',
      'Pembayaran',
      true,
    ],
    [
      'Kartu ucapan gratis?',
      'Ya, setiap pembelian buket sudah termasuk kartu ucapan gratis. Tulis ucapanmu di kolom kartu ucapan saat memesan.',
      'Produk',
      true,
    ],
    [
      'Bisa ambil sendiri di workshop?',
      'Bisa. Pilih "Ambil sendiri" saat memesan, lalu chat admin untuk jam pengambilan di Kanggotan, Pleret, Bantul.',
      'Pengiriman',
      true,
    ],
    [
      'Bagaimana cara Rakit buket custom?',
      'Buka halaman Rakit Buket, pilih Custom lainnya, isi detailnya, lalu kirim ke WhatsApp beserta foto referensi jika ada.',
      'Custom',
      false,
    ],
    [
      'Apakah harus DP?',
      'Pesanan diproses setelah pembayaran atau DP dikonfirmasi oleh admin.',
      'Pembayaran',
      false,
    ],
    [
      'Berapa lama buket Pre-Order dibuat?',
      'Estimasi pengerjaan 1–3 hari tergantung kerumitan desain. Estimasinya tertulis di halaman produk.',
      'Produk',
      false,
    ],
    [
      'Bagaimana mengirim kertas untuk buket skripsi?',
      'Kirim file PDF/foto lewat WhatsApp untuk kami cetak, atau antar langsung lembar skripsinya ke workshop.',
      'Custom',
      false,
    ],
    [
      'Bagaimana merawat buket satin dan artificial?',
      'Simpan di tempat kering dan hindari sinar matahari langsung agar warna tetap awet.',
      'Produk',
      false,
    ],
    [
      'Bisa pesan banyak untuk acara atau kantor?',
      'Bisa! Hubungi admin minimal H-5 untuk pemesanan jumlah banyak.',
      'Custom',
      false,
    ],
    [
      'Bagaimana jika ingin membatalkan pesanan?',
      'Pembatalan hanya dapat dilakukan sebelum proses perangkaian dimulai.',
      'Pembayaran',
      false,
    ],
  ] as [string, string, string, boolean][]
).map(([question, answer, category, home], i) => ({
  id: i + 1,
  question,
  answer,
  category,
  show_on_home: home,
  is_visible: true,
  sort_order: i,
}))

const GAL_OCC: (number | null)[] = [1, 2, 3, 1, 6, null, 3, 2]
export const demoGallery: GalleryItem[] = GAL_OCC.map((occ, i) => ({
  id: i + 1,
  image_url: `/foto/galeri-${'abcdefgh'[i]}.webp`,
  path: null,
  occasion_id: occ,
  caption: null,
  is_visible: true,
  sort_order: i,
}))
