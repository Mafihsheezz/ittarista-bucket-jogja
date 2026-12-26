/** Daftar produk berbentuk kartu, untuk HP: semua aksi terlihat tanpa geser ke samping. */
import type { Product } from '@/lib/types'
import {
  ProductActions,
  ProductThumb,
  SelectBox,
  StatusSelect,
  priceLabel,
  type ProductRowActions,
} from './ProductBits'

export function ProductCards({
  products,
  allSelected,
  onSelectAll,
  actions,
}: {
  products: Product[]
  allSelected: boolean
  onSelectAll: (checked: boolean) => void
  actions: ProductRowActions
}) {
  return (
    <div>
      <label className="flex items-center gap-3 border-b border-border px-4 py-3 text-xs font-semibold text-text-muted">
        <SelectBox label="Pilih semua" checked={allSelected} onChange={onSelectAll} />
        Pilih semua di halaman ini
      </label>
      <ul className="divide-y divide-border">
        {products.map((p) => (
          <li key={p.id} className={actions.isSelected(p.id) ? 'bg-primary-soft/30' : undefined}>
            <div className="flex gap-3 px-4 pt-3">
              <span className="pt-1">
                <SelectBox
                  label={`Pilih ${p.name}`}
                  checked={actions.isSelected(p.id)}
                  onChange={(checked) => actions.onSelect(p.id, checked)}
                />
              </span>
              <ProductThumb product={p} size="size-14" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text">{p.name}</p>
                <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-text-muted">
                  <span>{p.code ?? 'Tanpa kode'}</span>
                  <span>{actions.categoryName(p.category_id)}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-primary">{priceLabel(p)}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-[88px]">
              <StatusSelect product={p} onChange={(s) => actions.onStatus(p.id, s)} />
              <ProductActions product={p} onRemove={() => actions.onRemove(p)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
