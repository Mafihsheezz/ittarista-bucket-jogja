import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useSettings } from '@/lib/api'
import { cn } from '@/lib/format'
import { generalMessage, waLink } from '@/lib/wa'
import { Icon, WhatsAppIcon } from '@/components/ui'

export function FloatingButtons() {
  const { data: s } = useSettings()
  const loc = useLocation()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 400)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // di mobile, halaman rakit & detail punya bilah bawah sendiri
  const hasBar = /^\/(rakit-buket|produk\/)/.test(loc.pathname)
  return (
    <div
      className={cn(
        'fixed right-4 bottom-4 z-40 flex-col items-center gap-3 lg:right-6 lg:bottom-6',
        hasBar ? 'hidden lg:flex' : 'flex',
      )}
    >
      {scrolled && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          className="press flex size-10 animate-scale-in items-center justify-center rounded-full border border-border bg-surface text-primary shadow-[0_4px_16px_rgba(63,95,143,0.16)]"
        >
          <Icon name="arrow_upward" className="text-[20px]" />
        </button>
      )}
      <a
        href={waLink(s?.wa_number, generalMessage)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat admin via WhatsApp"
        className="press relative flex size-[52px] items-center justify-center rounded-full bg-whatsapp text-surface shadow-[0_4px_16px_rgba(63,95,143,0.22)] lg:size-14"
      >
        <span
          className="absolute inset-0 animate-ping-soft rounded-full bg-whatsapp"
          aria-hidden="true"
        />
        <WhatsAppIcon className="relative size-6 lg:size-7" />
      </a>
    </div>
  )
}
