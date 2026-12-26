import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db, errMsg, removeFiles } from '@/lib/admin'
import { rupiah } from '@/lib/format'
import type { Category, Product, ProductStatus } from '@/lib/types'
import { AdminHeader, ConfirmButton, aCard, aTh } from '@/components/admin/SimpleCrud'
import { Icon, Spinner } from '@/components/ui'
import { cn } from '@/lib/format'

const PILL: Record<string, string> = {
  ready: 'border-success/30 bg-success/10 text-success',
  preorder: 'border-warning/30 bg-warning/10 text-warning',
  soldout: 'border-border bg-neutral text-text',
  hidden: 'border-border bg-neutral text-text-muted',
}
const PER = 10

export const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: 'ready', label: 'Ready' },
  { value: 'preorder', label: 'Pre-Order' },
  { value: 'soldout', label: 'Sold Out' },
  { value: 'hidden', label: 'Disembunyikan' },
]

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
  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const view = rows.slice((Math.min(page, pages) - 1) * PER, Math.min(page, pages) * PER)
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
      <div className={cn(aCard, 'overflow-x-auto')}>
        {prods.isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-border text-primary focus:ring-0"
                    aria-label="Pilih semua"
                    checked={!!view.length && view.every((r) => sel.includes(r.id))}
                    onChange={(e) =>
                      setSel(
                        e.target.checked
                          ? [...new Set([...sel, ...view.map((r) => r.id)])]
                          : sel.filter((i) => !view.some((r) => r.id === i)),
                      )
                    }
                  />
                </th>
                <th className={aTh}>Foto</th>
                <th className={aTh}>Kode</th>
                <th className={aTh}>Nama</th>
                <th className={aTh}>Kategori</th>
                <th className={aTh}>Harga</th>
                <th className={aTh}>Status</th>
                <th className={cn(aTh, 'text-right')}>Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {view.map((p) => (
                <tr key={p.id} className={sel.includes(p.id) ? 'bg-primary-soft/30' : undefined}>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      className="rounded border-border text-primary focus:ring-0"
                      aria-label={`Pilih ${p.name}`}
                      checked={sel.includes(p.id)}
                      onChange={(e) =>
                        setSel((x) =>
                          e.target.checked ? [...x, p.id] : x.filter((i) => i !== p.id),
                        )
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="size-10 overflow-hidden rounded-full bg-secondary-soft">
                      {p.images?.[0] && (
                        <img
                          src={[...p.images].sort((a, b) => a.sort_order - b.sort_order)[0].url}
                          alt=""
                          className="size-full object-cover"
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{p.code ?? '—'}</td>
                  <td className="px-4 py-3 font-semibold text-text">{p.name}</td>
                  <td className="px-4 py-3 text-text-muted">
                    {cats.data?.find((c) => c.id === p.category_id)?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap text-primary">
                    {p.price_type === 'builder'
                      ? `Mulai ${rupiah(p.base_price)}`
                      : rupiah(p.base_price)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className={cn(
                        'rounded-full border py-1 pr-7 pl-3 text-xs font-semibold focus:ring-0',
                        PILL[p.status],
                      )}
                      value={p.status}
                      onChange={(e) => setStatus([p.id], e.target.value as ProductStatus)}
                      aria-label={`Status ${p.name}`}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2 text-right whitespace-nowrap">
                    <a
                      href={p.price_type === 'builder' ? '/rakit-buket' : `/produk/${p.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Lihat di website"
                      className="inline-block p-2 text-text-muted hover:text-primary"
                    >
                      <Icon name="open_in_new" className="text-[18px]" />
                    </a>
                    <Link
                      to={`/admin/produk/${p.id}`}
                      aria-label="Ubah"
                      className="inline-block p-2 text-text-muted hover:text-primary"
                    >
                      <Icon name="edit" className="text-[18px]" />
                    </Link>
                    <ConfirmButton question="Hapus produk & fotonya?" onConfirm={() => remove(p)} />
                  </td>
                </tr>
              ))}
              {!view.length && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-text-muted">
                    Tidak ada produk yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-text-muted">
          <span>
            Menampilkan {rows.length ? (Math.min(page, pages) - 1) * PER + 1 : 0}–
            {Math.min(Math.min(page, pages) * PER, rows.length)} dari {rows.length} produk
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((n) => n - 1)}
              className="rounded-full border border-border px-3 py-1 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1)
              .slice(0, 7)
              .map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === page ? 'page' : undefined}
                  className={cn(
                    'size-7 rounded-full',
                    n === page ? 'bg-primary text-surface' : 'border border-border',
                  )}
                >
                  {n}
                </button>
              ))}
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((n) => n + 1)}
              className="rounded-full border border-border px-3 py-1 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
