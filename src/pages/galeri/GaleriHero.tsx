import { Link } from 'react-router'
import { Breadcrumb, PhotoPair } from '@/components/ui'

/** hero: HP teks lalu foto, tablet & desktop dua kolom */
export function GaleriHero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-[1200px] gap-lg px-md pt-md pb-xl md:grid-cols-12 md:items-center md:px-lg md:py-xl lg:gap-xl lg:py-[56px]">
        <div className="flex animate-fade-up flex-col md:col-span-6">
          <Breadcrumb
            items={[{ to: '/', label: 'Beranda' }, { label: 'Galeri Momen' }]}
            className="text-label font-semibold"
          />
          <h1 className="mt-xs font-display text-[30px] leading-tight font-extrabold tracking-tight text-text md:mt-md md:text-[38px] lg:text-[48px]">
            Galeri Momen
          </h1>
          <p className="mt-xs max-w-[460px] font-body text-body-sm text-text-muted md:mt-md md:text-body-lg">
            Buket-buket yang sudah sampai ke tangan pelanggan untuk wisuda, sidang skripsi, ulang
            tahun, dan anniversary.
          </p>
          <p className="mt-md hidden items-center gap-md font-body text-body-sm font-semibold whitespace-nowrap text-text lg:flex">
            <span>Wisuda & Ulang Tahun</span>
            <span className="h-4 w-px bg-border" />
            <span>Anniversary & Hari Ibu</span>
            <span className="h-4 w-px bg-border" />
            <span>Pesanan Custom</span>
          </p>
          <div className="mt-lg hidden flex-wrap items-center gap-x-lg gap-y-sm md:flex">
            <Link
              to="/rakit-buket"
              className="inline-flex items-center rounded-full bg-primary px-lg py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90"
            >
              Rakit Buket Sendiri
            </Link>
            <Link
              to="/katalog"
              className="font-body text-body-sm font-semibold text-primary hover:underline"
            >
              Lihat Katalog
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[440px] animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both] md:col-span-6 md:max-w-none">
          <div className="relative pr-md pb-md">
            <div
              className="absolute inset-0 top-md left-md rounded-[28px] bg-secondary-soft"
              aria-hidden="true"
            />
            <PhotoPair
              eager
              left="/foto/galeri-c.webp"
              right="/foto/galeri-f.webp"
              alt="Buket kiriman pelanggan Ittarista"
              className="relative aspect-[582/420] pb-[6%]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
