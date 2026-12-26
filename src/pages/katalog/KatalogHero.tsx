import { Link } from 'react-router'
import { Breadcrumb, Icon } from '@/components/ui'
import { cn } from '@/lib/format'
import type { Crumb } from '@/components/ui/Breadcrumb'

/** dua foto samping di kiri-kanan foto utama */
const HERO_SIDE = ['/foto/boneka-wisuda-pastel.webp', '/foto/coklat-silverqueen-pink.webp']

/** header: latar bunga putih HD dari katalog klien + tiga foto buket asli berjajar kipas. HP: teks di atas, foto di bawah. Tablet & desktop: dua kolom. Foto tengah memakai foto header dari admin (Konten Beranda) bila ada. */
export function KatalogHero({
  crumbs,
  title,
  subtitle,
  photo,
}: {
  crumbs: Crumb[]
  title: string
  subtitle: string
  photo: string
}) {
  return (
    <section className="relative overflow-hidden md:h-[clamp(480px,60svh,640px)] lg:h-[clamp(560px,calc(100svh-80px),1000px)]">
      <img
        src="/foto/latar-katalog.webp"
        alt=""
        className="absolute inset-0 size-full animate-fade-in object-cover"
        fetchPriority="high"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-neutral/80 via-neutral/30 to-transparent md:bg-gradient-to-r md:from-neutral/90 md:via-neutral/40"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-[1328px] gap-lg px-md pt-md pb-xl md:h-full md:grid-cols-12 md:items-center md:px-lg md:py-0 lg:gap-xl">
        <div className="flex flex-col md:col-span-6">
          <Breadcrumb
            items={crumbs}
            className="mb-xs animate-fade-up text-text [animation-delay:0.15s] md:mb-md"
          />
          <h1 className="animate-fade-up font-display text-[32px] leading-tight font-extrabold tracking-tight text-text [animation-delay:0.25s] md:text-[44px] lg:text-[56px]">
            {title}
          </h1>
          <p className="mt-xs max-w-[520px] animate-fade-up font-body text-body-sm text-text [animation-delay:0.38s] md:mt-md md:text-body-lg">
            {subtitle}
          </p>
          <div className="mt-lg hidden animate-fade-up gap-md [animation-delay:0.5s] md:flex md:flex-wrap">
            <a
              href="#daftar"
              className="press inline-flex items-center gap-xs rounded-full bg-primary px-[28px] py-3.5 font-body text-body-md font-semibold text-surface transition-[opacity,transform] hover:opacity-90"
            >
              Lihat Daftar Buket
            </a>
            <Link
              to="/rakit-buket"
              className="press inline-flex items-center rounded-full border border-primary bg-surface/80 px-[28px] py-3.5 font-body text-body-md font-semibold text-primary transition-[background-color,transform] hover:bg-surface"
            >
              Rakit Buket
            </Link>
          </div>
        </div>
        <div
          className="group relative mx-auto h-[250px] w-full max-w-[420px] md:col-span-6 md:h-[74%] md:max-w-none"
          aria-hidden="true"
        >
          {HERO_SIDE.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="eager"
              className={cn(
                'absolute top-[16%] aspect-[3/4] h-[70%] rounded-[18px] object-cover shadow-[0_18px_40px_rgba(45,49,66,0.18)] ring-4 ring-surface transition-[translate,rotate] duration-500 ease-out md:rounded-[24px]',
                i === 0
                  ? 'left-0 -rotate-[7deg] animate-[fan-left_0.9s_var(--ease-soft)_0.35s_both] group-hover:-translate-x-3 group-hover:-rotate-[9deg]'
                  : 'right-0 rotate-[7deg] animate-[fan-right_0.9s_var(--ease-soft)_0.45s_both] group-hover:translate-x-3 group-hover:rotate-[9deg]',
              )}
            />
          ))}
          <img
            src={photo}
            alt=""
            className="absolute top-[4%] left-1/2 aspect-[3/4] h-[92%] -translate-x-1/2 animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both] rounded-[22px] object-cover shadow-[0_24px_50px_rgba(45,49,66,0.22)] ring-4 ring-surface transition-[translate] duration-500 group-hover:-translate-y-1 md:top-[10%] md:h-[80%] md:rounded-[28px] lg:top-[4%] lg:h-[92%]"
          />
        </div>
      </div>
      <a
        href="#daftar"
        aria-label="Gulir ke daftar buket"
        className="absolute bottom-4 left-1/2 hidden size-10 -translate-x-1/2 animate-fade-in items-center justify-center rounded-full bg-surface/80 text-primary shadow-sm backdrop-blur [animation-delay:1.2s] hover:bg-surface md:flex lg:bottom-6"
      >
        <Icon name="expand_more" className="animate-pin text-[24px]" />
      </a>
    </section>
  )
}
