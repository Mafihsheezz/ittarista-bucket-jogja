import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { useCategories } from '@/lib/api'
import { Icon, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

const TINTS = [
  '#FDE5F2',
  '#E3EAF5',
  '#F5EFEA',
  '#F4EDF8',
  '#FBF0EA',
  '#EAF2FA',
  '#ECF5F1',
  '#FCEAF3',
]

export function Categories() {
  const { data, isLoading } = useCategories()
  const cats = (data ?? []).slice(0, 8)
  if (isLoading)
    return (
      <section aria-label="Memuat kategori" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-sm md:auto-rows-[150px] md:grid-cols-4 md:gap-md lg:auto-rows-[192px]">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton
              key={i}
              className={cn(
                'rounded-[20px] lg:rounded-[28px]',
                i === 0
                  ? 'col-span-2 h-[180px] lg:row-span-2 lg:h-full'
                  : i === 7
                    ? 'col-span-2 h-[128px] lg:h-full'
                    : 'h-[128px] lg:h-full',
              )}
            />
          ))}
        </div>
      </section>
    )
  if (!cats.length) return null
  const last = cats.length - 1
  return (
    <section
      aria-labelledby="kategori-heading"
      data-reveal
      className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}
    >
      <div className="flex items-end justify-between">
        <h2 id="kategori-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
          Kategori Buket
        </h2>
        <Link
          to="/katalog"
          className="font-body text-body-sm font-semibold text-primary hover:underline"
        >
          <span className="lg:hidden">Semua</span>
          <span className="hidden lg:inline">Jelajahi semua</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-sm md:auto-rows-[150px] md:grid-cols-4 md:gap-md lg:auto-rows-[192px]">
        {cats.map((c, i) => {
          const big = i === 0
          const wide = i === last && cats.length % 2 === 0 && i > 0
          return (
            <Link
              key={c.id}
              to={`/katalog/${c.slug}`}
              data-reveal="zoom"
              style={{ '--i': i, backgroundColor: TINTS[i % TINTS.length] } as CSSProperties}
              className={cn(
                'group relative flex items-center justify-center overflow-hidden rounded-[20px] p-md lg:rounded-[28px]',
                big
                  ? 'col-span-2 h-[180px] md:row-span-2 md:h-full lg:p-lg'
                  : 'h-[128px] md:h-full',
                wide && 'col-span-2',
              )}
            >
              {c.cover_url ? (
                <img
                  src={c.cover_url}
                  alt=""
                  loading="lazy"
                  className={cn(
                    'rounded-2xl object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-rotate-1',
                    big
                      ? 'h-[144px] w-[160px] md:h-4/5 md:w-4/5'
                      : wide
                        ? 'h-[96px] w-[144px] md:h-4/5 md:w-2/3'
                        : 'size-24 md:h-3/4 md:w-2/3',
                  )}
                />
              ) : (
                <Icon name="local_florist" className="text-[40px] text-secondary-deep/60" />
              )}
              <span
                className={cn(
                  'absolute rounded-lg bg-surface/95 font-body font-bold text-text',
                  big
                    ? 'bottom-sm left-sm px-sm py-1 text-body-sm lg:bottom-md lg:left-md lg:px-md lg:py-xs lg:text-body-md'
                    : 'bottom-sm left-sm px-sm py-0.5 text-label lg:py-1 lg:text-body-sm',
                )}
              >
                {c.name}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
