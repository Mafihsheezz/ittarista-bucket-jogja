import { useState } from 'react'
import { Icon } from '@/components/ui'
import { isDemo } from '@/lib/supabase'

export function DemoNote() {
  const [hide, setHide] = useState(false)
  if (!isDemo || hide) return null
  return (
    <div className="fixed bottom-4 left-4 z-40 flex max-w-[260px] items-start gap-sm rounded-md bg-text/90 px-3 py-2 font-body text-[12px] leading-snug text-surface shadow-lg">
      <span>Mode demo: data contoh. Isi file .env Supabase untuk data asli.</span>
      <button
        type="button"
        onClick={() => setHide(true)}
        aria-label="Tutup catatan demo"
        className="shrink-0"
      >
        <Icon name="close" className="text-[16px]" />
      </button>
    </div>
  )
}
