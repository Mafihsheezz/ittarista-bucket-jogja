import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/format'
import { Icon } from './Icon'

/** Akordeon gaya FAQ: kartu bergaris, yang terbuka diberi garis pink. */
export function Accordion({
  items,
  firstOpen = true,
  className,
}: {
  items: { q: string; a: ReactNode }[]
  firstOpen?: boolean
  className?: string
}) {
  const [open, setOpen] = useState<number | null>(firstOpen ? 0 : null)
  return (
    <div className={cn('flex flex-col gap-sm lg:gap-md', className)}>
      {items.map((it, i) => {
        const on = open === i
        return (
          <div
            key={i}
            className={cn(
              'rounded-lg border bg-surface transition-colors',
              on ? 'border-secondary-deep' : 'border-border',
            )}
          >
            <h3>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-md px-md py-md text-left font-body text-body-sm font-semibold text-text lg:px-lg lg:py-[18px] lg:text-body-md"
              >
                {it.q}
                <Icon
                  name="expand_more"
                  className={cn(
                    'shrink-0 text-[22px] transition-transform duration-300',
                    on ? 'rotate-180 text-secondary-deep' : 'text-text-muted',
                  )}
                />
              </button>
            </h3>
            <div className="expand-wrap" data-open={on} inert={!on}>
              <div>
                <div className="px-md pb-md font-body text-body-sm text-text-muted lg:-mt-1 lg:px-lg lg:pb-lg">
                  {it.a}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Chip filter. tone blue = katalog (aktif biru penuh), pink = galeri/varian (aktif garis pink). */
export function Chip({
  active,
  children,
  onClick,
  tone = 'blue',
  className,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
  tone?: 'blue' | 'pink'
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border font-body text-body-sm font-semibold transition-colors',
        'h-9 px-md lg:h-10 lg:px-[17px]',
        active
          ? tone === 'blue'
            ? 'border-primary bg-primary text-surface'
            : 'border-2 border-secondary-deep bg-surface text-secondary-deep'
          : 'border-border bg-surface text-text hover:border-primary/40',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** Tombol pilihan kecil (slot jam, varian, jumlah tangkai) — aktif bergaris pink. */
export function OptionButton({
  active,
  children,
  onClick,
  className,
  disabled,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        'rounded-full border bg-surface font-body text-body-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        active
          ? 'border-2 border-text bg-surface text-text'
          : 'border-border text-text hover:border-text/40',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** Segmen Diantar / Ambil sendiri */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div
      className={cn('grid rounded-full border border-border bg-surface p-1', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-full py-2 font-body text-body-sm font-semibold',
            value === o.value ? 'bg-text text-surface' : 'text-text',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export const field =
  'w-full rounded-full border border-border bg-surface px-md py-2.5 font-body text-body-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0'

export const fieldArea =
  'w-full rounded-lg border border-border bg-surface px-md py-3 font-body text-body-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0 resize-none'

export const fieldLabel = 'mb-1.5 block font-body text-body-sm font-semibold text-text'
