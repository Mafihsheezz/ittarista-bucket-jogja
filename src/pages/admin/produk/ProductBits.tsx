/** Potongan kecil yang dipakai bersama oleh tabel (tablet/desktop) dan kartu (HP). */
import { Link } from 'react-router'
import { rupiah, cn } from '@/lib/format'
import type { Product, ProductStatus } from '@/lib/types'
import { ConfirmButton } from '@/components/admin/SimpleCrud'
import { Icon } from '@/components/ui'
import { STATUS_OPTIONS, STATUS_PILL } from './status'

/** Hal yang bisa dilakukan pada satu produk di daftar. */
export type ProductRowActions = {
  isSelected: (id: number) => boolean
  onSelect: (id: number, checked: boolean) => void
  onStatus: (id: number, status: ProductStatus) => void
  onRemove: (p: Product) => void
  categoryName: (id: number | null) => string
}

export const priceLabel = (p: Product) =>
  p.price_type === 'builder' ? `Mulai ${rupiah(p.base_price)}` : rupiah(p.base_price)

const mainImage = (p: Product) =>
  p.images?.length ? [...p.images].sort((a, b) => a.sort_order - b.sort_order)[0].url : null

export function ProductThumb({ product, size = 'size-10' }: { product: Product; size?: string }) {
  const src = mainImage(product)
  return (
    <div className={cn(size, 'shrink-0 overflow-hidden rounded-full bg-secondary-soft')}>
      {src && <img src={src} alt="" className="size-full object-cover" />}
    </div>
  )
}

export function SelectBox({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <input
      type="checkbox"
      className="rounded border-border text-primary focus:ring-0"
      aria-label={label}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  )
}

export function StatusSelect({
  product,
  onChange,
}: {
  product: Product
  onChange: (status: ProductStatus) => void
}) {
  return (
    <select
      className={cn(
        'rounded-full border py-1 pr-7 pl-3 text-xs font-semibold focus:ring-0',
        STATUS_PILL[product.status],
      )}
      value={product.status}
      onChange={(e) => onChange(e.target.value as ProductStatus)}
      aria-label={`Status ${product.name}`}
    >
      {STATUS_OPTIONS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  )
}

/** Tombol lihat di website, ubah, dan hapus. */
export function ProductActions({ product, onRemove }: { product: Product; onRemove: () => void }) {
  const icon = 'inline-grid size-9 place-items-center text-text-muted hover:text-primary'
  return (
    <span className="inline-flex items-center whitespace-nowrap">
      <a
        href={product.price_type === 'builder' ? '/rakit-buket' : `/produk/${product.slug}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`Lihat ${product.name} di website`}
        className={icon}
      >
        <Icon name="open_in_new" className="text-[18px]" />
      </a>
      <Link to={`/admin/produk/${product.id}`} aria-label={`Ubah ${product.name}`} className={icon}>
        <Icon name="edit" className="text-[18px]" />
      </Link>
      <ConfirmButton question="Hapus produk & fotonya?" onConfirm={onRemove} />
    </span>
  )
}
