import { useRef, useState } from 'react'
import { cn } from '@/lib/format'
import type { Product } from '@/lib/types'
import { Icon, LabelBadge } from '@/components/ui'
import { InfoList } from './InfoList'

/**
 * Foto produk.
 * HP: foto digeser ke samping dengan titik penanda.
 * Desktop: foto besar + deretan thumbnail, lalu daftar info produk di bawahnya.
 */
export function ProductGallery({ product: p }: { product: Product }) {
  const [imgIdx, setImgIdx] = useState(0)
  const strip = useRef<HTMLDivElement>(null)
  const images = p.images ?? []
  const soldOut = p.status === 'soldout'

  const onScroll = () => {
    const el = strip.current
    if (el) setImgIdx(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="flex min-w-0 flex-col">
      {/* mobile: geser */}
      <div className="relative lg:hidden">
        <div
          ref={strip}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[24px]"
        >
          {(images.length ? images : [null]).map((im, i) => (
            <div
              key={im?.id ?? i}
              className="aspect-square w-full shrink-0 snap-center bg-secondary-soft"
            >
              {im && (
                <img
                  src={im.url}
                  alt={im.alt ?? p.name}
                  className={cn('size-full object-cover', soldOut && 'opacity-70 grayscale-[35%]')}
                />
              )}
            </div>
          ))}
        </div>
        {soldOut && <LabelBadge p={p} className="absolute top-md left-md" />}
        {!soldOut && images[imgIdx] && (
          <a
            href={images[imgIdx].url}
            target="_blank"
            rel="noreferrer"
            aria-label="Perbesar foto"
            className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-surface/95 text-primary"
          >
            <Icon name="zoom_in" className="text-[18px]" />
          </a>
        )}
        {images.length > 1 && (
          <div className="mt-sm flex justify-center gap-1">
            {images.map((_, i) => (
              <span
                key={i}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === imgIdx ? 'w-4 bg-secondary' : 'w-1.5 bg-border',
                )}
              />
            ))}
          </div>
        )}
      </div>
      {/* desktop */}
      <div className="hidden lg:block">
        <div className="relative aspect-[720/627] overflow-hidden rounded-[24px] bg-secondary-soft">
          {images[imgIdx] && (
            <img
              key={imgIdx}
              src={images[imgIdx].url}
              alt={images[imgIdx].alt ?? p.name}
              className={cn(
                'size-full animate-fade-in object-cover',
                soldOut && 'opacity-70 grayscale-[35%]',
              )}
            />
          )}
          {soldOut && <LabelBadge p={p} className="absolute top-md left-md" />}
        </div>
        {images.length > 1 && (
          <div className="mt-md flex gap-md">
            {images.slice(0, 5).map((im, i) => (
              <button
                key={im.id}
                type="button"
                onClick={() => setImgIdx(i)}
                aria-label={`Foto ${i + 1}`}
                aria-pressed={i === imgIdx}
                className={cn(
                  'group/th size-[145px] overflow-hidden rounded-[16px] border-2 transition-colors',
                  i === imgIdx
                    ? 'border-secondary-deep'
                    : 'border-transparent hover:border-secondary/40',
                )}
              >
                <img
                  src={im.url}
                  alt=""
                  className="size-full object-cover transition-transform duration-500 group-hover/th:scale-110"
                />
              </button>
            ))}
          </div>
        )}
        <div className="mt-xl border-t border-border">
          <InfoList p={p} />
        </div>
      </div>
    </div>
  )
}
