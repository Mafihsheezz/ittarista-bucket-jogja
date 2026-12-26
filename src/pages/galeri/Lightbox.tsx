import { useEffect, useRef } from 'react'
import type { GalleryItem } from '@/lib/types'
import { Icon, Overlay } from '@/components/ui'

/** Jarak geser jari (px) yang dihitung sebagai pindah foto. */
const SWIPE_PX = 50

/**
 * Foto galeri ukuran besar. Tutup lewat tombol ×, klik area gelap, atau Escape.
 * Pindah foto lewat panah, tombol ← → di keyboard, atau geser kiri/kanan di HP.
 */
export function Lightbox({
  items,
  index,
  caption,
  onIndex,
  onClose,
}: {
  items: GalleryItem[]
  index: number
  caption: (item: GalleryItem) => string
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const item = items[index]
  const touchX = useRef<number | null>(null)
  const prev = () => onIndex((index - 1 + items.length) % items.length)
  const next = () => onIndex((index + 1) % items.length)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items.length, onIndex])

  const roundBtn =
    'absolute z-10 flex size-12 items-center justify-center rounded-full bg-text/60 text-surface ring-1 ring-surface/40 backdrop-blur-sm hover:bg-text/80'

  return (
    <Overlay onClose={onClose}>
      <div
        className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-text/95 p-md"
        role="dialog"
        aria-modal="true"
        aria-label="Foto galeri"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (dx > SWIPE_PX) prev()
          if (dx < -SWIPE_PX) next()
        }}
      >
        <span className="absolute top-md left-md z-10 font-body text-body-sm text-surface/80">
          {index + 1} / {items.length}
        </span>
        <button
          type="button"
          aria-label="Tutup"
          onClick={onClose}
          className={`${roundBtn} top-md right-md`}
          autoFocus
        >
          <Icon name="close" />
        </button>
        {items.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Sebelumnya"
              onClick={prev}
              className={`${roundBtn} left-3`}
            >
              <Icon name="chevron_left" />
            </button>
            <button
              type="button"
              aria-label="Berikutnya"
              onClick={next}
              className={`${roundBtn} right-3`}
            >
              <Icon name="chevron_right" />
            </button>
          </>
        )}
        <figure key={index} className="max-h-full max-w-192 animate-scale-in">
          <img
            src={item.image_url}
            alt={item.caption ?? ''}
            className="max-h-[80vh] rounded-[20px] object-contain"
          />
          <figcaption className="mt-sm text-center font-body text-body-sm text-surface/90">
            {caption(item)}
          </figcaption>
        </figure>
      </div>
    </Overlay>
  )
}
