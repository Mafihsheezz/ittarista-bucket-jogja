/** Daftar produk berbentuk tabel, untuk tablet dan desktop. */
import type { Product } from '@/lib/types'
import { aTh } from '@/components/admin/SimpleCrud'
import {
  ProductActions,
  ProductThumb,
  SelectBox,
  StatusSelect,
  priceLabel,
  type ProductRowActions,
} from './ProductBits'

export function ProductTable({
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
    <table className="w-full min-w-[720px] text-sm">
      <thead className="border-b border-border">
        <tr>
          <th className="w-10 px-4 py-3">
            <SelectBox label="Pilih semua" checked={allSelected} onChange={onSelectAll} />
          </th>
          <th className={aTh}>Foto</th>
          <th className={aTh}>Kode</th>
          <th className={aTh}>Nama</th>
          <th className={aTh}>Kategori</th>
          <th className={aTh}>Harga</th>
          <th className={aTh}>Status</th>
          <th className={`${aTh} text-right`}>Aksi</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {products.map((p) => (
          <tr key={p.id} className={actions.isSelected(p.id) ? 'bg-primary-soft/30' : undefined}>
            <td className="px-4 py-3">
              <SelectBox
                label={`Pilih ${p.name}`}
                checked={actions.isSelected(p.id)}
                onChange={(checked) => actions.onSelect(p.id, checked)}
              />
            </td>
            <td className="px-4 py-3">
              <ProductThumb product={p} />
            </td>
            <td className="px-4 py-3 text-text-muted">{p.code ?? '—'}</td>
            <td className="px-4 py-3 font-semibold text-text">{p.name}</td>
            <td className="px-4 py-3 text-text-muted">{actions.categoryName(p.category_id)}</td>
            <td className="px-4 py-3 font-semibold whitespace-nowrap text-primary">
              {priceLabel(p)}
            </td>
            <td className="px-4 py-3">
              <StatusSelect product={p} onChange={(s) => actions.onStatus(p.id, s)} />
            </td>
            <td className="px-2 py-2 text-right">
              <ProductActions product={p} onRemove={() => actions.onRemove(p)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
