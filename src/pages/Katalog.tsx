import type { CSSProperties } from 'react'
import { Fragment, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useBanners, useCategories, useOccasions, useProducts, type ProductSort } from '@/lib/api'
import { Breadcrumb, Chip, EmptyState, ErrorNote, Icon, ProductCard, ProductGridSkeleton, Seo } from '@/components/ui'
import { cn } from '@/lib/format'

const PAGE = 16

const HERO_SIDE = ['/foto/boneka-wisuda-pastel.webp', '/foto/coklat-silverqueen-pink.webp']

/** Kartu "Rakit Buket" di tengah grid katalog */
function RakitCard() {
  return (
    <article data-reveal className="flex h-full flex-col gap-sm">
      <Link to="/rakit-buket" className="group/img relative block aspect-square overflow-hidden rounded-[20px] bg-secondary-soft lg:rounded-xl">
        <img src="/demo/rakit-teaser.webp" alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105" />
        <span className="absolute left-3 top-3 rounded-md bg-primary px-sm py-xs font-label text-label text-surface lg:left-md lg:top-md">Rakit Buket</span>
      </Link>
      <div className="flex items-end justify-between gap-sm pt-xs lg:hidden">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex items-center gap-xs font-label text-label text-text"><span className="size-2 rounded-full bg-primary" />Custom</span>
          <h3 className="line-clamp-2 min-h-[2lh] font-body text-body-sm font-semibold text-text"><Link to="/rakit-buket">Rakit Buket Sesukamu</Link></h3>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-surface px-sm py-1">
            <span className="size-1.5 rounded-full border border-border bg-neutral" /><span className="font-price text-body-sm font-bold text-primary">Mulai Rp35rb</span>
          </span>
        </div>
        <Link to="/rakit-buket" aria-label="Mulai rakit buket" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-surface"><Icon name="tune" className="text-[16px]" /></Link>
      </div>
      <div className="hidden flex-1 flex-col lg:flex">
        <h3 className="line-clamp-2 pt-xs font-body text-body-md font-semibold text-text"><Link to="/rakit-buket" className="hover:text-primary">Rakit Buket Sesukamu</Link></h3>
        <span className="mt-1 font-price text-[17px] font-bold text-primary">Mulai Rp35.000</span>
        <span className="mt-1 min-h-5 font-body text-body-sm text-text-muted">Pilih isi & warna</span>
        <div className="mt-auto flex items-center gap-sm pt-md">
          <Link to="/rakit-buket" className="press inline-flex h-10 flex-1 items-center justify-center rounded-full border border-primary font-body text-body-sm font-semibold text-primary hover:bg-primary-soft">Detail</Link>
          <Link to="/rakit-buket" aria-label="Mulai rakit buket" className="press inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-deep text-surface"><Icon name="add_shopping_cart" className="text-[18px]" /></Link>
        </div>
      </div>
    </article>
  )
}

function CustomBand() {
  return (
    <>
      <div className="col-span-2 flex flex-col justify-center gap-sm rounded-[24px] bg-secondary-soft p-lg md:col-span-1 lg:hidden">
        <div className="flex gap-sm">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-secondary-deep"><Icon name="local_florist" className="text-[18px]" /></span>
          <div>
            <p className="font-body text-body-md font-bold text-text">Tidak menemukan yang cocok?<br />Rakit buket custom</p>
            <p className="mt-xs font-body text-body-sm text-text-muted">Kirim referensi foto atau budget ke admin WhatsApp.</p>
          </div>
        </div>
        <Link to="/rakit-buket?jenis=custom" className="mt-xs inline-flex items-center justify-center gap-xs rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface">
          <Icon name="chat" className="text-[18px]" />Rakit Custom
        </Link>
      </div>
      <div className="col-span-4 hidden items-center justify-between border-y border-border py-lg lg:flex">
        <p className="font-body text-body-md font-semibold text-text">Tidak menemukan yang cocok?</p>
        <Link to="/rakit-buket?jenis=custom" className="inline-flex items-center rounded-full border border-primary px-lg py-2.5 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft">Rakit Custom</Link>
      </div>
    </>
  )
}

export default function Katalog() {
  const { kategori } = useParams()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const sort = (sp.get('urut') as ProductSort) || 'populer'
  const occasion = Number(sp.get('momen')) || undefined
  const readyOnly = sp.get('ready') === '1'
  const [panel, setPanel] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const [term, setTerm] = useState(q)
  const nav = useNavigate()
  const { data: cats } = useCategories()
  const { data: occs } = useOccasions()
  const { data: banners } = useBanners('katalog_hero')
  const { data, isLoading, error } = useProducts({ category: kategori, q, sort, occasion, readyOnly })
  useEffect(() => { setShown(PAGE) }, [kategori, q, sort, occasion, readyOnly])
  useEffect(() => { setTerm(q) }, [q])
  const cat = cats?.find((c) => c.slug === kategori)
  const setParam = (k: string, v: string | null) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }) }
  const title = q ? `Hasil untuk "${q}"` : cat ? `Buket ${cat.name}` : 'Katalog Buket'
  const sub = cat?.seo_description ?? 'Pilih buket favoritmu, pesan langsung via WhatsApp.'
  const hero = banners?.[0]?.image_desktop || '/foto/artificial-lily-pink.webp'
  const crumbs = [{ to: '/', label: 'Beranda' }, cat || q ? { to: '/katalog', label: 'Katalog' } : { label: 'Katalog' }, ...(cat ? [{ label: cat.name }] : q ? [{ label: 'Pencarian' }] : [])]
  const plain = !kategori && !q && !occasion && !readyOnly
  const list = data ?? []
  const visible = list.slice(0, shown)
  const filters = [
    q && { label: `"${q}"`, clear: () => nav(kategori ? `/katalog/${kategori}` : '/katalog') },
    occasion && { label: occs?.find((o) => o.id === occasion)?.name ?? 'Momen', clear: () => setParam('momen', null) },
    readyOnly && { label: 'Ready', clear: () => setParam('ready', null) },
  ].filter(Boolean) as { label: string; clear: () => void }[]
  const goCat = (slug?: string) => nav(`${slug ? `/katalog/${slug}` : '/katalog'}${q ? `?q=${encodeURIComponent(q)}` : ''}`)

  return (
    <>
      <Seo title={title} description={sub} />

      {/* header: latar bunga putih HD dari katalog klien + tiga foto buket asli berjajar kipas.
          HP: teks di atas, foto di bawah. Tablet & desktop: dua kolom.
          Foto tengah memakai foto header dari admin (Konten Beranda) bila ada. */}
      <section className="relative overflow-hidden md:h-[clamp(480px,60svh,640px)] lg:h-[clamp(560px,calc(100svh-80px),1000px)]">
        <img src="/foto/latar-katalog.webp" alt="" className="absolute inset-0 size-full animate-fade-in object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral/80 via-neutral/30 to-transparent md:bg-gradient-to-r md:from-neutral/90 md:via-neutral/40" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1328px] gap-lg px-md pb-xl pt-md md:h-full md:grid-cols-12 md:items-center md:px-lg md:py-0 lg:gap-xl">
          <div className="flex flex-col md:col-span-6">
            <Breadcrumb items={crumbs} className="mb-xs animate-fade-up text-text [animation-delay:0.15s] md:mb-md" />
            <h1 className="animate-fade-up font-display text-[32px] font-extrabold leading-tight tracking-tight text-text [animation-delay:0.25s] md:text-[44px] lg:text-[56px]">{title}</h1>
            <p className="mt-xs max-w-[520px] animate-fade-up font-body text-body-sm text-text [animation-delay:0.38s] md:mt-md md:text-body-lg">{sub}</p>
            <div className="mt-lg hidden animate-fade-up gap-md [animation-delay:0.5s] md:flex md:flex-wrap">
              <a href="#daftar" className="press inline-flex items-center gap-xs rounded-full bg-primary px-[28px] py-3.5 font-body text-body-md font-semibold text-surface transition-[opacity,transform] hover:opacity-90">Lihat Daftar Buket</a>
              <Link to="/rakit-buket" className="press inline-flex items-center rounded-full border border-primary bg-surface/80 px-[28px] py-3.5 font-body text-body-md font-semibold text-primary transition-[background-color,transform] hover:bg-surface">Rakit Buket</Link>
            </div>
          </div>
          <div className="group relative mx-auto h-[250px] w-full max-w-[420px] md:col-span-6 md:h-[74%] md:max-w-none" aria-hidden="true">
            {HERO_SIDE.map((src, i) => (
              <img key={src} src={src} alt="" loading="eager"
                className={cn('absolute top-[16%] aspect-[3/4] h-[70%] rounded-[18px] object-cover shadow-[0_18px_40px_rgba(45,49,66,0.18)] ring-4 ring-surface transition-[translate,rotate] duration-500 ease-out md:rounded-[24px]',
                  i === 0 ? 'left-0 -rotate-[7deg] animate-[fan-left_0.9s_var(--ease-soft)_0.35s_both] group-hover:-translate-x-3 group-hover:-rotate-[9deg]'
                    : 'right-0 rotate-[7deg] animate-[fan-right_0.9s_var(--ease-soft)_0.45s_both] group-hover:translate-x-3 group-hover:rotate-[9deg]')} />
            ))}
            <img src={hero} alt="" className="absolute left-1/2 top-[4%] aspect-[3/4] h-[92%] -translate-x-1/2 md:top-[10%] md:h-[80%] lg:top-[4%] lg:h-[92%] animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both] rounded-[22px] object-cover shadow-[0_24px_50px_rgba(45,49,66,0.22)] ring-4 ring-surface transition-[translate] duration-500 group-hover:-translate-y-1 md:rounded-[28px]" />
          </div>
        </div>
        <a href="#daftar" aria-label="Gulir ke daftar buket" className="absolute bottom-4 left-1/2 hidden size-10 -translate-x-1/2 animate-fade-in items-center justify-center rounded-full bg-surface/80 text-primary shadow-sm backdrop-blur [animation-delay:1.2s] hover:bg-surface md:flex lg:bottom-6">
          <Icon name="expand_more" className="animate-pin text-[24px]" />
        </a>
      </section>

      <div id="daftar" className="mx-auto w-full max-w-[1328px] scroll-mt-24 lg:px-lg">
        <h2 className="sr-only">Daftar buket</h2>
        {/* kategori + filter */}
        <div className="flex flex-col gap-sm pt-md lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:border-b lg:border-border lg:pb-[20px] lg:pt-16">
          <div className="no-scrollbar flex gap-sm overflow-x-auto px-md lg:flex-wrap lg:px-0">
            <Chip active={!kategori} onClick={() => goCat()}>Semua</Chip>
            {cats?.map((c) => <Chip key={c.id} active={c.slug === kategori} onClick={() => goCat(c.slug)}>{c.name}</Chip>)}
          </div>
          <div className="flex gap-sm px-md lg:px-0">
            <form role="search" className="relative flex-1 lg:hidden" onSubmit={(e) => { e.preventDefault(); setParam('q', term.trim() || null) }}>
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-muted" />
              <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Cari buket..." aria-label="Cari buket"
                className="w-full rounded-full border border-border bg-surface py-2 pl-9 pr-md font-body text-body-sm focus:border-primary focus:ring-0" />
            </form>
            <button type="button" onClick={() => setPanel(true)} className="inline-flex shrink-0 items-center gap-xs rounded-full border border-border bg-surface px-md py-2 font-body text-body-sm font-semibold text-primary hover:border-primary lg:h-10 lg:px-[22px]">
              <Icon name="tune" className="text-[18px]" /><span className="lg:hidden">Filter</span><span className="hidden lg:inline">Filter & Urutkan</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-xs px-md pt-sm lg:px-0 lg:pt-md">
          {!isLoading && <span className={cn('font-body text-label text-text-muted lg:text-body-sm', !filters.length && 'lg:hidden')}>Menampilkan {visible.length} dari {list.length} produk</span>}
          {filters.length > 0 && <span className="basis-full lg:hidden" />}
          {filters.map((f) => (
            <button key={f.label} type="button" onClick={f.clear} className="inline-flex items-center gap-1 rounded-full bg-secondary-deep px-sm py-0.5 font-label text-label text-surface">
              {f.label}<Icon name="close" className="text-[14px]" />
            </button>
          ))}
          {filters.length > 1 && <button type="button" onClick={() => nav('/katalog')} className="font-label text-label text-primary">Reset filter</button>}
        </div>

        <div className="px-md pb-2xl pt-md lg:px-0 lg:pb-[120px] lg:pt-2xl">
          {isLoading ? <ProductGridSkeleton />
            : error ? <ErrorNote error={error} />
            : !list.length ? (
              <EmptyState title="Buket tidak ditemukan" text="Coba kata kunci atau kategori lain, atau rakit buket sesuai keinginanmu."
                action={<>
                  <Link to="/katalog" className="rounded-full border border-primary py-3 text-center font-body text-body-sm font-semibold text-primary">Lihat semua buket</Link>
                  <Link to="/rakit-buket?jenis=custom" className="rounded-full bg-primary py-3 text-center font-body text-body-sm font-semibold text-surface">Rakit Custom</Link>
                </>} />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-md gap-y-lg md:grid-cols-3 md:gap-x-lg lg:grid-cols-4 lg:gap-x-xl lg:gap-y-[44px]">
                  {visible.map((p, i) => (
                    <Fragment key={p.id}>
                      {plain && i === 6 && <RakitCard />}
                      <div data-reveal style={{ '--i': i % 4 } as CSSProperties} className="h-full"><ProductCard p={p} i={i} variant="grid" /></div>
                      {(plain ? i === 6 : i === 7) && <CustomBand />}
                    </Fragment>
                  ))}
                  {visible.length < 8 && <CustomBand />}
                </div>
                {shown < list.length && (
                  <div className="mt-2xl text-center">
                    <button type="button" onClick={() => setShown((n) => n + PAGE)} className="font-body text-body-md font-semibold text-primary hover:underline">Muat lebih banyak</button>
                  </div>
                )}
              </>
            )}
        </div>
      </div>

      {panel && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Filter dan urutkan">
          <button type="button" aria-label="Tutup" className="absolute inset-0 bg-text/40" onClick={() => setPanel(false)} />
          <div className="absolute bottom-0 right-0 flex w-full flex-col rounded-t-xl bg-surface p-lg lg:top-0 lg:w-[400px] lg:rounded-none">
            <div className="mb-lg flex items-center justify-between">
              <h2 className="font-h3 text-h3 text-text">Filter & Urutkan</h2>
              <button type="button" aria-label="Tutup" onClick={() => setPanel(false)} className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft"><Icon name="close" className="text-[22px]" /></button>
            </div>
            <label className="mb-1.5 font-body text-body-sm font-semibold text-text" htmlFor="f-sort">Urutkan</label>
            <select id="f-sort" className="rounded-full border-border font-body text-body-sm focus:border-primary focus:ring-0" value={sort} onChange={(e) => setParam('urut', e.target.value)}>
              <option value="populer">Paling populer</option><option value="terbaru">Terbaru</option><option value="termurah">Harga termurah</option><option value="termahal">Harga termahal</option>
            </select>
            <span className="mb-1.5 mt-lg font-body text-body-sm font-semibold text-text">Momen</span>
            <div className="flex flex-wrap gap-sm">
              <Chip active={!occasion} onClick={() => setParam('momen', null)}>Semua</Chip>
              {occs?.map((o) => <Chip key={o.id} active={o.id === occasion} onClick={() => setParam('momen', String(o.id))}>{o.name}</Chip>)}
            </div>
            <label className="mt-lg flex items-center gap-sm font-body text-body-sm font-semibold text-text">
              <input type="checkbox" className="size-5 rounded border-border text-primary focus:ring-0" checked={readyOnly} onChange={(e) => setParam('ready', e.target.checked ? '1' : null)} />
              Ready saja (bisa same-day)
            </label>
            <button type="button" className={cn('mt-xl w-full rounded-full bg-primary py-3 font-body text-body-sm font-semibold text-surface')} onClick={() => setPanel(false)}>Lihat {list.length} buket</button>
          </div>
        </div>
      )}
    </>
  )
}
