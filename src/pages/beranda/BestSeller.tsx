import { useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { useProducts } from '@/lib/api'
import { ProductCard, ProductCardSkeleton, ScrollRail, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

export function BestSeller() {
  const { data, isLoading } = useProducts({ featured: true, limit: 8 })
  const rail = useRef<HTMLDivElement>(null)
  if (isLoading)
    return (
      <section aria-label="Memuat best seller" className="flex flex-col gap-md lg:gap-lg">
        <div className={wrap}>
          <Skeleton className="h-8 w-40" />
        </div>
        <div className="mx-auto flex w-full max-w-[1200px] gap-md overflow-hidden px-md lg:gap-lg lg:px-lg">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[220px] shrink-0 lg:w-[290px]">
              <ProductCardSkeleton variant="rail" />
            </div>
          ))}
        </div>
      </section>
    )
  if (!data?.length) return null
  return (
    <section
      aria-labelledby="bestseller-heading"
      data-reveal
      className="flex flex-col gap-md lg:gap-lg"
    >
      <div className={cn(wrap, 'flex items-end justify-between')}>
        <h2 id="bestseller-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
          Best Seller
        </h2>
        <Link
          to="/katalog"
          className="font-body text-body-sm font-semibold text-primary hover:underline"
        >
          Lihat semua
        </Link>
      </div>
      <div className="mx-auto w-full max-w-[1200px] lg:px-lg">
        <div
          ref={rail}
          className="no-scrollbar flex snap-x gap-md overflow-x-auto px-md pb-sm lg:gap-lg lg:px-0"
        >
          {data.map((p, i) => (
            <div
              key={p.id}
              data-reveal
              style={{ '--i': i } as CSSProperties}
              className="w-[220px] shrink-0 snap-start pt-1 lg:w-[290px]"
            >
              <ProductCard p={p} i={i} />
            </div>
          ))}
        </div>
        <ScrollRail target={rail} className="mx-md mt-xs lg:mx-0" />
      </div>
    </section>
  )
}
