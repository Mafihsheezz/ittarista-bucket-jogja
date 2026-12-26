import type { CSSProperties } from 'react'
import { Icon } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

const STEPS = [
  ['local_florist', '1. Pilih buket', 'Pilih dari katalog ready atau rakit buket sendiri.'],
  [
    'edit_calendar',
    '2. Isi tanggal & kartu ucapan',
    'Tentukan jadwal kirim dan tulis kartu ucapan gratis.',
  ],
  ['chat', '3. Kirim pesanan via WhatsApp', 'Format pesanan otomatis dikirim ke chat admin.'],
  [
    'verified',
    '4. Admin konfirmasi ongkir & pembayaran',
    'Admin hitung ongkir dari Pleret dan kirim detail transfer.',
  ],
]

export function HowTo() {
  return (
    <section
      aria-labelledby="carapesan-heading"
      data-reveal
      className={cn(wrap, 'flex flex-col gap-lg lg:gap-xl')}
    >
      <div className="flex flex-col gap-xs">
        <h2 id="carapesan-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
          Cara Pesan
        </h2>
        <p className="font-body text-body-sm text-text-muted lg:text-body-md">
          Pesan mudah langsung terhubung dengan admin kami.
        </p>
      </div>
      {/* desktop: jalur bergelombang */}
      <div className="relative hidden md:block">
        <svg
          aria-hidden="true"
          className="draw-line pointer-events-none absolute top-3 left-0 z-0 h-16 w-full"
          style={{ '--len': 1100 } as CSSProperties}
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 1120 64"
        >
          <path
            d="M70 32 C 170 4, 270 60, 390 32 C 510 4, 610 60, 730 32 C 850 4, 950 60, 1050 32"
            stroke="#ED2690"
            strokeLinecap="round"
            strokeWidth="2.5"
          />
        </svg>
        <div className="relative z-10 grid grid-cols-4 gap-md lg:gap-lg">
          {STEPS.map(([icon, t, d], i) => (
            <div
              key={t}
              data-reveal
              style={{ '--i': i * 2 + 1 } as CSSProperties}
              className="group flex flex-col gap-md"
            >
              <div className="flex size-16 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep transition-[transform,background-color,color] duration-300 group-hover:-translate-y-1 group-hover:bg-secondary-deep group-hover:text-surface">
                <Icon name={icon} className="text-[26px]" />
              </div>
              <div className="flex flex-col gap-xs">
                <h3 className="font-body text-body-md font-bold text-text">{t}</h3>
                <p className="font-body text-body-sm text-text-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* mobile: jalur vertikal */}
      <ol className="relative flex flex-col gap-md md:hidden">
        <span
          className="absolute top-2 bottom-0 left-[17px] w-0.5 rounded-full bg-secondary"
          aria-hidden="true"
        />
        {STEPS.map(([icon, t, d], i) => (
          <li
            key={t}
            data-reveal
            style={{ '--i': i } as CSSProperties}
            className="relative flex gap-md"
          >
            <span className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep">
              <Icon name={icon} className="text-[18px]" />
            </span>
            <div className="flex flex-col">
              <h3 className="font-body text-body-sm font-bold text-text">{t}</h3>
              <p className="font-body text-body-sm text-text-muted">{d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
