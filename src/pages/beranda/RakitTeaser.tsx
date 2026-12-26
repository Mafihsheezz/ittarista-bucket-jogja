import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui'

export function RakitTeaser() {
  const img = '/demo/rakit-teaser.webp'
  return (
    <section
      aria-labelledby="rakit-heading"
      className="overflow-hidden bg-primary py-xl text-surface lg:py-2xl"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-lg px-md md:grid md:grid-cols-12 md:items-center md:gap-lg md:px-lg lg:gap-xl">
        <div data-reveal="zoom" className="flex justify-center md:col-span-5">
          <img
            src={img}
            alt="Buket satin rakitan sendiri"
            loading="lazy"
            className="size-[256px] animate-float rounded-[28px] object-cover md:size-[280px] lg:size-[420px]"
          />
        </div>
        <div
          data-reveal
          style={{ '--i': 2 } as CSSProperties}
          className="flex flex-col gap-sm md:col-span-7 lg:gap-md"
        >
          <span className="inline-flex w-fit items-center gap-xs rounded-md bg-secondary-deep px-sm py-1 font-label text-label text-surface">
            Custom Satin & Skripsi
          </span>
          <h2
            id="rakit-heading"
            className="font-display text-[28px] font-bold text-surface lg:text-h1"
          >
            Rakit Buket
          </h2>
          <p className="font-h3 text-body-md font-bold text-surface lg:text-h3 lg:font-semibold">
            <span className="hidden lg:inline">Rakit buket satin sendiri, mulai </span>
            <span className="lg:text-secondary-soft lg:underline lg:decoration-secondary lg:decoration-2 lg:underline-offset-4">
              <span className="lg:hidden">Mulai </span>Rp35.000 / 3 tangkai
            </span>
          </p>
          <p className="max-w-[576px] font-body text-body-sm text-surface/90 lg:text-body-md">
            Pilih jumlah tangkai dari 3 sampai 40 tangkai, tentukan finishing gliter atau
            non-gliter, lalu tambahkan kupu-kupu, LED, atau tulle salju.
          </p>
          <div className="pt-xs lg:pt-sm">
            <Link
              to="/rakit-buket"
              className="press group inline-flex w-full items-center justify-center gap-xs rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-[opacity,transform] hover:opacity-90 md:w-auto lg:py-3.5"
            >
              <Icon
                name="auto_awesome"
                className="hidden text-[18px] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[20deg] lg:inline-block"
              />
              <span>Mulai Rakit</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
