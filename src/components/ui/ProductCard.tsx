import { type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { cn, rupiah } from '@/lib/format'
import type { Product } from '@/lib/types'
import { useCart } from '@/store/cart'
import { Icon } from './Icon'

export function statusInfo(p: Pick<Product, 'status' | 'preorder_days' | 'price_type'>) {
  if (p.price_type === 'builder') return { text: 'Custom', dot: 'bg-primary' }
  if (p.status === 'soldout') return { text: 'Stok habis', dot: 'bg-text-muted' }
  if (p.status === 'preorder')
    return {
      text: `Pre-Order${p.preorder_days ? ` ${p.preorder_days} hari` : ''}`,
      dot: 'bg-warning',
    }
  return { text: 'Ready', dot: 'bg-success' }
}

export function StatusDot({
  p,
  className,
}: {
  p: Pick<Product, 'status' | 'preorder_days' | 'price_type'>
  className?: string
}) {
  const s = statusInfo(p)
  return (
    <span
      className={cn('inline-flex items-center gap-xs font-label text-label text-text', className)}
    >
      <span className={cn('size-2 rounded-full', s.dot)} aria-hidden="true" />
      {s.text}
    </span>
  )
}

const LABELS: Record<string, string> = { best_seller: 'Best Seller', promo: 'Promo', new: 'Baru' }

export function LabelBadge({
  p,
  className,
}: {
  p: Pick<Product, 'label' | 'status'>
  className?: string
}) {
  if (p.status === 'soldout')
    return (
      <span
        className={cn(
          'rounded-md bg-text px-sm py-xs font-label text-label text-surface',
          className,
        )}
      >
        Habis
      </span>
    )
  if (!p.label) return null
  return (
    <span
      className={cn(
        'rounded-md bg-secondary-deep px-sm py-xs font-label text-label text-surface',
        className,
      )}
    >
      {LABELS[p.label]}
    </span>
  )
}

/** harga berbentuk "gift tag" kecil seperti di desain */
export function PriceTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-surface px-sm py-1',
        className,
      )}
    >
      <span className="size-1.5 rounded-full border border-border bg-neutral" aria-hidden="true" />
      <span className="font-price text-body-sm font-bold text-primary tabular-nums">
        {children}
      </span>
    </span>
  )
}

export function Price({
  price,
  compare,
  className,
}: {
  price: number
  compare?: number | null
  className?: string
}) {
  return (
    <span className={cn('font-price font-bold text-primary tabular-nums', className)}>
      {rupiah(price)}
      {compare && compare > price && (
        <s className="ml-sm text-body-sm font-normal text-text-muted">{rupiah(compare)}</s>
      )}
    </span>
  )
}

export const priceOf = (p: Product) => p.base_price

export const productUrl = (p: Product) =>
  p.price_type === 'builder'
    ? `/rakit-buket?jenis=${p.builder_kind ?? 'satin'}`
    : `/produk/${p.slug}`

/** Tombol keranjang di kartu: tambah langsung bila tidak perlu memilih varian, selain itu buka detail. */
function useQuickAdd(p: Product) {
  const add = useCart((s) => s.add)
  const nav = useNavigate()
  return () => {
    if (p.price_type === 'builder' || (p.variants?.length ?? 0) > 1 || p.status === 'soldout')
      return nav(productUrl(p))
    const v = p.variants?.find((x) => x.price === p.base_price) ?? p.variants?.[0]
    add(
      {
        productId: p.id,
        slug: p.slug,
        name: p.name,
        image: p.images?.[0]?.url ?? null,
        option: v?.name ?? null,
        unitPrice: v?.price ?? p.base_price,
        addons: [],
        cardMessage: '',
        note: '',
        isRakit: false,
      },
      1,
      { open: false },
    )
  }
}

const TINTS = [
  '#FDE5F2',
  '#E3EAF5',
  '#F5EFEA',
  '#F4EDF8',
  '#FBF0EA',
  '#EAF2FA',
  '#ECF5F1',
  '#FCEAF3',
]

function CardImage({
  p,
  i = 0,
  className,
  radius = 'rounded-[28px]',
}: {
  p: Product
  i?: number
  className?: string
  radius?: string
}) {
  const img = p.images?.[0]
  return (
    <Link
      to={productUrl(p)}
      className={cn(
        'group/img relative block aspect-square w-full overflow-hidden',
        radius,
        className,
      )}
      style={{ backgroundColor: TINTS[i % TINTS.length] }}
    >
      {img && (
        <img
          src={img.url}
          alt={img.alt ?? p.name}
          loading="lazy"
          className={cn(
            'size-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105',
            p.status === 'soldout' && 'opacity-70 grayscale-[35%]',
          )}
        />
      )}
      <LabelBadge p={p} className="absolute top-3 left-3 lg:top-md lg:left-md" />
    </Link>
  )
}

/**
 * Kartu produk.
 * - rail: Best Seller di Beranda (status, nama, harga tag, tombol keranjang biru)
 * - grid: Katalog — di mobile sama dengan rail, di desktop nama/harga/status + tombol Detail & keranjang pink
 * - mini: "Kamu mungkin suka" di detail produk
 */
export function ProductCard({
  p,
  i = 0,
  variant = 'rail',
}: {
  p: Product
  i?: number
  variant?: 'rail' | 'grid' | 'mini'
}) {
  const quick = useQuickAdd(p)
  const s = statusInfo(p)
  const sold = p.status === 'soldout'
  const price = priceOf(p)
  const priceText =
    p.price_type === 'builder' ? `Mulai ${rupiah(price).replace('.000', 'rb')}` : rupiah(price)

  const railInfo = (
    <div className="flex items-end justify-between gap-sm pt-xs">
      <div className="flex min-w-0 flex-col gap-1">
        <StatusDot p={p} />
        <h3 className="line-clamp-2 min-h-[2lh] font-body text-body-sm font-semibold text-text lg:min-h-0 lg:truncate lg:text-body-md">
          <Link to={productUrl(p)} className="hover:text-primary">
            {p.name}
          </Link>
        </h3>
        <PriceTag className="mt-0.5">{priceText}</PriceTag>
      </div>
      <button
        type="button"
        onClick={quick}
        aria-label={`Tambah ${p.name} ke keranjang`}
        className="press inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-surface hover:opacity-90 lg:size-10"
      >
        <Icon
          name={p.price_type === 'builder' ? 'tune' : 'add_shopping_cart'}
          className="text-[16px] lg:text-[18px]"
        />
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
          <h3 className="line-clamp-2 font-body text-body-sm font-semibold text-text lg:text-body-md">
            <Link to={productUrl(p)} className="hover:text-primary">
              {p.name}
            </Link>
          </h3>
          <span className="font-price text-body-md font-bold text-primary tabular-nums">
            {priceText}
          </span>
          {s.text !== 'Ready' && (
            <span className="font-body text-body-sm text-text-muted">{s.text}</span>
          )}
        </div>
      </article>
    )
  }

  return (
    <article className="flex h-full flex-col gap-sm">
      <CardImage p={p} i={i} radius="rounded-[20px] lg:rounded-xl" />
      <div className="lg:hidden">{railInfo}</div>
      <div className="hidden flex-1 flex-col lg:flex">
        <h3
          className={cn(
            'line-clamp-2 pt-xs font-body text-body-md font-semibold',
            sold ? 'text-text-muted' : 'text-text',
          )}
        >
          <Link to={productUrl(p)} className="hover:text-primary">
            {p.name}
          </Link>
        </h3>
        <span
          className={cn(
            'mt-1 font-price text-[17px] font-bold tabular-nums',
            sold ? 'text-text-muted' : 'text-primary',
          )}
        >
          {priceText}
        </span>
        <span className="mt-1 min-h-5 font-body text-body-sm text-text-muted">
          {p.status === 'preorder' ? 'Pre-Order' : ''}
        </span>
        {/* mt-auto: tombol selalu rata bawah walau nama produk dua baris */}
        <div className="mt-auto flex items-center gap-sm pt-md">
          <Link
            to={productUrl(p)}
            className="press inline-flex h-10 flex-1 items-center justify-center rounded-full border border-primary font-body text-body-sm font-semibold text-primary hover:bg-primary-soft"
          >
            Detail
          </Link>
          <button
            type="button"
            onClick={quick}
            disabled={sold}
            aria-label={sold ? `${p.name} sedang habis` : `Tambah ${p.name} ke keranjang`}
            className={cn(
              'press inline-flex size-10 shrink-0 items-center justify-center rounded-full',
              sold
                ? 'cursor-not-allowed bg-border/70 text-text-muted'
                : 'bg-secondary-deep text-surface hover:opacity-90',
            )}
          >
            <Icon
              name={p.price_type === 'builder' ? 'tune' : 'add_shopping_cart'}
              className="text-[18px]"
            />
          </button>
        </div>
      </div>
    </article>
  )
}
