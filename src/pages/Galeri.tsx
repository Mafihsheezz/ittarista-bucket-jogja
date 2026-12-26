import type { CSSProperties } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useGallery, useOccasions, useSettings } from '@/lib/api'
import { Breadcrumb, EmptyState, Icon, Seo, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'

const MOBILE_RATIO = ['aspect-[175/192]', 'aspect-[175/160]', 'aspect-[175/144]', 'aspect-[175/176]', 'aspect-[175/208]', 'aspect-[175/160]']

export default function Galeri() {
  const { data, isLoading } = useGallery()
  const { data: occs } = useOccasions()
  const { data: s } = useSettings()
  const [occ, setOcc] = useState<number | 'lain' | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const all = data ?? []
  const known = new Set(occs?.map((o) => o.id))
  const usedOccs = useMemo(() => (occs ?? []).filter((o) => all.some((g) => g.occasion_id === o.id)), [occs, all])
  const hasOther = all.some((g) => !g.occasion_id || !known.has(g.occasion_id))
  const items = all.filter((g) => occ === null || (occ === 'lain' ? !g.occasion_id || !known.has(g.occasion_id) : g.occasion_id === occ))
  const occName = (id: number | null) => occs?.find((o) => o.id === id)?.name ?? 'Lainnya'

  useEffect(() => {
    if (open === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % items.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, items.length])

  const chip = (active: boolean) => cn('shrink-0 rounded-full px-md py-1.5 font-body text-body-sm', active ? 'border-2 border-secondary-deep bg-surface font-bold text-secondary-deep' : 'border border-border bg-surface font-semibold text-text')
  const heroImg = all[0] ? '/demo/hero-galeri.webp' : '/demo/hero-galeri.webp'

  return (
    <>
      <Seo title="Galeri Momen" description="Buket-buket yang sudah sampai ke tangan pelanggan Ittarista Bucket Jogja untuk wisuda, sidang skripsi, ulang tahun, dan anniversary." />

      {/* hero desktop */}
      <section className="hidden border-b border-border lg:block">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 items-center gap-xl px-lg py-[56px]">
          <div className="col-span-6 flex animate-fade-up flex-col">
            <Breadcrumb items={[{ to: '/', label: 'Beranda' }, { label: 'Galeri Momen' }]} className="text-label font-semibold" />
            <h1 className="mt-md font-display text-[48px] font-extrabold leading-tight tracking-tight text-text">Galeri Momen</h1>
            <p className="mt-md max-w-[460px] font-body text-body-lg text-text-muted">Buket-buket yang sudah sampai ke tangan pelanggan untuk wisuda, sidang skripsi, ulang tahun, dan anniversary.</p>
            <p className="mt-md flex items-center gap-md whitespace-nowrap font-body text-body-sm font-semibold text-text">
              <span>Wisuda & Ulang Tahun</span><span className="h-4 w-px bg-border" /><span>Anniversary & Hari Ibu</span><span className="h-4 w-px bg-border" /><span>Pesanan Custom</span>
            </p>
            <div className="mt-lg flex items-center gap-lg">
              <Link to="/rakit-buket" className="inline-flex items-center rounded-full bg-primary px-lg py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90">Rakit Buket Sendiri</Link>
              <Link to="/katalog" className="font-body text-body-sm font-semibold text-primary hover:underline">Lihat Katalog</Link>
            </div>
          </div>
          <div className="col-span-6 animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both]">
            <div className="relative pb-md pr-md">
              <div className="absolute inset-0 left-md top-md rounded-[28px] bg-secondary-soft" aria-hidden="true" />
              <img src={heroImg} alt="Buket di workshop Ittarista" className="relative aspect-[582/360] w-full rounded-[28px] object-cover" />
            </div>
          </div>
        </div>
      </section>
      {/* header mobile */}
      <section className="bg-secondary-soft px-md pb-lg pt-md lg:hidden">
        <Breadcrumb items={[{ to: '/', label: 'Beranda' }, { label: 'Galeri Momen' }]} className="mb-xs text-label font-semibold" />
        <h1 className="font-h1 text-h1-mobile text-text">Galeri Momen</h1>
        <p className="mt-xs font-body text-body-sm text-text-muted">Buket-buket yang sudah sampai ke tangan pelanggan.</p>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-md pb-2xl pt-md lg:px-lg lg:pb-[64px] lg:pt-[40px]">
        <div className="no-scrollbar -mx-md mb-md flex gap-sm overflow-x-auto px-md lg:mx-0 lg:mb-lg lg:flex-wrap lg:px-0">
          <button type="button" className={chip(occ === null)} onClick={() => setOcc(null)} aria-pressed={occ === null}>Semua</button>
          {usedOccs.map((o) => <button key={o.id} type="button" className={chip(occ === o.id)} onClick={() => setOcc(o.id)} aria-pressed={occ === o.id}>{o.name}</button>)}
          {hasOther && <button type="button" className={chip(occ === 'lain')} onClick={() => setOcc('lain')} aria-pressed={occ === 'lain'}>Lainnya</button>}
        </div>

        {isLoading ? (
          <div role="status" aria-label="Memuat galeri" className="grid grid-cols-2 gap-sm lg:grid-cols-4 lg:gap-lg">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[270/338] rounded-[20px] lg:rounded-[24px]" />)}
          </div>
        ) : !items.length ? <EmptyState icon="photo_library" title="Belum ada foto untuk momen ini" /> : (
          <>
            {/* mobile: dua kolom bertingkat */}
            <div className="columns-2 gap-sm lg:hidden">
              {items.map((g, i) => (
                <button key={g.id} type="button" onClick={() => setOpen(i)} className={cn('relative mb-sm block w-full overflow-hidden rounded-[20px]', MOBILE_RATIO[i % MOBILE_RATIO.length])}>
                  <img src={g.image_url} alt={g.caption ?? 'Buket kiriman pelanggan'} loading="lazy" className="size-full object-cover" />
                  <span className="absolute bottom-sm left-sm rounded-full bg-secondary-deep px-sm py-0.5 font-label text-label text-surface">{occName(g.occasion_id)}</span>
                </button>
              ))}
            </div>
            {/* desktop: grid potret */}
            <div className="hidden grid-cols-4 gap-lg lg:grid">
              {items.map((g, i) => (
                <button key={g.id} type="button" onClick={() => setOpen(i)} data-reveal="zoom" style={{ '--i': i % 4 } as CSSProperties} className="group relative aspect-[270/338] overflow-hidden rounded-[24px]">
                  <img src={g.image_url} alt={g.caption ?? 'Buket kiriman pelanggan'} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                  <span className="absolute bottom-md left-md rounded-full bg-secondary-deep px-sm py-0.5 font-label text-label text-surface">{occName(g.occasion_id)}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-lg text-center lg:mt-[52px]">
          <a href={ig} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-xs rounded-full border-2 border-secondary-deep px-lg py-2.5 font-body text-body-sm font-bold text-secondary-deep hover:bg-secondary-soft lg:w-auto lg:px-[34px] lg:py-3">
            <Icon name="photo_camera" className="text-[18px]" />Lihat lebih banyak di Instagram<span className="hidden lg:inline"> (@ittaaristabucketjogja)</span>
          </a>
        </div>
      </div>

      {open !== null && items[open] && (
        <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-text/90 p-md" role="dialog" aria-modal="true" aria-label="Foto galeri">
          <button type="button" aria-label="Tutup" onClick={() => setOpen(null)} className="absolute right-md top-md flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"><Icon name="close" /></button>
          <button type="button" aria-label="Sebelumnya" onClick={() => setOpen((open - 1 + items.length) % items.length)} className="absolute left-3 flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"><Icon name="chevron_left" /></button>
          <figure key={open} className="max-h-full max-w-[768px] animate-scale-in">
            <img src={items[open].image_url} alt={items[open].caption ?? ''} className="max-h-[80vh] rounded-[20px] object-contain" />
            <figcaption className="mt-sm text-center font-body text-body-sm text-surface/90">{items[open].caption ?? occName(items[open].occasion_id)}</figcaption>
          </figure>
          <button type="button" aria-label="Berikutnya" onClick={() => setOpen((open + 1) % items.length)} className="absolute right-3 flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"><Icon name="chevron_right" /></button>
        </div>
      )}
    </>
  )
}
