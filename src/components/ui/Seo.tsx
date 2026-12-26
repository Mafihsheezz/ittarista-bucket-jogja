import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site'

type JsonLd = Record<string, unknown>

/** Ubah isi <meta> yang sudah ada di index.html (atau buat kalau belum ada), supaya tidak dobel. */
function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/** Satu blok JSON-LD per halaman; diganti setiap pindah halaman. */
function setJsonLd(data: JsonLd[] | undefined) {
  document.head.querySelector('script[data-page-jsonld]')?.remove()
  if (!data?.length) return
  const el = document.createElement('script')
  el.type = 'application/ld+json'
  el.dataset.pageJsonld = ''
  el.textContent = JSON.stringify(data.length === 1 ? data[0] : data)
  document.head.appendChild(el)
}

/**
 * Judul, deskripsi, pratinjau link, alamat kanonik, dan data terstruktur halaman.
 * Tag bawaan di index.html diperbarui isinya, bukan ditambah, jadi tidak pernah dobel.
 */
export function Seo({
  title,
  description = SITE_DESCRIPTION,
  image = OG_IMAGE,
  noindex = false,
  jsonLd,
}: {
  title: string
  description?: string
  /** gambar pratinjau link; default gambar toko */
  image?: string
  /** true untuk halaman yang tidak boleh muncul di Google (admin, 404) */
  noindex?: boolean
  jsonLd?: JsonLd | JsonLd[]
}) {
  const { pathname } = useLocation()
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`
  const url = `${SITE_URL}${pathname}`
  const imageUrl = absoluteUrl(image)
  // isi JSON-LD sebagai teks: objek baru dengan isi sama tidak memicu pembaruan ulang
  const jsonLdText = jsonLd ? JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : ''

  useEffect(() => {
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', imageUrl)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)
    setCanonical(url)
  }, [fullTitle, description, noindex, url, imageUrl])

  useEffect(() => {
    setJsonLd(jsonLdText ? (JSON.parse(jsonLdText) as JsonLd[]) : undefined)
    return () => setJsonLd(undefined)
  }, [jsonLdText])

  return null
}
