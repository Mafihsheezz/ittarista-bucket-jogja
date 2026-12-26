import { useState, type CSSProperties, type ReactNode, type SVGProps } from 'react'
import { Link, useNavigate } from 'react-router'
import { cn, rupiah } from '@/lib/format'
import type { Product } from '@/lib/types'
import { useCart } from '@/store/cart'
import { Icon } from './Icon'

export { Icon }

export function WhatsAppIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.375-.422.5-.141.141-.281.297-.125.578.156.281.703 1.156 1.516 1.875 1.047.938 1.922 1.234 2.203 1.375.281.141.438.125.609-.063.172-.188.703-.813.891-1.094.188-.281.375-.234.625-.141.25.094 1.609.766 1.891.906.281.141.469.203.531.313.063.109.063.641-.188 1.344z" />
    </svg>
  )
}

export function InstagramIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** judul + deskripsi halaman (React 19 mengangkat <title>/<meta> ke <head>) */
export function Seo({ title, description }: { title: string; description?: string }) {
  const t = title.includes('Ittarista') ? title : `${title} — Ittarista Bucket Jogja`
  return (
    <>
      <title>{t}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={t} />
    </>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <span role="status" aria-label="Memuat" className={cn('inline-block animate-spin rounded-full border-2 border-primary/25 border-t-primary', className ?? 'size-6')} />
}

export function PageLoading() {
  return (
    <div className="grid place-items-center py-24">
      <Spinner className="size-8" />
    </div>
  )
}

/** Dua foto buket potret berdampingan; foto kanan sedikit turun supaya tidak kaku. */
export function PhotoPair({ left, right, alt, className, eager }: { left: string; right: string; alt: string; className?: string; eager?: boolean }) {
  const img = 'h-full w-full rounded-[24px] object-cover shadow-[0_14px_32px_rgba(45,49,66,0.14)] transition-transform duration-500 ease-out'
  return (
    <div className={cn('group relative grid grid-cols-2 grid-rows-1 gap-md', className)}>
      <img src={left} alt={alt} fetchPriority={eager ? 'high' : undefined} loading={eager ? undefined : 'lazy'} className={cn(img, 'animate-[fade-up_0.8s_var(--ease-soft)_0.25s_both] group-hover:-translate-y-1')} />
      <img src={right} alt="" loading={eager ? undefined : 'lazy'} className={cn(img, 'translate-y-[8%] animate-[fade-up_0.8s_var(--ease-soft)_0.4s_both] group-hover:translate-y-[6%]')} />
    </div>
  )
}

/* ---------------- skeleton (kerangka abu-pink berkilau saat data dimuat) ---------------- */

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-md', className)} style={style} />
}

/** kerangka kartu produk, ukurannya sama dengan ProductCard supaya tidak "loncat" */
export function ProductCardSkeleton({ variant = 'grid' }: { variant?: 'rail' | 'grid' | 'mini' }) {
  return (
    <div className="flex flex-col gap-sm">
      <Skeleton className={cn('w-full', variant === 'mini' ? 'aspect-[327/287] rounded-[20px]' : 'aspect-square rounded-[20px] lg:rounded-[28px]')} />
      <Skeleton className="mt-xs h-3 w-16" />
      <Skeleton className="h-4 w-4/5" />
      <div className="flex items-center justify-between gap-sm">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="size-8 rounded-full lg:size-10" />
      </div>
      {variant === 'grid' && <Skeleton className="hidden h-10 w-full rounded-full lg:block" />}
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status" aria-label="Memuat produk" className="grid grid-cols-2 gap-x-md gap-y-lg md:grid-cols-3 md:gap-x-lg lg:grid-cols-4 lg:gap-x-xl lg:gap-y-[44px]">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  )
}

export function LinesSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Memuat" className={cn('flex flex-col gap-sm', className)}>
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
    </div>
  )
}

export function ErrorNote({ error }: { error: unknown }) {
  return (
    <div className="mx-auto max-w-[1200px] px-lg py-16 text-center text-body-sm text-text-muted">
      Data belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.
      <div className="mt-2 text-label">{error instanceof Error ? error.message : ''}</div>
    </div>
  )
}

export function Breadcrumb({ items, className }: { items: { to?: string; label: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('font-body text-body-sm text-text-muted', className)}>
      <ol className="flex flex-wrap items-center gap-x-sm gap-y-1">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-sm">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.to ? <Link to={c.to} className="hover:text-primary">{c.label}</Link> : <span className="font-semibold text-text" aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Judul halaman sederhana (dipakai halaman info). */
export function PageHeader({ crumbs, title, subtitle, children }: { crumbs?: { to?: string; label: string }[]; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-md pt-lg lg:px-lg lg:pt-xl">
      {crumbs && <Breadcrumb items={crumbs} className="mb-sm" />}
      <h1 className="font-h1 text-h1-mobile text-text lg:text-h1">{title}</h1>
      {subtitle && <p className="mt-xs font-body text-body-sm text-text-muted lg:text-body-md">{subtitle}</p>}
      {children}
    </section>
  )
}

/* ---------------- status, label, harga ---------------- */

export function statusInfo(p: Pick<Product, 'status' | 'preorder_days' | 'price_type'>) {
  if (p.price_type === 'builder') return { text: 'Custom', dot: 'bg-primary' }
  if (p.status === 'soldout') return { text: 'Stok habis', dot: 'bg-text-muted' }
  if (p.status === 'preorder') return { text: `Pre-Order${p.preorder_days ? ` ${p.preorder_days} hari` : ''}`, dot: 'bg-warning' }
  return { text: 'Ready', dot: 'bg-success' }
}

export function StatusDot({ p, className }: { p: Pick<Product, 'status' | 'preorder_days' | 'price_type'>; className?: string }) {
  const s = statusInfo(p)
  return (
    <span className={cn('inline-flex items-center gap-xs font-label text-label text-text', className)}>
      <span className={cn('size-2 rounded-full', s.dot)} aria-hidden="true" />
      {s.text}
    </span>
  )
}

const LABELS: Record<string, string> = { best_seller: 'Best Seller', promo: 'Promo', new: 'Baru' }

export function LabelBadge({ p, className }: { p: Pick<Product, 'label' | 'status'>; className?: string }) {
  if (p.status === 'soldout') return <span className={cn('rounded-md bg-text px-sm py-xs font-label text-label text-surface', className)}>Habis</span>
  if (!p.label) return null
  return <span className={cn('rounded-md bg-secondary-deep px-sm py-xs font-label text-label text-surface', className)}>{LABELS[p.label]}</span>
}

/** harga berbentuk "gift tag" kecil seperti di desain */
export function PriceTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-surface px-sm py-1', className)}>
      <span className="size-1.5 rounded-full border border-border bg-neutral" aria-hidden="true" />
      <span className="font-price text-body-sm font-bold tabular-nums text-primary">{children}</span>
    </span>
  )
}

export function Price({ price, compare, className }: { price: number; compare?: number | null; className?: string }) {
  return (
    <span className={cn('font-price font-bold tabular-nums text-primary', className)}>
      {rupiah(price)}
      {compare && compare > price && <s className="ml-sm text-body-sm font-normal text-text-muted">{rupiah(compare)}</s>}
    </span>
  )
}

export const priceOf = (p: Product) => p.base_price
export const productUrl = (p: Product) => (p.price_type === 'builder' ? `/rakit-buket?jenis=${p.builder_kind ?? 'satin'}` : `/produk/${p.slug}`)

/** Tombol keranjang di kartu: tambah langsung bila tidak perlu memilih varian, selain itu buka detail. */
function useQuickAdd(p: Product) {
  const add = useCart((s) => s.add)
  const nav = useNavigate()
  return () => {
    if (p.price_type === 'builder' || (p.variants?.length ?? 0) > 1 || p.status === 'soldout') return nav(productUrl(p))
    const v = p.variants?.find((x) => x.price === p.base_price) ?? p.variants?.[0]
    add({
      productId: p.id, slug: p.slug, name: p.name, image: p.images?.[0]?.url ?? null,
      option: v?.name ?? null, unitPrice: v?.price ?? p.base_price, addons: [], cardMessage: '', note: '', isRakit: false,
    }, 1, { open: false })
  }
}

const TINTS = ['#FDE5F2', '#E3EAF5', '#F5EFEA', '#F4EDF8', '#FBF0EA', '#EAF2FA', '#ECF5F1', '#FCEAF3']

function CardImage({ p, i = 0, className, radius = 'rounded-[28px]' }: { p: Product; i?: number; className?: string; radius?: string }) {
  const img = p.images?.[0]
  return (
    <Link to={productUrl(p)} className={cn('group/img relative block aspect-square w-full overflow-hidden', radius, className)} style={{ backgroundColor: TINTS[i % TINTS.length] }}>
      {img && <img src={img.url} alt={img.alt ?? p.name} loading="lazy" className={cn('size-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105', p.status === 'soldout' && 'opacity-70 grayscale-[35%]')} />}
      <LabelBadge p={p} className="absolute left-3 top-3 lg:left-md lg:top-md" />
    </Link>
  )
}

/**
 * Kartu produk.
 * - rail: Best Seller di Beranda (status, nama, harga tag, tombol keranjang biru)
 * - grid: Katalog — di mobile sama dengan rail, di desktop nama/harga/status + tombol Detail & keranjang pink
 * - mini: "Kamu mungkin suka" di detail produk
 */
export function ProductCard({ p, i = 0, variant = 'rail' }: { p: Product; i?: number; variant?: 'rail' | 'grid' | 'mini' }) {
  const quick = useQuickAdd(p)
  const s = statusInfo(p)
  const sold = p.status === 'soldout'
  const price = priceOf(p)
  const priceText = p.price_type === 'builder' ? `Mulai ${rupiah(price).replace('.000', 'rb')}` : rupiah(price)

  const railInfo = (
    <div className="flex items-end justify-between gap-sm pt-xs">
      <div className="flex min-w-0 flex-col gap-1">
        <StatusDot p={p} />
        <h3 className="line-clamp-2 min-h-[2lh] font-body text-body-sm font-semibold text-text lg:min-h-0 lg:truncate lg:text-body-md">
          <Link to={productUrl(p)} className="hover:text-primary">{p.name}</Link>
        </h3>
        <PriceTag className="mt-0.5">{priceText}</PriceTag>
      </div>
      <button type="button" onClick={quick} aria-label={`Tambah ${p.name} ke keranjang`} className="press inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-surface hover:opacity-90 lg:size-10">
        <Icon name={p.price_type === 'builder' ? 'tune' : 'add_shopping_cart'} className="text-[16px] lg:text-[18px]" />
      </button>
    </div>
  )

  if (variant === 'rail') {
    return (
      <article className="flex flex-col gap-sm">
        <CardImage p={p} i={i} radius="rounded-[20px] lg:rounded-[28px]" />
        {railInfo}
      </article>
    )
  }

  if (variant === 'mini') {
    return (
      <article className="flex flex-col gap-sm">
        <CardImage p={p} i={i} radius="rounded-[20px]" className="aspect-[327/287]" />
        <div className="flex flex-col gap-1 pt-xs">
          <h3 className="line-clamp-2 font-body text-body-sm font-semibold text-text lg:text-body-md"><Link to={productUrl(p)} className="hover:text-primary">{p.name}</Link></h3>
          <span className="font-price text-body-md font-bold tabular-nums text-primary">{priceText}</span>
          {s.text !== 'Ready' && <span className="font-body text-body-sm text-text-muted">{s.text}</span>}
        </div>
      </article>
    )
  }

  return (
    <article className="flex h-full flex-col gap-sm">
      <CardImage p={p} i={i} radius="rounded-[20px] lg:rounded-xl" />
      <div className="lg:hidden">{railInfo}</div>
      <div className="hidden flex-1 flex-col lg:flex">
        <h3 className={cn('line-clamp-2 pt-xs font-body text-body-md font-semibold', sold ? 'text-text-muted' : 'text-text')}><Link to={productUrl(p)} className="hover:text-primary">{p.name}</Link></h3>
        <span className={cn('mt-1 font-price text-[17px] font-bold tabular-nums', sold ? 'text-text-muted' : 'text-primary')}>{priceText}</span>
        <span className="mt-1 min-h-5 font-body text-body-sm text-text-muted">{p.status === 'preorder' ? 'Pre-Order' : ''}</span>
        {/* mt-auto: tombol selalu rata bawah walau nama produk dua baris */}
        <div className="mt-auto flex items-center gap-sm pt-md">
          <Link to={productUrl(p)} className="press inline-flex h-10 flex-1 items-center justify-center rounded-full border border-primary font-body text-body-sm font-semibold text-primary hover:bg-primary-soft">Detail</Link>
          <button type="button" onClick={quick} disabled={sold} aria-label={sold ? `${p.name} sedang habis` : `Tambah ${p.name} ke keranjang`}
            className={cn('press inline-flex size-10 shrink-0 items-center justify-center rounded-full', sold ? 'cursor-not-allowed bg-border/70 text-text-muted' : 'bg-secondary-deep text-surface hover:opacity-90')}>
            <Icon name={p.price_type === 'builder' ? 'tune' : 'add_shopping_cart'} className="text-[18px]" />
          </button>
        </div>
      </div>
    </article>
  )
}

/* ---------------- lain-lain ---------------- */

/** Akordeon gaya FAQ: kartu bergaris, yang terbuka diberi garis pink. */
export function Accordion({ items, firstOpen = true, className }: { items: { q: string; a: ReactNode }[]; firstOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState<number | null>(firstOpen ? 0 : null)
  return (
    <div className={cn('flex flex-col gap-sm lg:gap-md', className)}>
      {items.map((it, i) => {
        const on = open === i
        return (
          <div key={i} className={cn('rounded-lg border bg-surface transition-colors', on ? 'border-secondary-deep' : 'border-border')}>
            <h3>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-md px-md py-md text-left font-body text-body-sm font-semibold text-text lg:px-lg lg:py-[18px] lg:text-body-md">
                {it.q}
                <Icon name="expand_more" className={cn('shrink-0 text-[22px] transition-transform duration-300', on ? 'rotate-180 text-secondary-deep' : 'text-text-muted')} />
              </button>
            </h3>
            <div className="expand-wrap" data-open={on} inert={!on}>
              <div><div className="px-md pb-md font-body text-body-sm text-text-muted lg:-mt-1 lg:px-lg lg:pb-lg">{it.a}</div></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function EmptyState({ icon = 'search_off', title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[448px] flex-col items-center px-md py-2xl text-center">
      <span className="mb-md grid size-[72px] place-items-center rounded-full border-2 border-secondary bg-secondary-soft text-secondary-deep">
        <Icon name={icon} className="text-[32px]" />
      </span>
      <h2 className="font-h3 text-h3 text-text">{title}</h2>
      {text && <p className="mt-sm font-body text-body-sm text-text-muted">{text}</p>}
      {action && <div className="mt-lg flex w-full flex-col gap-sm">{action}</div>}
    </div>
  )
}

/** Chip filter. tone blue = katalog (aktif biru penuh), pink = galeri/varian (aktif garis pink). */
export function Chip({ active, children, onClick, tone = 'blue', className }: { active?: boolean; children: ReactNode; onClick?: () => void; tone?: 'blue' | 'pink'; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full border font-body text-body-sm font-semibold transition-colors',
        'h-9 px-md lg:h-10 lg:px-[17px]',
        active ? (tone === 'blue' ? 'border-primary bg-primary text-surface' : 'border-secondary-deep bg-surface text-secondary-deep border-2') : 'border-border bg-surface text-text hover:border-primary/40',
        className)}>
      {children}
    </button>
  )
}

/** Tombol pilihan kecil (slot jam, varian, jumlah tangkai) — aktif bergaris pink. */
export function OptionButton({ active, children, onClick, className, disabled }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={active}
      className={cn('rounded-full border bg-surface font-body text-body-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        active ? 'border-2 border-secondary-deep bg-secondary-soft/40 text-secondary-deep' : 'border-border text-text hover:border-primary/40', className)}>
      {children}
    </button>
  )
}

/** Segmen Diantar / Ambil sendiri */
export function Segmented<T extends string>({ value, options, onChange, className }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn('grid rounded-full border border-border bg-surface p-1', className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn('rounded-full py-2 font-body text-body-sm font-semibold', value === o.value ? 'bg-primary text-surface' : 'text-text')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export const field = 'w-full rounded-full border border-border bg-surface px-md py-2.5 font-body text-body-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0'
export const fieldArea = 'w-full rounded-lg border border-border bg-surface px-md py-3 font-body text-body-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0 resize-none'
export const fieldLabel = 'mb-1.5 block font-body text-body-sm font-semibold text-text'
