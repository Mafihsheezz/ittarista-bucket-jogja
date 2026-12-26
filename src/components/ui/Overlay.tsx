import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Tempat untuk lightbox, panel, dan modal di halaman publik.
 *
 * Isinya ditampilkan langsung di <body>, bukan di dalam <main>. <main> punya animasi
 * fade-in yang membuat lapisan tumpukan sendiri, sehingga overlay di dalamnya tertutup
 * navbar dan tombol WhatsApp walau z-index-nya tinggi.
 *
 * Selama terbuka: halaman di belakang tidak ikut tergulir, dan Escape menutup overlay.
 */
export function Overlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const body = document.body
    const before = body.style.overflow
    body.style.setProperty('overflow', 'hidden')
    return () => body.style.setProperty('overflow', before)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(children, document.body)
}
