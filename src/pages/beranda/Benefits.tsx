import { Icon } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

export function Benefits() {
  const items = [
    ['bolt', 'Bisa same-day'],
    ['card_giftcard', 'Kartu ucapan gratis'],
    ['local_shipping', 'Antar radius 10 km dari Pleret'],
    ['palette', 'Bisa request custom'],
  ]
  return (
    <section
      aria-label="Keunggulan layanan"
      className={cn(wrap, 'animate-fade-up [animation-delay:0.9s] lg:pb-lg')}
    >
      <div className="grid grid-cols-2 gap-x-md gap-y-md border-y border-border py-md md:grid-cols-4 lg:gap-lg lg:py-lg">
        {items.map(([icon, t]) => (
          <div key={t} className="group flex items-center gap-sm">
            <Icon
              name={icon}
              className="text-[20px] text-secondary-deep transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 lg:text-[24px]"
            />
            <span className="font-body text-label font-semibold text-text lg:text-body-sm">
              {t}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
