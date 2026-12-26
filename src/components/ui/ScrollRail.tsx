import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { cn } from '@/lib/format'

type Metrics = {
  /** bagian isi yang terlihat, 0–1 (lebar batang) */
  visible: number
  /** posisi geser, 0 = paling kiri, 1 = paling kanan */
  progress: number
}

/** Baca ukuran dan posisi geser elemen yang bisa digeser ke samping. */
function readMetrics(el: HTMLElement): Metrics {
  const max = el.scrollWidth - el.clientWidth
  return {
    visible: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
    progress: max > 0 ? el.scrollLeft / max : 0,
  }
}

/** Ikuti ukuran dan posisi geser `target`, termasuk saat layar berubah ukuran. */
function useScrollMetrics(target: RefObject<HTMLElement | null>) {
  const [metrics, setMetrics] = useState<Metrics>({ visible: 1, progress: 0 })
  useEffect(() => {
    const el = target.current
    if (!el) return
    const update = () => setMetrics(readMetrics(el))
    update()
    el.addEventListener('scroll', update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      resize.disconnect()
    }
  }, [target])
  return metrics
}

/**
 * Garis geser di bawah deretan kartu yang bisa digeser ke samping, supaya pengunjung
 * tahu masih ada isi di kanan. Batangnya bisa diseret, garisnya bisa diklik untuk
 * melompat. Tersembunyi otomatis kalau semua isi sudah muat.
 *
 * Hanya bantuan untuk mouse/sentuh; pengguna keyboard tetap menggeser elemen aslinya.
 */
export function ScrollRail({
  target,
  className,
}: {
  target: RefObject<HTMLElement | null>
  className?: string
}) {
  const { visible, progress } = useScrollMetrics(target)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; startScroll: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  if (visible >= 0.99) return null

  const thumbWidth = Math.max(visible * 100, 12)
  const thumbLeft = progress * (100 - thumbWidth)

  /** Geser elemen ke posisi yang diklik di garis (tengah batang ke titik klik). */
  const jumpTo = (e: PointerEvent<HTMLDivElement>) => {
    const el = target.current
    const rect = track.current?.getBoundingClientRect()
    if (!el || !rect || e.target !== e.currentTarget) return
    const ratio = (e.clientX - rect.left) / rect.width - visible / 2
    el.scrollTo({ left: ratio * el.scrollWidth, behavior: 'smooth' })
  }

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    const el = target.current
    if (!el) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, startScroll: el.scrollLeft }
    el.style.setProperty('scroll-snap-type', 'none') // snap melawan gerakan seret
    setDragging(true)
  }

  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const el = target.current
    const width = track.current?.clientWidth
    if (!el || !width || !drag.current) return
    const pxPerTrackPx = el.scrollWidth / width
    el.scrollTo({
      left: drag.current.startScroll + (e.clientX - drag.current.startX) * pxPerTrackPx,
    })
  }

  const endDrag = () => {
    const el = target.current
    el?.style.removeProperty('scroll-snap-type')
    drag.current = null
    setDragging(false)
  }

  return (
    <div
      ref={track}
      aria-hidden="true"
      onPointerDown={jumpTo}
      className={cn('group relative h-6 cursor-pointer touch-none', className)}
    >
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-border" />
      {/* area seret setinggi garis (mudah disentuh), batangnya sendiri tetap tipis */}
      <div
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{ width: `${thumbWidth}%`, left: `${thumbLeft}%` }}
        className={cn(
          'absolute inset-y-0 flex items-center',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        <span
          className={cn(
            'h-1 w-full rounded-full bg-primary transition-[height] group-hover:h-1.5',
            dragging && 'h-1.5',
          )}
        />
      </div>
    </div>
  )
}
