import type { CSSProperties } from 'react'
import { GaleriHero } from './galeri/GaleriHero'
import { useEffect, useMemo, useState } from 'react'
import { useGallery, useOccasions, useSettings } from '@/lib/api'
import { EmptyState, Icon, Seo, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'

export default function Galeri() {
  const { data, isLoading } = useGallery()
  const { data: occs } = useOccasions()
  const { data: s } = useSettings()
  const [occ, setOcc] = useState<number | 'lain' | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const all = useMemo(() => data ?? [], [data])
  const known = new Set(occs?.map((o) => o.id))
  const usedOccs = useMemo(
    () => (occs ?? []).filter((o) => all.some((g) => g.occasion_id === o.id)),
    [occs, all],
  )
  const hasOther = all.some((g) => !g.occasion_id || !known.has(g.occasion_id))
  const items = all.filter(
    (g) =>
      occ === null ||
      (occ === 'lain' ? !g.occasion_id || !known.has(g.occasion_id) : g.occasion_id === occ),
  )
  const occName = (id: number | null) => occs?.find((o) => o.id === id)?.name ?? 'Lainnya'

  useEffect(() => {
    if (open === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % items.length))
      if (e.key === 'ArrowLeft')
        setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, items.length])

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full px-md py-1.5 font-body text-body-sm',
      active
        ? 'border-2 border-secondary-deep bg-surface font-bold text-secondary-deep'
        : 'border border-border bg-surface font-semibold text-text',
    )

  return (
    <>
      <Seo
        title="Galeri Momen"
        description="Buket-buket yang sudah sampai ke tangan pelanggan Ittarista Bucket Jogja untuk wisuda, sidang skripsi, ulang tahun, dan anniversary."
      />

      {/* hero desktop */}
      <GaleriHero />

      <div className="mx-auto w-full max-w-[1200px] px-md pt-md pb-2xl lg:px-lg lg:pt-[40px] lg:pb-[64px]">
        <div className="no-scrollbar -mx-md mb-md flex gap-sm overflow-x-auto px-md lg:mx-0 lg:mb-lg lg:flex-wrap lg:px-0">
          <button
            type="button"
            className={chip(occ === null)}
            onClick={() => setOcc(null)}
            aria-pressed={occ === null}
          >
            Semua
          </button>
          {usedOccs.map((o) => (
            <button
              key={o.id}
              type="button"
              className={chip(occ === o.id)}
              onClick={() => setOcc(o.id)}
              aria-pressed={occ === o.id}
            >
              {o.name}
            </button>
          ))}
          {hasOther && (
            <button
              type="button"
              className={chip(occ === 'lain')}
              onClick={() => setOcc('lain')}
              aria-pressed={occ === 'lain'}
            >
              Lainnya
            </button>
          )}
        </div>

        {isLoading ? (
          <div
            role="status"
            aria-label="Memuat galeri"
            className="grid grid-cols-2 gap-sm md:grid-cols-3 lg:grid-cols-4 lg:gap-lg"
          >
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-[18px] lg:rounded-[24px]" />
            ))}
          </div>
        ) : !items.length ? (
          <EmptyState icon="photo_library" title="Belum ada foto untuk momen ini" />
        ) : (
          <>
            {/* satu grid rapi untuk semua ukuran: 2 kolom HP, 3 tablet, 4 desktop */}
            <div className="grid grid-cols-2 gap-sm md:grid-cols-3 md:gap-md lg:grid-cols-4 lg:gap-lg">
              {items.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setOpen(i)}
                  data-reveal="zoom"
                  style={{ '--i': i % 4 } as CSSProperties}
                  className="group relative aspect-[4/5] overflow-hidden rounded-[18px] lg:rounded-[24px]"
                >
                  <img
                    src={g.image_url}
                    alt={g.caption ?? 'Buket kiriman pelanggan'}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute bottom-sm left-sm rounded-full bg-surface/95 px-sm py-0.5 font-label text-label text-text shadow-sm lg:bottom-md lg:left-md">
                    {occName(g.occasion_id)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-lg text-center lg:mt-[52px]">
          <a
            href={ig}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-xs rounded-full border-2 border-secondary-deep px-lg py-2.5 font-body text-body-sm font-bold text-secondary-deep hover:bg-secondary-soft lg:w-auto lg:px-[34px] lg:py-3"
          >
            <Icon name="photo_camera" className="text-[18px]" />
            Lihat lebih banyak di Instagram
            <span className="hidden lg:inline"> (@ittaaristabucketjogja)</span>
          </a>
        </div>
      </div>

      {open !== null && items[open] && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-text/90 p-md"
          role="dialog"
          aria-modal="true"
          aria-label="Foto galeri"
        >
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setOpen(null)}
            className="absolute top-md right-md flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"
          >
            <Icon name="close" />
          </button>
          <button
            type="button"
            aria-label="Sebelumnya"
            onClick={() => setOpen((open - 1 + items.length) % items.length)}
            className="absolute left-3 flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"
          >
            <Icon name="chevron_left" />
          </button>
          <figure key={open} className="max-h-full max-w-[768px] animate-scale-in">
            <img
              src={items[open].image_url}
              alt={items[open].caption ?? ''}
              className="max-h-[80vh] rounded-[20px] object-contain"
            />
            <figcaption className="mt-sm text-center font-body text-body-sm text-surface/90">
              {items[open].caption ?? occName(items[open].occasion_id)}
            </figcaption>
          </figure>
          <button
            type="button"
            aria-label="Berikutnya"
            onClick={() => setOpen((open + 1) % items.length)}
            className="absolute right-3 flex size-11 items-center justify-center rounded-full bg-surface/10 text-surface"
          >
            <Icon name="chevron_right" />
          </button>
        </div>
      )}
    </>
  )
}
