import { Link } from 'react-router'
import { Breadcrumb, PhotoPair } from '@/components/ui'

/** hero: HP teks lalu foto, tablet & desktop dua kolom */
export function RakitHero({ photo }: { photo?: string | null }) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-[1200px] gap-lg px-md pt-md pb-xl md:grid-cols-12 md:items-center md:px-lg md:py-xl lg:gap-xl lg:py-[52px]">
        <div className="flex animate-fade-up flex-col md:col-span-6">
          <Breadcrumb items={[{ to: '/', label: 'Beranda' }, { label: 'Rakit Buket' }]} />
          <h1 className="mt-xs font-display text-[30px] leading-[1.15] font-extrabold tracking-tight text-text md:mt-md md:text-[38px] lg:text-[48px]">
            Rakit Buket Sesuai Keinginanmu
          </h1>
          <p className="mt-xs max-w-[500px] font-body text-body-sm text-text-muted md:mt-md md:text-body-md">
            Pilih jenis, jumlah tangkai, dan tambahan, harga langsung muncul. Mau yang beda? Pilih
            Custom lainnya.
          </p>
          <p className="mt-md hidden gap-lg font-body text-body-sm font-semibold text-text lg:flex">
            <span>Harga otomatis</span>
            <span>Bisa same-day</span>
            <span>Kartu ucapan gratis</span>
          </p>
          <div className="mt-lg hidden flex-wrap items-center gap-x-lg gap-y-sm md:flex">
            <a
              href="#rakit"
              className="inline-flex items-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90"
            >
              Mulai Rakit
            </a>
            <Link
              to="/galeri"
              className="font-body text-body-sm font-semibold text-primary hover:underline"
            >
              Lihat contoh di Galeri
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[440px] animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both] md:col-span-6 md:max-w-none">
          <div className="relative ml-auto max-w-[556px] pt-md pl-md">
            <div
              className="absolute inset-0 right-md bottom-md rounded-[32px] bg-primary-soft"
              aria-hidden="true"
            />
            {photo ? (
              <img
                src={photo}
                alt="Buket satin rakitan Ittarista"
                fetchPriority="high"
                className="relative aspect-[538/358] w-full rounded-[28px] object-cover"
              />
            ) : (
              <PhotoPair
                eager
                left="/foto/bunga-pastel-mix.webp"
                right="/foto/boneka-mawar-biru.webp"
                alt="Buket rakitan Ittarista dengan bunga pastel dan mawar biru"
                className="relative aspect-[538/400] pb-[6%]"
              />
            )}
            <span className="absolute top-[40px] right-md animate-float rounded-full bg-surface px-md py-1.5 font-body text-body-sm font-bold text-text shadow">
              Mulai Rp35.000
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
