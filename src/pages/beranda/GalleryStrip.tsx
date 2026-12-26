import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { useGallery, useSettings } from '@/lib/api'
import { Icon, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

export function GalleryStrip() {
  const { data, isLoading } = useGallery()
  const { data: s } = useSettings()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const items = (data ?? []).slice(0, 6)
  if (isLoading)
    return (
      <section aria-label="Memuat galeri" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-3 gap-sm md:grid-cols-6 lg:gap-md">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton
              key={i}
              className={cn(
                'aspect-square rounded-[16px] lg:rounded-[28px]',
                i > 2 && 'hidden md:block',
              )}
            />
          ))}
        </div>
      </section>
    )
  if (!items.length) return null
  return (
    <section
      aria-labelledby="galeri-heading"
      data-reveal
      className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}
    >
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="galeri-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
            <span className="lg:hidden">Momen Pelanggan</span>
            <span className="hidden lg:inline">Momen dari pelanggan</span>
          </h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">
            Testimoni buket wisuda, ulang tahun, dan anniversary • @ittaaristabucketjogja
          </p>
        </div>
        <a
          href={ig}
          target="_blank"
          rel="noreferrer"
          className="font-body text-body-sm font-semibold text-primary lg:hidden"
        >
          Instagram
        </a>
        <a
          href={ig}
          target="_blank"
          rel="noreferrer"
          className="hidden shrink-0 items-center justify-center gap-xs rounded-full border border-primary px-lg py-3 font-body text-body-sm font-semibold text-primary transition-colors hover:bg-primary-soft lg:inline-flex"
        >
          <Icon name="photo_camera" className="text-[18px]" />
          <span>Lihat Instagram</span>
        </a>
      </div>
      <div className="grid grid-cols-3 gap-sm md:grid-cols-6 lg:gap-md">
        {items.map((g, i) => (
          <Link
            key={g.id}
            to="/galeri"
            data-reveal="zoom"
            style={{ '--i': i } as CSSProperties}
            className={cn(
              'group block aspect-square overflow-hidden rounded-[16px] lg:rounded-[28px]',
              i > 2 && 'hidden md:block',
            )}
          >
            <img
              src={g.image_url}
              alt={g.caption ?? 'Buket kiriman pelanggan'}
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          </Link>
        ))}
      </div>
    </section>
  )
}
