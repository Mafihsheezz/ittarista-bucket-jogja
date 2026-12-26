import { Link } from 'react-router'
import { useBanners, useProducts } from '@/lib/api'
import { Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'
import { Petals } from './Petals'

const HERO_TAGS = [
  { label: 'Satin 15 tangkai Rp170.000', product_id: null },
  { label: 'Snack mulai Rp23.000', product_id: null },
  { label: 'Bisa same-day', product_id: null },
]

function GiftTag({
  to,
  ...p
}: {
  label: string
  price?: string
  tone?: 'blue' | 'pink' | 'soft'
  className?: string
  to?: string
  delay?: number
}) {
  return to ? (
    <Link to={to} aria-label={`${p.label} ${p.price ?? ''}`}>
      <GiftTagBody {...p} />
    </Link>
  ) : (
    <GiftTagBody {...p} />
  )
}

function GiftTagBody({
  label,
  price,
  tone = 'blue',
  className,
  delay = 0,
}: {
  label: string
  price?: string
  tone?: 'blue' | 'pink' | 'soft'
  className?: string
  delay?: number
}) {
  const card =
    tone === 'soft' ? (
      <div className="flex flex-col items-center rounded-lg border border-primary/20 bg-primary-soft px-3 py-1.5 shadow-[0_6px_16px_rgba(45,49,66,0.08)]">
        <span
          className="mb-0.5 size-1.5 rounded-full border border-primary/40 bg-neutral"
          aria-hidden="true"
        />
        <span className="font-label text-label text-primary">{label}</span>
      </div>
    ) : (
      <div className="flex flex-col items-start gap-0.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 shadow-[0_8px_20px_rgba(45,49,66,0.10)] lg:px-3.5 lg:py-2">
        <span
          className="mx-auto mb-0.5 size-1.5 rounded-full border border-border bg-neutral lg:size-2"
          aria-hidden="true"
        />
        <span className="font-label text-label text-text-muted">{label}</span>
        <span
          className={cn(
            'font-price text-body-sm font-bold tabular-nums lg:text-body-md',
            tone === 'pink' ? 'text-secondary-deep' : 'text-primary',
          )}
        >
          {price}
        </span>
      </div>
    )
  return (
    <div
      className={cn('absolute z-20 animate-fade-up', className)}
      style={{ animationDelay: `${0.75 + delay * 0.15}s` }}
    >
      <div
        className="flex origin-top animate-swing flex-col items-center"
        style={{ animationDelay: `${delay * -1.3}s` }}
      >
        <span className="block h-5 w-px bg-text/50 lg:h-7" aria-hidden="true" />
        {card}
      </div>
    </div>
  )
}

export function Hero() {
  const { data: banners, isLoading: loading } = useBanners('beranda_hero')
  const b = banners?.[0]
  const img = b?.image_desktop || '/demo/hero-beranda.webp'
  const title = b?.title || 'Buket cantik untuk setiap momen'
  const sub = b?.subtitle || 'Satin, snack, uang, boneka & custom. Antar se-Jogja, bisa same-day.'
  const { data: prods } = useProducts({})
  const tags = (b?.tags?.length ? b.tags : HERO_TAGS).slice(0, 3).map((t) => {
    const m = t.label.match(/^(.*?)\s+((?:mulai\s+)?Rp[\d.]+)$/i)
    const p = t.product_id ? prods?.find((x) => x.id === t.product_id) : null
    return {
      label: m ? m[1] : t.label,
      price: m ? m[2] : undefined,
      to: p ? `/produk/${p.slug}` : undefined,
    }
  })
  const words = title.split(' ')
  return (
    <section className="relative flex flex-1 items-center overflow-hidden pt-md pb-md lg:py-lg">
      <Petals />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col-reverse gap-lg px-md md:grid md:grid-cols-12 md:items-center md:gap-lg md:px-lg lg:gap-xl">
        <div className="flex flex-col gap-md md:col-span-6 lg:gap-[clamp(16px,3svh,24px)]">
          <h1 className="font-display text-[44px] leading-[1.05] font-extrabold tracking-tight text-text md:text-[clamp(44px,6.5vw,60px)] lg:text-[clamp(48px,10.5svh,80px)] lg:leading-none">
            {loading ? (
              <span className="flex flex-col gap-[0.12em]" aria-label="Memuat">
                {[92, 78, 54].map((w) => (
                  <Skeleton key={w} className="h-[0.9em] rounded-xl" style={{ width: `${w}%` }} />
                ))}
              </span>
            ) : (
              words.map((w, i) => (
                <span
                  key={i}
                  className="inline-block animate-fade-up"
                  style={{ animationDelay: `${0.1 + i * 0.07}s` }}
                >
                  {w}
                  {i < words.length - 1 ? '\u00a0' : ''}
                </span>
              ))
            )}
          </h1>
          <p
            className="max-w-[460px] animate-fade-up font-body text-body-sm text-text-muted lg:text-body-lg"
            style={{ animationDelay: `${0.2 + words.length * 0.07}s` }}
          >
            {sub}
          </p>
          <div
            className="grid animate-fade-up grid-cols-2 gap-sm pt-xs md:flex md:flex-wrap md:items-center lg:gap-md"
            style={{ animationDelay: `${0.3 + words.length * 0.07}s` }}
          >
            <Link
              to="/katalog"
              className="press inline-flex items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface transition-[opacity,transform] hover:opacity-90 lg:py-3.5"
            >
              {b?.cta_primary || 'Lihat Katalog'}
            </Link>
            <Link
              to="/rakit-buket"
              className="press inline-flex items-center justify-center rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-[opacity,transform] hover:opacity-90 lg:py-3.5"
            >
              {b?.cta_secondary || 'Rakit Buket'}
            </Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center pt-xs md:col-span-6">
          {/* tinggi lengkung mengikuti tinggi layar supaya hero muat satu layar */}
          <div className="relative flex h-[clamp(230px,38svh,340px)] w-[calc(clamp(230px,38svh,340px)*0.853)] origin-bottom animate-arch items-end justify-center rounded-t-full rounded-b-3xl bg-secondary md:h-[calc(min(40vw,380px)/0.815)] md:w-[min(40vw,380px)] lg:h-[clamp(330px,calc(100svh-270px),540px)] lg:w-[calc(clamp(330px,calc(100svh-270px),540px)*0.815)]">
            <picture className="contents">
              {b?.image_mobile && <source media="(max-width: 1023px)" srcSet={b.image_mobile} />}
              {loading ? (
                <Skeleton className="h-[94%] w-[93%] rounded-t-full rounded-b-3xl" />
              ) : (
                <img
                  src={img}
                  alt="Buket mawar satin pink dari Ittarista Bucket Jogja"
                  fetchPriority="high"
                  className="h-[94%] w-[93%] animate-fade-in rounded-t-full rounded-b-3xl object-cover [animation-delay:0.45s]"
                />
              )}
            </picture>
            {!loading &&
              tags.map((t, i) => (
                <GiftTag
                  key={i}
                  label={t.label}
                  price={t.price}
                  to={t.to}
                  delay={i}
                  tone={!t.price ? 'soft' : i === 1 ? 'pink' : 'blue'}
                  className={
                    [
                      'top-[14%] -left-4 -rotate-3 lg:-left-10',
                      '-right-4 bottom-[16%] rotate-3 lg:-right-8',
                      'top-[8%] -right-4 hidden rotate-2 lg:flex',
                    ][i]
                  }
                />
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
