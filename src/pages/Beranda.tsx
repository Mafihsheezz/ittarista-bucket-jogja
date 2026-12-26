import { Link } from 'react-router'
import { useBanners, useCategories, useFaqs, useGallery, useProducts, useSettings } from '@/lib/api'
import { Accordion, Icon, ProductCard, Seo } from '@/components/ui'
import { MapIllustration } from '@/components/ui/MapIllustration'
import { generalMessage, waLink } from '@/lib/wa'
import { cn } from '@/lib/format'

const wrap = 'mx-auto w-full max-w-[1200px] px-md lg:px-lg'

const HERO_TAGS = [{ label: 'Satin 15 tangkai Rp170.000', product_id: null }, { label: 'Snack mulai Rp23.000', product_id: null }, { label: 'Bisa same-day', product_id: null }]

function GiftTag({ to, ...p }: { label: string; price?: string; tone?: 'blue' | 'pink' | 'soft'; className?: string; to?: string }) {
  return to ? <Link to={to} aria-label={`${p.label} ${p.price ?? ''}`}><GiftTagBody {...p} /></Link> : <GiftTagBody {...p} />
}

function GiftTagBody({ label, price, tone = 'blue', className }: { label: string; price?: string; tone?: 'blue' | 'pink' | 'soft'; className?: string }) {
  if (tone === 'soft') {
    return (
      <div className={cn('absolute z-20 flex flex-col items-center', className)}>
        <span className="block h-5 w-px bg-text/50 lg:h-6" aria-hidden="true" />
        <div className="flex flex-col items-center rounded-lg border border-primary/20 bg-primary-soft px-3 py-1.5 shadow-[0_6px_16px_rgba(45,49,66,0.08)]">
          <span className="mb-0.5 size-1.5 rounded-full border border-primary/40 bg-neutral" aria-hidden="true" />
          <span className="font-label text-label text-primary">{label}</span>
        </div>
      </div>
    )
  }
  return (
    <div className={cn('absolute z-20 flex flex-col items-center', className)}>
      <span className="block h-5 w-px bg-text/50 lg:h-7" aria-hidden="true" />
      <div className="flex flex-col items-start gap-0.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 shadow-[0_8px_20px_rgba(45,49,66,0.10)] lg:px-3.5 lg:py-2">
        <span className="mx-auto mb-0.5 size-1.5 rounded-full border border-border bg-neutral lg:size-2" aria-hidden="true" />
        <span className="font-label text-label text-text-muted">{label}</span>
        <span className={cn('font-price text-body-sm font-bold tabular-nums lg:text-body-md', tone === 'pink' ? 'text-secondary-deep' : 'text-primary')}>{price}</span>
      </div>
    </div>
  )
}

function Hero() {
  const { data: banners } = useBanners('beranda_hero')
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
  return (
    <section className="relative overflow-hidden pt-md lg:pb-2xl lg:pt-xl">
      <div className="mx-auto flex max-w-[1200px] flex-col-reverse gap-lg px-md lg:grid lg:grid-cols-12 lg:items-center lg:gap-xl lg:px-lg">
        <div className="flex flex-col gap-md lg:col-span-6 lg:gap-lg">
          <h1 className="font-display text-[44px] font-extrabold leading-[1.05] tracking-tight text-text lg:text-[80px] lg:leading-none">{title}</h1>
          <p className="max-w-[460px] font-body text-body-sm text-text-muted lg:text-body-lg">{sub}</p>
          <div className="grid grid-cols-2 gap-sm pt-xs lg:flex lg:items-center lg:gap-md">
            <Link to="/katalog" className="inline-flex items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface transition-opacity hover:opacity-90 lg:py-3.5">{b?.cta_primary || 'Lihat Katalog'}</Link>
            <Link to="/rakit-buket" className="inline-flex items-center justify-center rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-opacity hover:opacity-90 lg:py-3.5">{b?.cta_secondary || 'Rakit Buket'}</Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center pt-xs lg:col-span-6 lg:py-md">
          <div className="relative flex h-[340px] w-[290px] items-end justify-center rounded-b-3xl rounded-t-full bg-secondary lg:h-[540px] lg:w-[440px]">
            <picture>
              {b?.image_mobile && <source media="(max-width: 1023px)" srcSet={b.image_mobile} />}
              <img src={img} alt="Buket mawar satin pink dari Ittarista Bucket Jogja" fetchPriority="high" className="h-[320px] w-[270px] rounded-b-3xl rounded-t-full object-cover lg:h-[510px] lg:w-[410px]" />
            </picture>
            {tags.map((t, i) => (
              <GiftTag key={i} label={t.label} price={t.price} to={t.to}
                tone={!t.price ? 'soft' : i === 1 ? 'pink' : 'blue'}
                className={['-left-4 top-12 -rotate-3 lg:-left-10 lg:top-20', '-right-4 bottom-12 rotate-3 lg:-right-8 lg:bottom-24', '-right-4 top-10 hidden rotate-2 lg:flex'][i]} />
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
    <section aria-label="Keunggulan layanan" className={wrap}>
      <div className="grid grid-cols-2 gap-x-md gap-y-md border-y border-border py-md lg:grid-cols-4 lg:gap-lg lg:py-lg">
        {items.map(([icon, t]) => (
          <div key={t} className="flex items-center gap-sm">
            <Icon name={icon} className="text-[20px] text-secondary-deep lg:text-[24px]" />
            <span className="font-body text-label font-semibold text-text lg:text-body-sm">{t}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

const TINTS = ['#FDE5F2', '#E3EAF5', '#F5EFEA', '#F4EDF8', '#FBF0EA', '#EAF2FA', '#ECF5F1', '#FCEAF3']

function Categories() {
  const { data } = useCategories()
  const cats = (data ?? []).slice(0, 8)
  if (!cats.length) return null
  const last = cats.length - 1
  return (
    <section aria-labelledby="kategori-heading" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between">
        <h2 id="kategori-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Kategori Buket</h2>
        <Link to="/katalog" className="font-body text-body-sm font-semibold text-primary hover:underline"><span className="lg:hidden">Semua</span><span className="hidden lg:inline">Jelajahi semua</span></Link>
      </div>
      <div className="grid grid-cols-2 gap-sm lg:auto-rows-[192px] lg:grid-cols-4 lg:gap-md">
        {cats.map((c, i) => {
          const big = i === 0
          const wide = i === last && cats.length % 2 === 0 && i > 0
          return (
            <Link key={c.id} to={`/katalog/${c.slug}`}
              className={cn('group relative flex items-center justify-center overflow-hidden rounded-[20px] p-md lg:rounded-[28px]',
                big ? 'col-span-2 h-[180px] lg:row-span-2 lg:h-full lg:p-lg' : 'h-[128px] lg:h-full',
                wide && 'col-span-2')}
              style={{ backgroundColor: TINTS[i % TINTS.length] }}>
              {c.cover_url
                ? <img src={c.cover_url} alt="" loading="lazy" className={cn('rounded-2xl object-cover transition-transform duration-200 group-hover:scale-[1.03]', big ? 'h-[144px] w-[160px] lg:h-4/5 lg:w-4/5' : wide ? 'h-[96px] w-[144px] lg:h-4/5 lg:w-2/3' : 'size-24 lg:h-3/4 lg:w-2/3')} />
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
  const { data } = useProducts({ featured: true, limit: 8 })
  if (!data?.length) return null
  return (
    <section aria-labelledby="bestseller-heading" className="flex flex-col gap-md lg:gap-lg">
      <div className={cn(wrap, 'flex items-end justify-between')}>
        <h2 id="bestseller-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Best Seller</h2>
        <Link to="/katalog" className="font-body text-body-sm font-semibold text-primary hover:underline">Lihat semua</Link>
      </div>
      <div className="mx-auto w-full max-w-[1200px] lg:px-lg">
        <div className="no-scrollbar flex snap-x gap-md overflow-x-auto px-md pb-sm lg:gap-lg lg:px-0">
          {data.map((p, i) => (
            <div key={p.id} className="w-[220px] shrink-0 snap-start lg:w-[290px]"><ProductCard p={p} i={i} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

function RakitTeaser() {
  const img = '/demo/rakit-teaser.webp'
  return (
    <section aria-labelledby="rakit-heading" className="bg-primary py-xl text-surface lg:py-2xl">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-lg px-md lg:grid lg:grid-cols-12 lg:items-center lg:gap-xl lg:px-lg">
        <div className="flex justify-center lg:col-span-5">
          <img src={img} alt="Buket satin rakitan sendiri" loading="lazy" className="size-[256px] rounded-[28px] object-cover lg:size-[420px]" />
        </div>
        <div className="flex flex-col gap-sm lg:col-span-7 lg:gap-md">
          <span className="inline-flex w-fit items-center gap-xs rounded-md bg-secondary-deep px-sm py-1 font-label text-label text-surface">Custom Satin & Skripsi</span>
          <h2 id="rakit-heading" className="font-display text-[28px] font-bold text-surface lg:text-h1">Rakit Buket</h2>
          <p className="font-h3 text-body-md font-bold text-surface lg:text-h3 lg:font-semibold">
            <span className="hidden lg:inline">Rakit buket satin sendiri, mulai </span>
            <span className="lg:text-secondary-soft lg:underline lg:decoration-secondary lg:decoration-2 lg:underline-offset-4"><span className="lg:hidden">Mulai </span>Rp35.000 / 3 tangkai</span>
          </p>
          <p className="max-w-[576px] font-body text-body-sm text-surface/90 lg:text-body-md">Pilih jumlah tangkai dari 3 sampai 40 tangkai, tentukan finishing gliter atau non-gliter, lalu tambahkan kupu-kupu, LED, atau tulle salju.</p>
          <div className="pt-xs lg:pt-sm">
            <Link to="/rakit-buket" className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-secondary-deep px-xl py-3 font-body text-body-sm font-bold text-surface transition-opacity hover:opacity-90 lg:w-auto lg:py-3.5">
              <Icon name="auto_awesome" className="hidden text-[18px] lg:inline-block" />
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
    <section aria-labelledby="carapesan-heading" className={cn(wrap, 'flex flex-col gap-lg lg:gap-xl')}>
      <div className="flex flex-col gap-xs">
        <h2 id="carapesan-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Cara Pesan</h2>
        <p className="font-body text-body-sm text-text-muted lg:text-body-md">Pesan mudah langsung terhubung dengan admin kami.</p>
      </div>
      {/* desktop: jalur bergelombang */}
      <div className="relative hidden lg:block">
        <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-3 z-0 h-16 w-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1120 64">
          <path d="M70 32 C 170 4, 270 60, 390 32 C 510 4, 610 60, 730 32 C 850 4, 950 60, 1050 32" stroke="#ED2690" strokeLinecap="round" strokeWidth="2.5" />
        </svg>
        <div className="relative z-10 grid grid-cols-4 gap-lg">
          {STEPS.map(([icon, t, d]) => (
            <div key={t} className="flex flex-col gap-md">
              <div className="flex size-16 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep"><Icon name={icon} className="text-[26px]" /></div>
              <div className="flex flex-col gap-xs">
                <h3 className="font-body text-body-md font-bold text-text">{t}</h3>
                <p className="font-body text-body-sm text-text-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* mobile: jalur vertikal */}
      <ol className="relative flex flex-col gap-md lg:hidden">
        <span className="absolute bottom-0 left-[17px] top-2 w-0.5 rounded-full bg-secondary" aria-hidden="true" />
        {STEPS.map(([icon, t, d]) => (
          <li key={t} className="relative flex gap-md">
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
  const { data } = useGallery()
  const { data: s } = useSettings()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const items = (data ?? []).slice(0, 6)
  if (!items.length) return null
  return (
    <section aria-labelledby="galeri-heading" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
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
      <div className="grid grid-cols-3 gap-sm lg:grid-cols-6 lg:gap-md">
        {items.map((g, i) => (
          <Link key={g.id} to="/galeri" className={cn('block aspect-square overflow-hidden rounded-[16px] lg:rounded-[28px]', i > 2 && 'hidden lg:block')}>
            <img src={g.image_url} alt={g.caption ?? 'Buket kiriman pelanggan'} className="size-full object-cover" />
          </Link>
        ))}
      </div>
    </section>
  )
}

function CustomCta() {
  return (
    <section className={wrap}>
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
  const { data } = useFaqs(true)
  if (!data?.length) return null
  return (
    <section aria-labelledby="faq-heading" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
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
  const maps = s?.maps_url ?? 'https://maps.google.com/?q=Pleret,+Bantul'
  return (
    <section aria-labelledby="lokasi-heading" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="lokasi-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">Lokasi & area antar</h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">Studio kami di Pleret, Bantul melayani antar langsung maupun ambil di tempat.</p>
        </div>
        <Link to="/kontak" className="shrink-0 font-body text-body-sm font-semibold text-primary hover:underline"><span className="lg:hidden">Detail kontak</span><span className="hidden lg:inline">Lihat Kontak & Lokasi</span></Link>
      </div>
      <div className="flex flex-col gap-md lg:grid lg:grid-cols-12 lg:items-center lg:gap-xl">
        <div className="h-[160px] lg:col-span-7 lg:h-[320px]">
          <div className="h-full lg:hidden"><MapIllustration radiusKm={radius} compact /></div>
          <div className="hidden h-full lg:block"><MapIllustration radiusKm={radius} /></div>
        </div>
        <div className="flex flex-col gap-sm lg:col-span-5 lg:gap-lg">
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
          <div className="grid grid-cols-2 gap-sm pt-xs lg:flex lg:gap-md">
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
      <div className="flex flex-col gap-lg lg:gap-3xl">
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
