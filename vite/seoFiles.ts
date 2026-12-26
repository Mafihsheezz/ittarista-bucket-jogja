/**
 * Plugin Vite untuk SEO saat build:
 * - mengisi %SITE_URL% di index.html (pratinjau link butuh alamat lengkap)
 * - membuat robots.txt dan sitemap.xml (halaman tetap + kategori + produk dari Supabase)
 *
 * Kalau Supabase belum diisi atau tidak bisa dihubungi, sitemap tetap dibuat
 * berisi halaman tetap saja, jadi build tidak pernah gagal karena ini.
 */
import type { Plugin } from 'vite'
import { SITE_URL, STATIC_PAGES } from '../src/lib/site'

type Entry = { path: string; lastmod?: string }

async function fetchRows<T>(env: Record<string, string>, query: string): Promise<T[]> {
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_KEY
  if (!url || !key) return []
  try {
    const res = await fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key } })
    return res.ok ? ((await res.json()) as T[]) : []
  } catch {
    return []
  }
}

async function sitemapEntries(env: Record<string, string>): Promise<Entry[]> {
  const [categories, products] = await Promise.all([
    fetchRows<{ slug: string }>(env, 'categories?select=slug&is_visible=eq.true'),
    fetchRows<{ slug: string; updated_at: string }>(
      env,
      'products?select=slug,updated_at&price_type=eq.fixed&status=neq.hidden',
    ),
  ])
  return [
    ...STATIC_PAGES.map((path) => ({ path })),
    ...categories.map((c) => ({ path: `/katalog/${c.slug}` })),
    ...products.map((p) => ({ path: `/produk/${p.slug}`, lastmod: p.updated_at.slice(0, 10) })),
  ]
}

const sitemapXml = (entries: Entry[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (e) =>
        `  <url><loc>${SITE_URL}${e.path}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`,
    ),
    '</urlset>',
    '',
  ].join('\n')

const robotsTxt = () =>
  [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n')

export function seoFiles(env: Record<string, string>): Plugin {
  return {
    name: 'ittarista-seo-files',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
    async generateBundle() {
      const entries = await sitemapEntries(env)
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(entries) })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() })
      this.info(`sitemap.xml: ${entries.length} halaman`)
    },
  }
}
