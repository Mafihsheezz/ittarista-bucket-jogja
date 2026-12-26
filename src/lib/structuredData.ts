/**
 * Data terstruktur (JSON-LD, schema.org) supaya Google paham isi halaman:
 * profil toko untuk pencarian lokal, dan harga + stok untuk produk.
 */
import { STUDIO_COORDS } from '@/components/ui/MapEmbed'
import type { Product, StoreSettings } from './types'
import { OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl } from './site'

type JsonLd = Record<string, unknown>

const STUDIO_GEO = {
  '@type': 'GeoCoordinates',
  latitude: STUDIO_COORDS.lat,
  longitude: STUDIO_COORDS.lng,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** "Senin–Minggu, 08.00–20.00 WIB" → jam buka setiap hari; format lain diabaikan. */
function openingHours(text: string | undefined) {
  const m = text?.match(/(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/)
  if (!m || !/senin\s*[–-]\s*minggu|setiap hari/i.test(text ?? '')) return undefined
  const pad = (h: string) => h.padStart(2, '0')
  return {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: DAYS,
    opens: `${pad(m[1])}:${m[2]}`,
    closes: `${pad(m[3])}:${m[4]}`,
  }
}

/** Profil toko (Florist) untuk Beranda dan Kontak. */
export function storeJsonLd(s: StoreSettings | undefined): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    '@id': `${SITE_URL}/#toko`,
    name: SITE_NAME,
    url: SITE_URL,
    image: absoluteUrl(OG_IMAGE),
    logo: absoluteUrl('/logo.png'),
    telephone: s?.wa_number ? `+${s.wa_number}` : undefined,
    priceRange: 'Rp',
    address: {
      '@type': 'PostalAddress',
      streetAddress: s?.address ?? 'Kanggotan RT.01/RW.05, Pleret',
      addressLocality: 'Bantul',
      addressRegion: 'DI Yogyakarta',
      addressCountry: 'ID',
    },
    geo: STUDIO_GEO,
    hasMap: s?.maps_url ?? undefined,
    openingHoursSpecification: openingHours(s?.open_hours),
    // area antar: lingkaran dari workshop, radius dalam meter
    areaServed: {
      '@type': 'GeoCircle',
      geoMidpoint: STUDIO_GEO,
      geoRadius: (s?.service_radius_km ?? 10) * 1000,
    },
    sameAs: s?.instagram_url ? [s.instagram_url] : undefined,
  }
}

const AVAILABILITY: Record<Product['status'], string> = {
  ready: 'https://schema.org/InStock',
  preorder: 'https://schema.org/PreOrder',
  soldout: 'https://schema.org/OutOfStock',
  hidden: 'https://schema.org/Discontinued',
}

/** Produk dengan harga dan status stok, untuk halaman detail. */
export function productJsonLd(p: Product): JsonLd {
  const url = `${SITE_URL}/produk/${p.slug}`
  const prices = p.variants?.length ? p.variants.map((v) => v.price) : [p.base_price]
  const low = Math.min(...prices)
  const high = Math.max(...prices)
  const common = { priceCurrency: 'IDR', availability: AVAILABILITY[p.status], url }
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description?.split('\n')[0] || undefined,
    sku: p.code ?? undefined,
    image: (p.images ?? []).map((i) => absoluteUrl(i.url)),
    category: p.category?.name,
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers:
      low === high
        ? { '@type': 'Offer', price: low, ...common }
        : {
            '@type': 'AggregateOffer',
            lowPrice: low,
            highPrice: high,
            offerCount: prices.length,
            ...common,
          },
  }
}

/** Jejak halaman (Beranda › Katalog › …) untuk tampilan link di hasil pencarian. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  }
}
