import { type CSSProperties } from 'react'
import { cn } from '@/lib/format'

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-md', className)} style={style} />
}

/** kerangka kartu produk, ukurannya sama dengan ProductCard supaya tidak "loncat" */
export function ProductCardSkeleton({ variant = 'grid' }: { variant?: 'rail' | 'grid' | 'mini' }) {
  return (
    <div className="flex flex-col gap-sm">
      <Skeleton
        className={cn(
          'w-full',
          variant === 'mini'
            ? 'aspect-[327/287] rounded-[20px]'
            : 'aspect-square rounded-[20px] lg:rounded-[28px]',
        )}
      />
      <Skeleton className="mt-xs h-3 w-16" />
      <Skeleton className="h-4 w-4/5" />
      <div className="flex items-center justify-between gap-sm">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="size-8 rounded-full lg:size-10" />
      </div>
      {variant === 'grid' && <Skeleton className="hidden h-10 w-full rounded-full lg:block" />}
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Memuat produk"
      className="grid grid-cols-2 gap-x-md gap-y-lg md:grid-cols-3 md:gap-x-lg lg:grid-cols-4 lg:gap-x-xl lg:gap-y-[44px]"
    >
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function LinesSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Memuat" className={cn('flex flex-col gap-sm', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  )
}
