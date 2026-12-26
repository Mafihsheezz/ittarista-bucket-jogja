import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { useBanners, useCategories, useFaqs, useGallery, useProducts, useSettings } from '@/lib/api'
import { Accordion, Icon, LinesSkeleton, ProductCard, ProductCardSkeleton, Seo, Skeleton } from '@/components/ui'
import { MapEmbed, STUDIO_MAPS_URL } from '@/components/ui/MapEmbed'
import { generalMessage, waLink } from '@/lib/wa'
import { cn } from '@/lib/format'

const wrap = 'mx-auto w-full max-w-[1200px] px-md lg:px-lg'

const HERO_TAGS = [{ label: 'Satin 15 tangkai Rp170.000', product_id: null }, { label: 'Snack mulai Rp23.000', product_id: null }, { label: 'Bisa same-day', product_id: null }]

function GiftTag({ to, ...p }: { label: string; price?: string; tone?: 'blue' | 'pink' | 'soft'; className?: string; to?: string; delay?: number }) {
  return to ? <Link to={to} aria-label={`${p.label} ${p.price ?? ''}`}><GiftTagBody {...p} /></Link> : <GiftTagBody {...p} />
}

function GiftTagBody({ label, price, tone = 'blue', className, delay = 0 }: { label: string; price?: string; tone?: 'blue' | 'pink' | 'soft'; className?: string; delay?: number }) {
  const card = tone === 'soft' ? (
    <div className="flex flex-col items-center rounded-lg border border-primary/20 bg-primary-soft px-3 py-1.5 shadow-[0_6px_16px_rgba(45,49,66,0.08)]">
      <span className="mb-0.5 size-1.5 rounded-full border border-primary/40 bg-neutral" aria-hidden="true" />
      <span className="font-label text-label text-primary">{label}</span>
    </div>
  ) : (
    <div className="flex flex-col items-start gap-0.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 shadow-[0_8px_20px_rgba(45,49,66,0.10)] lg:px-3.5 lg:py-2">
      <span className="mx-auto mb-0.5 size-1.5 rounded-full border border-border bg-neutral lg:size-2" aria-hidden="true" />
      <span className="font-label text-label text-text-muted">{label}</span>
      <span className={cn('font-price text-body-sm font-bold tabular-nums lg:text-body-md', tone === 'pink' ? 'text-secondary-deep' : 'text-primary')}>{price}</span>
    </div>
  )
  return (
    <div className={cn('absolute z-20 animate-fade-up', className)} style={{ animationDelay: `${0.75 + delay * 0.15}s` }}>
      <div className="flex origin-top animate-swing flex-col items-center" style={{ animationDelay: `${delay * -1.3}s` }}>
        <span className="block h-5 w-px bg-text/50 lg:h-7" aria-hidden="true" />
        {card}
      </div>
    </div>
  )
}

/*
 * Bunga gugur tertiup angin di hero Beranda.
 * Tiap kelopak punya dua lapis: luar = jatuh + terbawa angin ke samping,
 * dalam = bergoyang dan berputar (efek 3D) supaya terlihat melayang.
 */
type PetalKind = 'petal' | 'blossom' | 'leaf'
const PETAL_SHAPES: Record<PetalKind, { d: string; vb: string }> = {
  petal: { vb: '0 0 20 24', d: 'M10 1C4 6 1 12 3 18c1.5 4 5 5 7 5s5.5-1 7-5c2-6-1-12-7-17Z' },
  blossom: { vb: '0 0 24 24', d: 'M12 2c1.8 0 3 1.7 2.6 3.6 1.6-1.1 3.8-.6 4.5 1.2.6 1.7-.5 3.4-2.2 3.8 1.7.6 2.6 2.5 1.8 4.1-.9 1.7-3 2-4.4.9.2 1.9-1.1 3.6-2.9 3.6s-3.1-1.7-2.9-3.6c-1.4 1.1-3.5.8-4.4-.9-.8-1.6.1-3.5 1.8-4.1-1.7-.4-2.8-2.1-2.2-3.8.7-1.8 2.9-2.3 4.5-1.2C8.9 3.7 10.2 2 12 2Zm0 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z' },
  leaf: { vb: '0 0 24 24', d: 'M4 20C4 10 10 4 20 4c0 10-6 16-16 16Zm2-2c3-4 6-7 10-10' },
}
const PETALS: { left: string; size: number; dur: number; delay: number; drift: number; kind: PetalKind; color: string; mobile?: boolean }[] = [
  { left: '2%', size: 25, dur: 11, delay: -1, drift: 180, kind: 'petal', color: '#F7A8D2', mobile: true },
  { left: '9%', size: 34, dur: 15, delay: -8, drift: 220, kind: 'blossom', color: '#FFC9E4' },
  { left: '17%', size: 20, dur: 12, delay: -4, drift: 150, kind: 'petal', color: '#ED2690', mobile: true },
  { left: '24%', size: 28, dur: 17, delay: -12, drift: 240, kind: 'leaf', color: '#BFD3EE' },
  { left: '31%', size: 23, dur: 13, delay: -2, drift: 170, kind: 'petal', color: '#F9BFDD', mobile: true },
  { left: '39%', size: 31, dur: 16, delay: -6, drift: 200, kind: 'blossom', color: '#FDE5F2' },
  { left: '46%', size: 19, dur: 10, delay: -9, drift: 130, kind: 'petal', color: '#ED2690' },
  { left: '53%', size: 26, dur: 14, delay: -3, drift: 190, kind: 'petal', color: '#F7A8D2', mobile: true },
  { left: '60%', size: 37, dur: 18, delay: -10, drift: 230, kind: 'blossom', color: '#FFD6EB', mobile: true },
  { left: '67%', size: 22, dur: 12, delay: -7, drift: 160, kind: 'leaf', color: '#C9DAF0' },
  { left: '74%', size: 25, dur: 13, delay: -1.5, drift: 150, kind: 'petal', color: '#F59ACB', mobile: true },
  { left: '81%', size: 29, dur: 16, delay: -11, drift: 120, kind: 'blossom', color: '#FFC2E1' },
  { left: '88%', size: 20, dur: 11, delay: -5, drift: 110, kind: 'petal', color: '#ED2690', mobile: true },
  { left: '95%', size: 26, dur: 15, delay: -13, drift: 90, kind: 'petal', color: '#F9BFDD' },
  { left: '13%', size: 17, dur: 9, delay: -6.5, drift: 140, kind: 'petal', color: '#FDE5F2' },
  { left: '57%', size: 17, dur: 9.5, delay: -2.5, drift: 120, kind: 'petal', color: '#F7A8D2' },
]
function Petals() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {PETALS.map((p, i) => {
        const s = PETAL_SHAPES[p.kind]
        return (
          <span key={i} className={cn('petal', !p.mobile && 'hidden lg:block')}
            style={{ left: p.left, '--dur': `${p.dur}s`, '--delay': `${p.delay}s`, '--drift': `${p.drift}px` } as CSSProperties}>
            <span className="petal-sway" style={{ '--sway': `${p.dur / 3.2}s`, '--spin-dir': i % 2 ? -1 : 1 } as CSSProperties}>
              <svg viewBox={s.vb} width={p.size} height={p.size} className="drop-shadow-[0_2px_3px_rgba(237,38,144,0.18)]">
                {p.kind === 'leaf'
                  ? <><path d={s.d.split('Zm')[0] + 'Z'} fill={p.color} /><path d={'M' + s.d.split('Zm')[1]} stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" fill="none" /></>
                  : <path d={s.d} fill={p.color} fillRule="evenodd" fillOpacity={p.kind === 'blossom' ? 1 : 0.92} />}
              </svg>
            </span>
          </span>
        )
      })}
    </div>
  )
}

function Hero() {
  const { data: banners, isLoading: loading } = useBanners('beranda_hero')
  const b = banners?.[0]
  const img = b?.image_desktop || '/demo/hero-beranda.webp'
  const title = b?.title || 'Buket cantik untuk setiap momen'
  const sub = b?.subtitle || 'Satin, snack, uang, boneka & custom. Antar se-Jogja, bisa same-day.'
  const { data: prods } = useProducts({})
  const tags = (b?.tags?.length ? b.tags : HERO_TAGS).slice(0, 3).map((t) => {
    const m = t.label.match(/^(.*?)\s+((?:mulai\s+)?Rp[\d.]+)$/i)
    const p = t.product_id ? prods?.find((x) => x.id === t.product_id) : null
    return { label: m ? m[1] : t.label, price: m ? m[2] : undefined, to: p ? `/produk/${p.slug}` : undefined }
  })
  const words = title.split(' ')
  return (
    <section className="relative flex flex-1 items-center overflow-hidden pb-md pt-md lg:py-lg">
      <Petals />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col-reverse gap-lg px-md md:grid md:grid-cols-12 md:items-center md:gap-lg md:px-lg lg:gap-xl">
        <div className="flex flex-col gap-md md:col-span-6 lg:gap-[clamp(16px,3svh,24px)]">
          <h1 className="font-display text-[44px] font-extrabold leading-[1.05] tracking-tight text-text md:text-[clamp(44px,6.5vw,60px)] lg:text-[clamp(48px,10.5svh,80px)] lg:leading-none">
            {loading ? <span className="flex flex-col gap-[0.12em]" aria-label="Memuat">{[92, 78, 54].map((w) => <Skeleton key={w} className="h-[0.9em] rounded-xl" style={{ width: `${w}%` }} />)}</span> : words.map((w, i) => (
              <span key={i} className="inline-block animate-fade-up" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>{w}{i < words.length - 1 ? '\u00a0' : ''}</span>
            ))}
          </h1>
          <p className="max-w-[460px] animate-fade-up font-body text-body-sm text-text-muted lg:text-body-lg" style={{ animationDelay: `${0.2 + words.length * 0.07}s` }}>{sub}</p>
          <div className="grid animate-fade-up grid-cols-2 gap-sm pt-xs md:flex md:flex-wrap md:items-center lg:gap-md" style={{ animationDelay: `${0.3 + words.length * 0.07}s` }}>
            <Link to="/katalog" className="press inline-flex items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface transition-[opacity,transform] hover:opacity-90 lg:py-3.5">{b?.cta_primary || 'Lihat Katalog'}</Link>
            <Link to="/rakit-buket" className="press inline-flex items-center justify-center rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-[opacity,transform] hover:opacity-90 lg:py-3.5">{b?.cta_secondary || 'Rakit Buket'}</Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center pt-xs md:col-span-6">
          {/* tinggi lengkung mengikuti tinggi layar supaya hero muat satu layar */}
          <div className="relative flex h-[clamp(230px,38svh,340px)] w-[calc(clamp(230px,38svh,340px)*0.853)] origin-bottom animate-arch items-end justify-center rounded-b-3xl rounded-t-full bg-secondary md:h-[calc(min(40vw,380px)/0.815)] md:w-[min(40vw,380px)] lg:h-[clamp(330px,calc(100svh-270px),540px)] lg:w-[calc(clamp(330px,calc(100svh-270px),540px)*0.815)]">
            <picture className="contents">
              {b?.image_mobile && <source media="(max-width: 1023px)" srcSet={b.image_mobile} />}
              {loading
                ? <Skeleton className="h-[94%] w-[93%] rounded-b-3xl rounded-t-full" />
                : <img src={img} alt="Buket mawar satin pink dari Ittarista Bucket Jogja" fetchPriority="high" className="h-[94%] w-[93%] animate-fade-in rounded-b-3xl rounded-t-full object-cover [animation-delay:0.45s]" />}
            </picture>
            {!loading && tags.map((t, i) => (
              <GiftTag key={i} label={t.label} price={t.price} to={t.to} delay={i}
                tone={!t.price ? 'soft' : i === 1 ? 'pink' : 'blue'}
                className={['-left-4 top-[14%] -rotate-3 lg:-left-10', '-right-4 bottom-[16%] rotate-3 lg:-right-8', '-right-4 top-[8%] hidden rotate-2 lg:flex'][i]} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  const items = [
    ['bolt', 'Bisa same-day'],
    ['card_giftcard', 'Kartu ucapan gratis'],
    ['local_shipping', 'Antar radius 10 km dari Pleret'],
    ['palette', 'Bisa request custom'],
  ]
  return (
    <section aria-label="Keunggulan layanan" className={cn(wrap, 'animate-fade-up [animation-delay:0.9s] lg:pb-lg')}>
      <div className="grid grid-cols-2 gap-x-md gap-y-md border-y border-border py-md md:grid-cols-4 lg:gap-lg lg:py-lg">
        {items.map(([icon, t]) => (
          <div key={t} className="group flex items-center gap-sm">
            <Icon name={icon} className="text-[20px] text-secondary-deep transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 lg:text-[24px]" />
            <span className="font-body text-label font-semibold text-text lg:text-body-sm">{t}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

const TINTS = ['#FDE5F2', '#E3EAF5', '#F5EFEA', '#F4EDF8', '#FBF0EA', '#EAF2FA', '#ECF5F1', '#FCEAF3']

function Categories() {
  const { data, isLoading } = useCategories()
  const cats = (data ?? []).slice(0, 8)
  if (isLoading) return (
    <section aria-label="Memuat kategori" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 gap-sm md:auto-rows-[150px] md:grid-cols-4 md:gap-md lg:auto-rows-[192px]">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className={cn('rounded-[20px] lg:rounded-[28px]', i === 0 ? 'col-span-2 h-[180px] lg:row-span-2 lg:h-full' : i === 7 ? 'col-span-2 h-[128px] lg:h-full' : 'h-[128px] lg:h-full')} />)}
      </div>
    </section>
  )
  if (!cats.length) return null
  const last = cats.length - 1
  return (
    <section aria-labelledby="kategori-heading" data-reveal className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between">
        <h2 id="kategori-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Kategori Buket</h2>
        <Link to="/katalog" className="font-body text-body-sm font-semibold text-primary hover:underline"><span className="lg:hidden">Semua</span><span className="hidden lg:inline">Jelajahi semua</span></Link>
      </div>
      <div className="grid grid-cols-2 gap-sm md:auto-rows-[150px] md:grid-cols-4 md:gap-md lg:auto-rows-[192px]">
        {cats.map((c, i) => {
          const big = i === 0
          const wide = i === last && cats.length % 2 === 0 && i > 0
          return (
            <Link key={c.id} to={`/katalog/${c.slug}`} data-reveal="zoom" style={{ '--i': i, backgroundColor: TINTS[i % TINTS.length] } as CSSProperties}
              className={cn('group relative flex items-center justify-center overflow-hidden rounded-[20px] p-md lg:rounded-[28px]',
                big ? 'col-span-2 h-[180px] md:row-span-2 md:h-full lg:p-lg' : 'h-[128px] md:h-full',
                wide && 'col-span-2')}>
              {c.cover_url
                ? <img src={c.cover_url} alt="" loading="lazy" className={cn('rounded-2xl object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-rotate-1', big ? 'h-[144px] w-[160px] md:h-4/5 md:w-4/5' : wide ? 'h-[96px] w-[144px] md:h-4/5 md:w-2/3' : 'size-24 md:h-3/4 md:w-2/3')} />
                : <Icon name="local_florist" className="text-[40px] text-secondary-deep/60" />}
              <span className={cn('absolute rounded-lg bg-surface/95 font-body font-bold text-text', big ? 'bottom-sm left-sm px-sm py-1 text-body-sm lg:bottom-md lg:left-md lg:px-md lg:py-xs lg:text-body-md' : 'bottom-sm left-sm px-sm py-0.5 text-label lg:py-1 lg:text-body-sm')}>{c.name}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function BestSeller() {
  const { data, isLoading } = useProducts({ featured: true, limit: 8 })
  if (isLoading) return (
    <section aria-label="Memuat best seller" className="flex flex-col gap-md lg:gap-lg">
      <div className={wrap}><Skeleton className="h-8 w-40" /></div>
      <div className="mx-auto flex w-full max-w-[1200px] gap-md overflow-hidden px-md lg:gap-lg lg:px-lg">
        {[0, 1, 2, 3].map((i) => <div key={i} className="w-[220px] shrink-0 lg:w-[290px]"><ProductCardSkeleton variant="rail" /></div>)}
      </div>
    </section>
  )
  if (!data?.length) return null
  return (
    <section aria-labelledby="bestseller-heading" data-reveal className="flex flex-col gap-md lg:gap-lg">
      <div className={cn(wrap, 'flex items-end justify-between')}>
        <h2 id="bestseller-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Best Seller</h2>
        <Link to="/katalog" className="font-body text-body-sm font-semibold text-primary hover:underline">Lihat semua</Link>
      </div>
      <div className="mx-auto w-full max-w-[1200px] lg:px-lg">
        <div className="no-scrollbar flex snap-x gap-md overflow-x-auto px-md pb-sm lg:gap-lg lg:px-0">
          {data.map((p, i) => (
            <div key={p.id} data-reveal style={{ '--i': i } as CSSProperties} className="w-[220px] shrink-0 snap-start pt-1 lg:w-[290px]"><ProductCard p={p} i={i} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

function RakitTeaser() {
  const img = '/demo/rakit-teaser.webp'
  return (
    <section aria-labelledby="rakit-heading" className="overflow-hidden bg-primary py-xl text-surface lg:py-2xl">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-lg px-md md:grid md:grid-cols-12 md:items-center md:gap-lg md:px-lg lg:gap-xl">
        <div data-reveal="zoom" className="flex justify-center md:col-span-5">
          <img src={img} alt="Buket satin rakitan sendiri" loading="lazy" className="size-[256px] animate-float rounded-[28px] object-cover md:size-[280px] lg:size-[420px]" />
        </div>
        <div data-reveal style={{ '--i': 2 } as CSSProperties} className="flex flex-col gap-sm md:col-span-7 lg:gap-md">
          <span className="inline-flex w-fit items-center gap-xs rounded-md bg-secondary-deep px-sm py-1 font-label text-label text-surface">Custom Satin & Skripsi</span>
          <h2 id="rakit-heading" className="font-display text-[28px] font-bold text-surface lg:text-h1">Rakit Buket</h2>
          <p className="font-h3 text-body-md font-bold text-surface lg:text-h3 lg:font-semibold">
            <span className="hidden lg:inline">Rakit buket satin sendiri, mulai </span>
            <span className="lg:text-secondary-soft lg:underline lg:decoration-secondary lg:decoration-2 lg:underline-offset-4"><span className="lg:hidden">Mulai </span>Rp35.000 / 3 tangkai</span>
          </p>
          <p className="max-w-[576px] font-body text-body-sm text-surface/90 lg:text-body-md">Pilih jumlah tangkai dari 3 sampai 40 tangkai, tentukan finishing gliter atau non-gliter, lalu tambahkan kupu-kupu, LED, atau tulle salju.</p>
          <div className="pt-xs lg:pt-sm">
            <Link to="/rakit-buket" className="press group inline-flex w-full items-center justify-center gap-xs rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-[opacity,transform] hover:opacity-90 md:w-auto lg:py-3.5">
              <Icon name="auto_awesome" className="hidden text-[18px] transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-110 lg:inline-block" />
              <span>Mulai Rakit</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  ['local_florist', '1. Pilih buket', 'Pilih dari katalog ready atau rakit buket sendiri.'],
  ['edit_calendar', '2. Isi tanggal & kartu ucapan', 'Tentukan jadwal kirim dan tulis kartu ucapan gratis.'],
  ['chat', '3. Kirim pesanan via WhatsApp', 'Format pesanan otomatis dikirim ke chat admin.'],
  ['verified', '4. Admin konfirmasi ongkir & pembayaran', 'Admin hitung ongkir dari Pleret dan kirim detail transfer.'],
]

function HowTo() {
  return (
    <section aria-labelledby="carapesan-heading" data-reveal className={cn(wrap, 'flex flex-col gap-lg lg:gap-xl')}>
      <div className="flex flex-col gap-xs">
        <h2 id="carapesan-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Cara Pesan</h2>
        <p className="font-body text-body-sm text-text-muted lg:text-body-md">Pesan mudah langsung terhubung dengan admin kami.</p>
      </div>
      {/* desktop: jalur bergelombang */}
      <div className="relative hidden md:block">
        <svg aria-hidden="true" className="draw-line pointer-events-none absolute left-0 top-3 z-0 h-16 w-full" style={{ '--len': 1100 } as CSSProperties} fill="none" preserveAspectRatio="none" viewBox="0 0 1120 64">
          <path d="M70 32 C 170 4, 270 60, 390 32 C 510 4, 610 60, 730 32 C 850 4, 950 60, 1050 32" stroke="#ED2690" strokeLinecap="round" strokeWidth="2.5" />
        </svg>
        <div className="relative z-10 grid grid-cols-4 gap-md lg:gap-lg">
          {STEPS.map(([icon, t, d], i) => (
            <div key={t} data-reveal style={{ '--i': i * 2 + 1 } as CSSProperties} className="group flex flex-col gap-md">
              <div className="flex size-16 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep transition-[transform,background-color,color] duration-300 group-hover:-translate-y-1 group-hover:bg-secondary-deep group-hover:text-surface"><Icon name={icon} className="text-[26px]" /></div>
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
        <span className="absolute bottom-0 left-[17px] top-2 w-0.5 rounded-full bg-secondary" aria-hidden="true" />
        {STEPS.map(([icon, t, d], i) => (
          <li key={t} data-reveal style={{ '--i': i } as CSSProperties} className="relative flex gap-md">
            <span className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep"><Icon name={icon} className="text-[18px]" /></span>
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

function GalleryStrip() {
  const { data, isLoading } = useGallery()
  const { data: s } = useSettings()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const items = (data ?? []).slice(0, 6)
  if (isLoading) return (
    <section aria-label="Memuat galeri" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <Skeleton className="h-8 w-56" />
      <div className="grid grid-cols-3 gap-sm md:grid-cols-6 lg:gap-md">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className={cn('aspect-square rounded-[16px] lg:rounded-[28px]', i > 2 && 'hidden md:block')} />)}
      </div>
    </section>
  )
  if (!items.length) return null
  return (
    <section aria-labelledby="galeri-heading" data-reveal className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="galeri-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2"><span className="lg:hidden">Momen Pelanggan</span><span className="hidden lg:inline">Momen dari pelanggan</span></h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">Testimoni buket wisuda, ulang tahun, dan anniversary • @ittaaristabucketjogja</p>
        </div>
        <a href={ig} target="_blank" rel="noreferrer" className="font-body text-body-sm font-semibold text-primary lg:hidden">Instagram</a>
        <a href={ig} target="_blank" rel="noreferrer" className="hidden shrink-0 items-center justify-center gap-xs rounded-full border border-primary px-lg py-3 font-body text-body-sm font-semibold text-primary transition-colors hover:bg-primary-soft lg:inline-flex">
          <Icon name="photo_camera" className="text-[18px]" /><span>Lihat Instagram</span>
        </a>
      </div>
      <div className="grid grid-cols-3 gap-sm md:grid-cols-6 lg:gap-md">
        {items.map((g, i) => (
          <Link key={g.id} to="/galeri" data-reveal="zoom" style={{ '--i': i } as CSSProperties} className={cn('group block aspect-square overflow-hidden rounded-[16px] lg:rounded-[28px]', i > 2 && 'hidden md:block')}>
            <img src={g.image_url} alt={g.caption ?? 'Buket kiriman pelanggan'} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
          </Link>
        ))}
      </div>
    </section>
  )
}

function CustomCta() {
  return (
    <section data-reveal className={wrap}>
      <div className="flex flex-col gap-md rounded-[28px] bg-secondary-soft p-lg lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:p-xl">
        <div className="flex max-w-[576px] flex-col gap-xs">
          <h2 className="font-h2 text-[24px] font-bold text-text lg:text-h2">Mau buket custom?</h2>
          <p className="font-body text-body-sm text-text lg:text-body-md">Atur warna kertas, jenis isi, dan budget sesuai keinginanmu.<span className="hidden lg:inline"> Konsultasi gratis lewat WhatsApp.</span></p>
        </div>
        <Link to="/rakit-buket?jenis=custom" className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90 lg:py-3.5">
          <span className="lg:hidden">Rakit Custom</span><span className="hidden lg:inline">Request Custom</span>
        </Link>
      </div>
    </section>
  )
}

function FaqSection() {
  const { data, isLoading } = useFaqs(true)
  if (isLoading) return (
    <section aria-label="Memuat FAQ" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <Skeleton className="h-8 w-52" />
      <LinesSkeleton rows={5} />
    </section>
  )
  if (!data?.length) return null
  return (
    <section aria-labelledby="faq-heading" data-reveal className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="faq-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Pertanyaan umum</h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">Jawaban singkat untuk pertanyaan yang paling sering masuk ke WhatsApp.</p>
        </div>
        <Link to="/faq" className="shrink-0 font-body text-body-sm font-semibold text-primary hover:underline">Lihat semua<span className="hidden lg:inline"> FAQ</span></Link>
      </div>
      <Accordion items={data.slice(0, 5).map((f) => ({ q: f.question, a: f.answer }))} />
    </section>
  )
}

export function LocationSection() {
  const { data: s } = useSettings()
  const radius = s?.service_radius_km ?? 10
  const maps = s?.maps_url || STUDIO_MAPS_URL
  return (
    <section aria-labelledby="lokasi-heading" data-reveal className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="lokasi-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Lokasi & area antar</h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">Studio kami di Pleret, Bantul melayani antar langsung maupun ambil di tempat.</p>
        </div>
        <Link to="/kontak" className="shrink-0 font-body text-body-sm font-semibold text-primary hover:underline"><span className="lg:hidden">Detail kontak</span><span className="hidden lg:inline">Lihat Kontak & Lokasi</span></Link>
      </div>
      <div className="flex flex-col gap-md md:grid md:grid-cols-12 md:items-center md:gap-lg lg:gap-xl">
        <div className="h-[220px] md:col-span-7 md:h-[300px] lg:h-[320px]">
          <MapEmbed radiusKm={radius} />
        </div>
        <div className="flex flex-col gap-sm md:col-span-5 lg:gap-lg">
          <div className="flex flex-col gap-xs lg:gap-md">
            <div className="flex items-start gap-sm">
              <Icon name="location_on" className="mt-0.5 hidden text-[22px] text-secondary-deep lg:inline-block" />
              <div className="flex flex-col gap-xs">
                <span className="hidden font-label text-label text-text-muted lg:block">Alamat studio</span>
                <p className="font-body text-body-sm font-semibold text-text lg:text-body-md">{s?.address ?? 'Kanggotan, RT.01/RW.05, Pleret, Bantul, Yogyakarta'}</p>
              </div>
            </div>
            <div className="flex items-start gap-sm">
              <Icon name="schedule" className="mt-0.5 hidden text-[22px] text-primary lg:inline-block" />
              <div className="flex flex-col gap-xs">
                <span className="hidden font-label text-label text-text-muted lg:block">Jam layanan</span>
                <p className="font-body text-body-sm text-text-muted lg:text-text">{s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB'} · Cut-off same-day {(s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')} WIB</p>
              </div>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-xs rounded-full bg-secondary-soft px-sm py-1 font-label text-label text-text lg:px-md lg:py-sm lg:font-body lg:text-body-sm lg:font-semibold">
            <Icon name="local_shipping" className="text-[16px] text-secondary-deep lg:text-[18px]" />
            Antar radius {radius} km · bisa ambil sendiri
          </span>
          <div className="grid grid-cols-2 gap-sm pt-xs md:grid-cols-1 lg:flex lg:gap-md">
            <a href={maps} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-xs rounded-full border border-primary px-lg py-2.5 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft lg:py-3">
              <Icon name="map" className="hidden text-[18px] lg:inline-block" /><span className="lg:hidden">Buka di Maps</span><span className="hidden lg:inline">Buka di Google Maps</span>
            </a>
            <a href={waLink(s?.wa_number, generalMessage)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-full bg-primary px-lg py-2.5 font-body text-body-sm font-semibold text-surface hover:opacity-90 lg:py-3">Chat WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Beranda() {
  return (
    <div className="flex flex-col gap-2xl pb-2xl lg:gap-3xl lg:pb-3xl">
      <Seo title="Ittarista Bucket Jogja — Buket Satin, Snack, Uang & Custom di Bantul" description="Buket satin, snack, uang, boneka, dan buket skripsi handmade dari Pleret, Bantul. Pesan lewat WhatsApp, bisa same-day." />
      {/* hero + keunggulan pas satu layar */}
      <div className="flex min-h-[calc(100svh-56px)] flex-col gap-lg md:min-h-0 md:gap-xl md:pt-lg lg:min-h-[calc(100svh-80px)] lg:gap-0 lg:pt-0">
        <Hero />
        <Benefits />
      </div>
      <Categories />
      <BestSeller />
      <RakitTeaser />
      <HowTo />
      <GalleryStrip />
      <CustomCta />
      <FaqSection />
      <LocationSection />
    </div>
  )
}
