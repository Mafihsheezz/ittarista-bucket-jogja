import { cn } from '@/lib/format'

/** Dua foto buket potret berdampingan; foto kanan sedikit turun supaya tidak kaku. */
export function PhotoPair({
  left,
  right,
  alt,
  className,
  eager,
}: {
  left: string
  right: string
  alt: string
  className?: string
  eager?: boolean
}) {
  const img =
    'h-full w-full rounded-[24px] object-cover shadow-[0_14px_32px_rgba(45,49,66,0.14)] transition-transform duration-500 ease-out'
  return (
    <div className={cn('group relative grid grid-cols-2 grid-rows-1 gap-md', className)}>
      <img
        src={left}
        alt={alt}
        fetchPriority={eager ? 'high' : undefined}
        loading={eager ? undefined : 'lazy'}
        className={cn(
          img,
          'animate-[fade-up_0.8s_var(--ease-soft)_0.25s_both] group-hover:-translate-y-1',
        )}
      />
      <img
        src={right}
        alt=""
        loading={eager ? undefined : 'lazy'}
        className={cn(
          img,
          'translate-y-[8%] animate-[fade-up_0.8s_var(--ease-soft)_0.4s_both] group-hover:translate-y-[6%]',
        )}
      />
    </div>
  )
}
