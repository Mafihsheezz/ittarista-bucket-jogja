import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db, errMsg, removeFiles } from '@/lib/admin'
import type { Category, Product, ProductStatus } from '@/lib/types'
import { AdminHeader, ConfirmButton, aCard } from '@/components/admin/SimpleCrud'
import { Icon, Spinner } from '@/components/ui'
import { cn } from '@/lib/format'
import { Pagination } from './produk/Pagination'
import type { ProductRowActions } from './produk/ProductBits'
import { ProductCards } from './produk/ProductCards'
import { ProductTable } from './produk/ProductTable'
import { STATUS_OPTIONS } from './produk/status'

const PER_PAGE = 10

export default function ProdukList() {
  const qc = useQueryClient()
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<number | ''>('')
  const status = (sp.get('status') as ProductStatus | null) ?? ''
  const [sel, setSel] = useState<number[]>([])
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [bulk, setBulk] = useState('')
  const key = ['admin', 'products']
  const prods = useQuery({
    queryKey: key,
    queryFn: async () =>
      (
        await db()
          .from('products')
          .select('*, images:product_images(url,sort_order,path)')
          .order('sort_order')
          .order('id')
      ).data as Product[],
  })
  const cats = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () =>
      (await db().from('categories').select('*').order('sort_order')).data as Category[],
  })
  const rows = useMemo(
    () =>
      (prods.data ?? []).filter(
        (p) =>
          (!q ||
            p.name.toLowerCase().includes(q.toLowerCase()) ||
            (p.code ?? '').toLowerCase().includes(q.toLowerCase())) &&
          (!cat || p.category_id === cat) &&
          (!status || p.status === status),
      ),
    [prods.data, q, cat, status],
  )
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const currentPage = Math.min(page, pages)
  const view = rows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key })
    qc.invalidateQueries({ queryKey: ['products'] })
    qc.invalidateQueries({ queryKey: ['product'] })
  }

  const setStatus = async (ids: number[], s: ProductStatus) => {
    setError('')
    const { error: dbError } = await db().from('products').update({ status: s }).in('id', ids)
    if (dbError) setError(dbError.message)
    else {
      setSel([])
      refresh()
    }
  }
  const remove = async (p: Product) => {
    try {
      await removeFiles((p.images ?? []).map((i) => i.path))
      const { error: dbError } = await db().from('products').delete().eq('id', p.id)
      if (dbError) throw new Error(dbError.message)
      refresh()
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const removeMany = async () => {
    for (const id of sel) {
      const p = prods.data?.find((x) => x.id === id)
      if (p) await remove(p)
    }
    setSel([])
  }

  const listProps = {
    products: view,
    allSelected: view.every((p) => sel.includes(p.id)),
    onSelectAll: (checked: boolean) =>
      setSel(
        checked
          ? [...new Set([...sel, ...view.map((p) => p.id)])]
          : sel.filter((id) => !view.some((p) => p.id === id)),
      ),
    actions: {
      isSelected: (id) => sel.includes(id),
      onSelect: (id, checked) => setSel((x) => (checked ? [...x, id] : x.filter((i) => i !== id))),
      onStatus: (id, s) => setStatus([id], s),
      onRemove: remove,
      categoryName: (id) => cats.data?.find((c) => c.id === id)?.name ?? '—',
    } satisfies ProductRowActions,
  }

  return (
    <div>
      <AdminHeader
        title="Produk"
        desc={`${prods.data?.length ?? 0} produk terdaftar di katalog`}
        action={
          <Link to="/admin/produk/baru" className="btn-primary">
            <Icon name="add" className="text-[18px]" /> Tambah Produk
          </Link>
        }
      />
      <div className={cn(aCard, 'mb-4 flex flex-wrap gap-3 p-3')}>
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Cari produk</span>
          <Icon
            name="search"
            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-text-muted"
          />
          <input
            className="input pl-10"
            placeholder="Cari nama atau kode..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </label>
        <select
          className="input w-auto"
          value={cat}
          onChange={(e) => {
            setCat(e.target.value ? Number(e.target.value) : '')
            setPage(1)
          }}
          aria-label="Filter kategori"
        >
          <option value="">Semua Kategori</option>
          {cats.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="input w-auto"
          value={status}
          onChange={(e) => {
            setSp(e.target.value ? { status: e.target.value } : {})
            setPage(1)
          }}
          aria-label="Filter status"
        >
          <option value="">Semua Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      {sel.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-primary/20 bg-primary-soft px-4 py-3 text-sm">
          <span className="font-semibold text-primary">{sel.length} dipilih</span>
          <select
            className="rounded-full border-border bg-surface py-1.5 pr-8 pl-3 text-xs focus:ring-0"
            value={bulk}
            aria-label="Ubah status produk terpilih"
            onChange={(e) => {
              const v = e.target.value as ProductStatus
              setBulk('')
              if (v) setStatus(sel, v)
            }}
          >
            <option value="">Ubah status...</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <span className="ml-auto inline-flex items-center rounded-full bg-danger px-1 text-surface [&_button]:text-surface">
            <ConfirmButton
              label="Hapus terpilih"
              question={`Hapus ${sel.length} produk?`}
              onConfirm={removeMany}
            />
          </span>
        </div>
      )}
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}
      <div className={aCard}>
        {prods.isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : view.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <ProductTable {...listProps} />
            </div>
            <div className="md:hidden">
              <ProductCards {...listProps} />
            </div>
          </>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-text-muted">
            Tidak ada produk yang cocok.
          </p>
        )}
        <Pagination
          page={currentPage}
          pages={pages}
          perPage={PER_PAGE}
          total={rows.length}
          onPage={setPage}
        />
      </div>
    </div>
  )
}
