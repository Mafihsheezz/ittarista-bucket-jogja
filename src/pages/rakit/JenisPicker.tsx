import { useRef } from 'react'
import { ScrollRail } from '@/components/ui'
import { cn } from '@/lib/format'
import { JENIS, type Jenis } from './data'

/** Langkah 1 Rakit Buket: pilih satin, skripsi, atau custom. Di HP digeser ke samping. */
export function JenisPicker({ value, onChange }: { value: Jenis; onChange: (j: Jenis) => void }) {
  const rail = useRef<HTMLDivElement>(null)
  return (
    <>
      <div
        ref={rail}
        className="no-scrollbar -mx-md flex gap-sm overflow-x-auto px-md md:mx-0 md:grid md:grid-cols-3 md:gap-md md:px-0"
      >
        {JENIS.map((j) => (
          <button
            key={j.id}
            type="button"
            onClick={() => onChange(j.id)}
            aria-pressed={value === j.id}
            className={cn(
              'flex w-[44%] shrink-0 flex-col gap-sm rounded-[16px] border bg-surface p-sm text-left transition-colors md:w-auto lg:flex-row lg:items-center lg:gap-sm',
              value === j.id
                ? 'border-2 border-text bg-surface'
                : 'border-border hover:border-text/40',
            )}
          >
            <img
              src={j.img}
              alt=""
              className="aspect-[4/3] w-full rounded-xl object-cover lg:aspect-square lg:size-[48px]"
            />
            <span className="min-w-0">
              <span className="block font-body text-body-sm font-bold text-text lg:text-[15px]">
                {j.name}
              </span>
              <span className="block font-label text-label text-text-muted">{j.sub}</span>
            </span>
          </button>
        ))}
      </div>
      <ScrollRail target={rail} className="mt-xs md:hidden" />
    </>
  )
}
