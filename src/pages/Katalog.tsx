import type { CSSProperties } from 'react'
import { Fragment, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useBanners, useCategories, useOccasions, useProducts, type ProductSort } from '@/lib/api'
import {
  Chip,
  EmptyState,
  ErrorNote,
  Icon,
  Overlay,
  ProductCard,
  ProductGridSkeleton,
  Seo,
} from '@/components/ui'
import { cn } from '@/lib/format'
import { CustomBand } from './katalog/CustomBand'
import { KatalogHero } from './katalog/KatalogHero'
import { RakitCard } from './katalog/RakitCard'

const PAGE = 16

export default function Katalog() {
  const { kategori } = useParams()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const sort = (sp.get('urut') as ProductSort) || 'populer'
  const occasion = Number(sp.get('momen')) || undefined
  const readyOnly = sp.get('ready') === '1'
  const [panel, setPanel] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const [term, setTerm] = useState(q)
  const nav = useNavigate()
  const { data: cats } = useCategories()
  const { data: occs } = useOccasions()
  const { data: banners } = useBanners('katalog_hero')
  const { data, isLoading, error } = useProducts({
    category: kategori,
    q,
    sort,
    occasion,
    readyOnly,
  })
  useEffect(() => {
    setShown(PAGE)
  }, [kategori, q, sort, occasion, readyOnly])
  useEffect(() => {
    setTerm(q)
  }, [q])
  const cat = cats?.find((c) => c.slug === kategori)
  const setParam = (k: string, v: string | null) => {
    const n = new URLSearchParams(sp)
    if (v) n.set(k, v)
    else n.delete(k)
    setSp(n, { replace: true })
  }
  const title = q ? `Hasil untuk "${q}"` : cat ? `Buket ${cat.name}` : 'Katalog Buket'
  const sub = cat?.seo_description ?? 'Pilih buket favoritmu, pesan langsung via WhatsApp.'
  const hero = banners?.[0]?.image_desktop || '/foto/artificial-lily-pink.webp'
  const crumbs = [
    { to: '/', label: 'Beranda' },
    cat || q ? { to: '/katalog', label: 'Katalog' } : { label: 'Katalog' },
    ...(cat ? [{ label: cat.name }] : q ? [{ label: 'Pencarian' }] : []),
  ]
  const plain = !kategori && !q && !occasion && !readyOnly
  const list = data ?? []
  const visible = list.slice(0, shown)
  const filters = [
    q && { label: `"${q}"`, clear: () => nav(kategori ? `/katalog/${kategori}` : '/katalog') },
    occasion && {
      label: occs?.find((o) => o.id === occasion)?.name ?? 'Momen',
      clear: () => setParam('momen', null),
    },
    readyOnly && { label: 'Ready', clear: () => setParam('ready', null) },
  ].filter(Boolean) as { label: string; clear: () => void }[]
  const goCat = (slug?: string) =>
    nav(`${slug ? `/katalog/${slug}` : '/katalog'}${q ? `?q=${encodeURIComponent(q)}` : ''}`)

  return (
    <>
      <Seo title={title} description={sub} />

      <KatalogHero crumbs={crumbs} title={title} subtitle={sub} photo={hero} />

      <div id="daftar" className="mx-auto w-full max-w-332 scroll-mt-24 lg:px-lg">
        <h2 className="sr-only">Daftar buket</h2>
        {/* kategori + filter */}
        <div className="flex flex-col gap-sm pt-md lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:border-b lg:border-border lg:pt-16 lg:pb-5">
          <div className="no-scrollbar flex gap-sm overflow-x-auto px-md lg:flex-wrap lg:px-0">
            <Chip active={!kategori} onClick={() => goCat()}>
              Semua
            </Chip>
            {cats?.map((c) => (
              <Chip key={c.id} active={c.slug === kategori} onClick={() => goCat(c.slug)}>
                {c.name}
              </Chip>
            ))}
          </div>
          <div className="flex gap-sm px-md lg:px-0">
            <form
              role="search"
              className="relative flex-1 lg:hidden"
              onSubmit={(e) => {
                e.preventDefault()
                setParam('q', term.trim() || null)
              }}
            >
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-text-muted"
              />
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Cari buket..."
                aria-label="Cari buket"
                className="w-full rounded-full border border-border bg-surface py-2 pr-md pl-9 font-body text-body-sm focus:border-primary focus:ring-0"
              />
            </form>
            <button
              type="button"
              onClick={() => setPanel(true)}
              className="inline-flex shrink-0 items-center gap-xs rounded-full border border-border bg-surface px-md py-2 font-body text-body-sm font-semibold text-primary hover:border-primary lg:h-10 lg:px-5.5"
            >
              <Icon name="tune" className="text-[18px]" />
              <span className="lg:hidden">Filter</span>
              <span className="hidden lg:inline">Filter & Urutkan</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-xs px-md pt-sm lg:px-0 lg:pt-md">
          {!isLoading && (
            <span
              className={cn(
                'font-body text-label text-text-muted lg:text-body-sm',
                !filters.length && 'lg:hidden',
              )}
            >
              Menampilkan {visible.length} dari {list.length} produk
            </span>
          )}
          {filters.length > 0 && <span className="basis-full lg:hidden" />}
          {filters.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={f.clear}
              className="inline-flex items-center gap-1 rounded-full bg-secondary-deep px-sm py-0.5 font-label text-label text-surface"
            >
              {f.label}
              <Icon name="close" className="text-[14px]" />
            </button>
          ))}
          {filters.length > 1 && (
            <button
              type="button"
              onClick={() => nav('/katalog')}
              className="font-label text-label text-primary"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="px-md pt-md pb-2xl lg:px-0 lg:pt-2xl lg:pb-30">
          {isLoading ? (
            <ProductGridSkeleton />
          ) : error ? (
            <ErrorNote error={error} />
          ) : !list.length ? (
            <EmptyState
              title="Buket tidak ditemukan"
              text="Coba kata kunci atau kategori lain, atau rakit buket sesuai keinginanmu."
              action={
                <>
                  <Link
                    to="/katalog"
                    className="rounded-full border border-primary py-3 text-center font-body text-body-sm font-semibold text-primary"
                  >
                    Lihat semua buket
                  </Link>
                  <Link
                    to="/rakit-buket?jenis=custom"
                    className="rounded-full bg-primary py-3 text-center font-body text-body-sm font-semibold text-surface"
                  >
                    Rakit Custom
                  </Link>
                </>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-md gap-y-lg md:grid-cols-3 md:gap-x-lg lg:grid-cols-4 lg:gap-x-xl lg:gap-y-11">
                {visible.map((p, i) => (
                  <Fragment key={p.id}>
                    {plain && i === 6 && <RakitCard />}
                    <div data-reveal style={{ '--i': i % 4 } as CSSProperties} className="h-full">
                      <ProductCard p={p} i={i} variant="grid" />
                    </div>
                    {(plain ? i === 6 : i === 7) && <CustomBand />}
                  </Fragment>
                ))}
                {visible.length < 8 && <CustomBand />}
              </div>
              {shown < list.length && (
                <div className="mt-2xl text-center">
                  <button
                    type="button"
                    onClick={() => setShown((n) => n + PAGE)}
                    className="font-body text-body-md font-semibold text-primary hover:underline"
                  >
                    Muat lebih banyak
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {panel && (
        <Overlay onClose={() => setPanel(false)}>
          <div
            className="fixed inset-0 z-50"
            role="dialog"
            aria-modal="true"
            aria-label="Filter dan urutkan"
          >
            <button
              type="button"
              aria-label="Tutup"
              className="absolute inset-0 bg-text/40"
              onClick={() => setPanel(false)}
            />
            <div className="absolute right-0 bottom-0 flex w-full flex-col rounded-t-xl bg-surface p-lg lg:top-0 lg:w-100 lg:rounded-none">
              <div className="mb-lg flex items-center justify-between">
                <h2 className="font-h3 text-h3 text-text">Filter & Urutkan</h2>
                <button
                  type="button"
                  aria-label="Tutup"
                  onClick={() => setPanel(false)}
                  className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft"
                >
                  <Icon name="close" className="text-[22px]" />
                </button>
              </div>
              <label
                className="mb-1.5 font-body text-body-sm font-semibold text-text"
                htmlFor="f-sort"
              >
                Urutkan
              </label>
              <select
                id="f-sort"
                className="rounded-full border-border font-body text-body-sm focus:border-primary focus:ring-0"
                value={sort}
                onChange={(e) => setParam('urut', e.target.value)}
              >
                <option value="populer">Paling populer</option>
                <option value="terbaru">Terbaru</option>
                <option value="termurah">Harga termurah</option>
                <option value="termahal">Harga termahal</option>
              </select>
              <span className="mt-lg mb-1.5 font-body text-body-sm font-semibold text-text">
                Momen
              </span>
              <div className="flex flex-wrap gap-sm">
                <Chip active={!occasion} onClick={() => setParam('momen', null)}>
                  Semua
                </Chip>
                {occs?.map((o) => (
                  <Chip
                    key={o.id}
                    active={o.id === occasion}
                    onClick={() => setParam('momen', String(o.id))}
                  >
                    {o.name}
                  </Chip>
                ))}
              </div>
              <label className="mt-lg flex items-center gap-sm font-body text-body-sm font-semibold text-text">
                <input
                  type="checkbox"
                  className="size-5 rounded border-border text-primary focus:ring-0"
                  checked={readyOnly}
                  onChange={(e) => setParam('ready', e.target.checked ? '1' : null)}
                />
                Ready saja (bisa same-day)
              </label>
              <button
                type="button"
                className={cn(
                  'mt-xl w-full rounded-full bg-primary py-3 font-body text-body-sm font-semibold text-surface',
                )}
                onClick={() => setPanel(false)}
              >
                Lihat {list.length} buket
              </button>
            </div>
          </div>
        </Overlay>
      )}
    </>
  )
}
