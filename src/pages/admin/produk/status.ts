import type { ProductStatus } from '@/lib/types'

export const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: 'ready', label: 'Ready' },
  { value: 'preorder', label: 'Pre-Order' },
  { value: 'soldout', label: 'Sold Out' },
  { value: 'hidden', label: 'Disembunyikan' },
]

/** Warna pil status di daftar produk admin. */
export const STATUS_PILL: Record<ProductStatus, string> = {
  ready: 'border-success/30 bg-success/10 text-success',
  preorder: 'border-warning/30 bg-warning/10 text-warning',
  soldout: 'border-border bg-neutral text-text',
  hidden: 'border-border bg-neutral text-text-muted',
}
