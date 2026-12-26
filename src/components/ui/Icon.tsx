import { ICONS } from './icons-data'

const SIZE = /(^|\s)text-(\[\d|xs|sm|base|lg|xl|\dxl|body|label|price|h\d|display)/

/** Ikon Material Symbols Outlined (sama dengan desain). Ukuran mengikuti font-size, default 24px. */
export function Icon({
  name,
  className = '',
  fill = false,
  label,
}: {
  name: string
  className?: string
  fill?: boolean
  label?: string
}) {
  const d = ICONS[fill && ICONS[`${name}_fill`] ? `${name}_fill` : name]
  const cls = `inline-block size-[1em] shrink-0 align-middle fill-current ${SIZE.test(className) ? '' : 'text-[24px] '}${className}`
  return (
    <svg
      viewBox="0 -960 960 960"
      className={cls}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {d && <path d={d} />}
    </svg>
  )
}
