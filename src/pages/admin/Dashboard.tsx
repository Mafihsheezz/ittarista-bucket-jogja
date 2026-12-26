import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/admin'
import { cn } from '@/lib/format'
import type { Product, StoreSettings } from '@/lib/types'
import { aCard } from '@/components/admin/SimpleCrud'
import { Icon, Spinner } from '@/components/ui'

type Lite = Pick<Product, 'id' | 'name' | 'slug' | 'status' | 'price_type'> & {
  updated_at?: string
  category?: { name: string } | null
  images?: { url: string; sort_order: number }[]
}

const STATS = [
  { k: 'all', label: 'Total produk', dot: '' },
  { k: 'ready', label: 'Ready', dot: 'bg-success' },
  { k: 'preorder', label: 'Pre-Order', dot: 'bg-warning' },
  { k: 'soldout', label: 'Sold Out', dot: 'bg-text-muted' },
  { k: 'hidden', label: 'Disembunyikan', dot: 'border border-text-muted' },
] as const
const STATUS_TEXT: Record<string, [string, string]> = {
  ready: ['Ready', 'text-success'],
  preorder: ['Pre-Order', 'text-warning'],
  soldout: ['Sold Out', 'text-text-muted'],
  hidden: ['Disembunyikan', 'text-text-muted'],
}

function ago(iso?: string) {
  if (!iso) return ''
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 60) return `${Math.max(1, m)} mnt lalu`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} jam lalu`
  const d = Math.round(h / 24)
  return d === 1 ? 'Kemarin' : `${d} hari lalu`
}
const thumb = (p: Lite) => [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url

/** contoh: Sabtu, 26 Desember 2026 */
function formatToday() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export default function Dashboard() {
  const qc = useQueryClient()
  const prods = useQuery({
    queryKey: ['admin', 'products-lite'],
    queryFn: async () =>
      (
        await db()
          .from('products')
          .select(
            'id,name,slug,status,price_type,updated_at,category:categories(name),images:product_images(url,sort_order)',
          )
          .order('updated_at', { ascending: false })
      ).data as unknown as Lite[],
  })
  const settings = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async () =>
      (await db().from('store_settings').select('*').eq('id', 1).single()).data as StoreSettings,
  })
  const list = (prods.data ?? []).filter((p) => p.price_type === 'fixed')
  const soldOut = list.filter((p) => p.status === 'soldout')
  const recent = (prods.data ?? []).slice(0, 5)
  const count = (k: string) =>
    k === 'all' ? list.length : list.filter((p) => p.status === k).length
  const [today] = useState(formatToday)
  const queueFull = !!settings.data?.queue_full
  const toggleQueue = async () => {
    await db().from('store_settings').update({ queue_full: !queueFull }).eq('id', 1)
    qc.invalidateQueries({ queryKey: ['admin', 'settings'] })
    qc.invalidateQueries({ queryKey: ['settings'] })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-bold tracking-tight text-text">Halo, Admin 👋</h2>
          <p className="text-sm text-text-muted first-letter:uppercase">{today}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/produk/baru" className="btn-primary">
            <Icon name="add" className="text-[18px]" />
            Tambah Produk
          </Link>
          <Link to="/admin/konten-beranda" className="btn-outline">
            Atur Konten Beranda
          </Link>
          <Link to="/admin/pengaturan" className="btn-outline">
            Pengaturan Toko
          </Link>
        </div>
      </div>

      <div className={cn(aCard, 'flex items-center gap-4 p-4')}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Icon name="schedule" className="text-[20px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-text">Mode antrean penuh</p>
          <p className="text-xs text-text-muted">
            Saat aktif, opsi same-day disembunyikan dari website
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={queueFull}
          aria-label="Mode antrean penuh"
          onClick={toggleQueue}
          disabled={!settings.data}
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition',
            queueFull ? 'bg-primary' : 'bg-border',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow transition',
              queueFull && 'translate-x-5',
            )}
          />
        </button>
      </div>

      {prods.isLoading ? (
        <div className="grid place-items-center py-12">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {STATS.map((s) => (
              <Link
                key={s.k}
                to={s.k === 'all' ? '/admin/produk' : `/admin/produk?status=${s.k}`}
                className={cn(aCard, 'p-5 transition hover:border-primary')}
              >
                <span className="flex items-center gap-1.5 text-xs text-text-muted">
                  {s.dot && <span className={cn('size-2 rounded-full', s.dot)} />}
                  {s.label}
                </span>
                <span className="mt-3 block text-[30px] leading-none font-extrabold text-text">
                  {count(s.k)}
                </span>
              </Link>
            ))}
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[1fr_380px]">
            <section className={cn(aCard, 'p-5')}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text">Perlu perhatian</h3>
                  <p className="text-xs text-text-muted">
                    Produk berstatus Sold Out yang bisa segera diperbarui
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-text">
                  {soldOut.length} Sold Out
                </span>
              </div>
              {!soldOut.length ? (
                <p className="py-6 text-center text-sm text-text-muted">
                  Tidak ada produk yang habis.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {soldOut.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-3">
                      <span className="size-10 shrink-0 overflow-hidden rounded-full bg-secondary-soft">
                        {thumb(p) && (
                          <img src={thumb(p)} alt="" className="size-full object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-text">
                          {p.name}
                        </span>
                        <span className="text-xs text-text-muted">{p.category?.name ?? '—'}</span>
                      </span>
                      <Link
                        to={`/admin/produk/${p.id}`}
                        className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-text hover:border-primary hover:text-primary"
                      >
                        Sold Out
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className={cn(aCard, 'p-5')}>
              <h3 className="text-base font-bold text-text">Terakhir diubah</h3>
              <p className="mb-3 text-xs text-text-muted">
                {recent.length} produk dengan pembaruan terbaru
              </p>
              <ul className="flex flex-col gap-3.5">
                {recent.map((p) => (
                  <li key={p.id}>
                    <Link to={`/admin/produk/${p.id}`} className="flex items-center gap-3">
                      <span className="size-9 shrink-0 overflow-hidden rounded-full bg-secondary-soft">
                        {thumb(p) && (
                          <img src={thumb(p)} alt="" className="size-full object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-text">
                          {p.name}
                        </span>
                        <span className={cn('text-xs', STATUS_TEXT[p.status]?.[1])}>
                          {STATUS_TEXT[p.status]?.[0]}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-text-muted">{ago(p.updated_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
