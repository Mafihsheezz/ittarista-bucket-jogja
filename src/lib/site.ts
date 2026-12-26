/**
 * Identitas website untuk SEO. Alamat website hanya ditulis di sini:
 * kalau nanti pakai domain sendiri, cukup ganti SITE_URL (tanpa garis miring di akhir).
 *
 * File ini juga dibaca vite.config.ts saat build (untuk index.html, sitemap, robots),
 * jadi jangan import apa pun yang khusus browser.
 */
export const SITE_URL = 'https://ittarista-bucket-jogja.ittarista.workers.dev'
export const SITE_NAME = 'Ittarista Bucket Jogja'
export const SITE_DESCRIPTION =
  'Buket satin, snack, uang, boneka, dan buket skripsi handmade dari Pleret, Bantul. Pesan lewat WhatsApp, bisa same-day.'
/** gambar pratinjau link (WhatsApp, Facebook, dll.), 1200×630 */
export const OG_IMAGE = '/og.jpg'

/** "/foto/a.webp" → "https://…/foto/a.webp"; alamat lengkap dibiarkan apa adanya */
export const absoluteUrl = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl)
    ? pathOrUrl
    : `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`

/** Halaman publik yang selalu ada, untuk sitemap. */
export const STATIC_PAGES = [
  '/',
  '/katalog',
  '/rakit-buket',
  '/galeri',
  '/cara-pemesanan',
  '/faq',
  '/kontak',
  '/kebijakan',
]
