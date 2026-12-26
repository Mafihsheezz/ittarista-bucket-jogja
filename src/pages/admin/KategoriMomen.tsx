import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/admin'
import { cn, slugify } from '@/lib/format'
import type { Category, Occasion } from '@/lib/types'
import { aBtn, aCard } from '@/components/admin/SimpleCrud'
import { SortList, Toggle, saveOrder, useRowEditor } from '@/components/admin/kit'
import { Icon, Spinner } from '@/components/ui'

type R = Record<string, unknown> & { id: number }
const withSlug = (r: R): R => ({ ...r, slug: (r.slug as string) || slugify(String(r.name ?? '')) })
const uniqueSlug = (r: R, all: R[]) =>
  all.some((x) => x.slug === r.slug && x.id !== r.id)
    ? 'Slug sudah dipakai, ganti nama atau slug.'
    : null

export default function KategoriMomen() {
  const [tab, setTab] = useState<'kategori' | 'momen'>('kategori')
  const qc = useQueryClient()
  const cats = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () =>
      (await db().from('categories').select('*').order('sort_order').order('id'))
        .data as Category[],
  })
  const occs = useQuery({
    queryKey: ['admin', 'occasions'],
    queryFn: async () =>
      (await db().from('occasions').select('*').order('sort_order').order('id')).data as Occasion[],
  })
  const prods = useQuery({
    queryKey: ['admin', 'product-cats'],
    queryFn: async () =>
      (await db().from('products').select('id,category_id')).data as {
        id: number
        category_id: number | null
      }[],
  })
  const links = useQuery({
    queryKey: ['admin', 'product-occs'],
    queryFn: async () =>
      (await db().from('product_occasions').select('product_id,occasion_id')).data as {
        product_id: number
        occasion_id: number
      }[],
  })
  const refresh = () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })

  const catEd = useRowEditor({
    table: 'categories',
    title: 'Kategori',
    folder: 'kategori',
    rows: (cats.data ?? []) as unknown as R[],
    transform: withSlug,
    validate: uniqueSlug,
    fields: [
      { key: 'name', label: 'Nama kategori', type: 'text', required: true },
      {
        key: 'slug',
        label: 'Slug (alamat halaman)',
        type: 'text',
        help: 'Kosongkan untuk dibuat otomatis, mis. "snack".',
      },
      { key: 'cover_url', label: 'Foto sampul', type: 'image' },
      {
        key: 'seo_description',
        label: 'Deskripsi singkat',
        type: 'textarea',
        help: 'Tampil di atas katalog kategori dan di hasil Google.',
      },
      { key: 'is_visible', label: 'Tampil di website', type: 'bool' },
    ],
  })
  const occEd = useRowEditor({
    table: 'occasions',
    title: 'Momen',
    rows: (occs.data ?? []) as unknown as R[],
    transform: withSlug,
    validate: uniqueSlug,
    fields: [
      { key: 'name', label: 'Nama momen', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', help: 'Kosongkan untuk dibuat otomatis.' },
    ],
  })
  const setVisible = async (c: Category, v: boolean) => {
    await db().from('categories').update({ is_visible: v }).eq('id', c.id)
    refresh()
  }
  const reorder = (table: string) => async (ids: number[]) => {
    await saveOrder(table, ids)
    refresh()
  }
  const catCount = (id: number) => prods.data?.filter((p) => p.category_id === id).length ?? 0
  const occCount = (id: number) => links.data?.filter((l) => l.occasion_id === id).length ?? 0
  const iconBtn =
    'flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral hover:text-primary'

  return (
    <div className="max-w-[960px]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-full border border-border bg-surface p-1"
          role="tablist"
        >
          {(['kategori', 'momen'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                'rounded-full px-5 py-2 text-sm font-semibold',
                tab === t ? 'bg-primary text-surface' : 'text-text',
              )}
            >
              {t === 'kategori' ? 'Kategori' : 'Momen'}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={aBtn}
          onClick={() =>
            tab === 'kategori' ? catEd.open({ id: 0, is_visible: true }) : occEd.open({ id: 0 })
          }
        >
          <Icon name="add" className="text-[18px]" />
          Tambah {tab === 'kategori' ? 'Kategori' : 'Momen'}
        </button>
      </div>

      <div className={aCard}>
        {(tab === 'kategori' ? cats : occs).isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : tab === 'kategori' ? (
          <SortList
            items={cats.data ?? []}
            onReorder={reorder('categories')}
            empty="Belum ada kategori."
            render={(c, handle) => (
              <>
                {handle}
                <span
                  className={cn(
                    'size-12 shrink-0 overflow-hidden rounded-full bg-secondary-soft',
                    !c.is_visible && 'opacity-60 grayscale',
                  )}
                >
                  {c.cover_url && (
                    <img src={c.cover_url} alt="" className="size-full object-cover" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'block text-sm font-bold',
                      c.is_visible ? 'text-text' : 'text-text-muted',
                    )}
                  >
                    {c.name}
                  </span>
                  <span className="text-xs text-text-muted">{catCount(c.id)} produk</span>
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    c.is_visible ? 'text-success' : 'text-text-muted',
                  )}
                >
                  {c.is_visible ? 'Tampil' : 'Sembunyi'}
                </span>
                <Toggle
                  checked={c.is_visible}
                  onChange={(v) => setVisible(c, v)}
                  label={`Tampilkan ${c.name}`}
                />
                <button
                  type="button"
                  aria-label={`Ubah ${c.name}`}
                  className={iconBtn}
                  onClick={() => catEd.open(c as unknown as R)}
                >
                  <Icon name="edit" className="text-[18px]" />
                </button>
              </>
            )}
          />
        ) : (
          <SortList
            items={occs.data ?? []}
            onReorder={reorder('occasions')}
            empty="Belum ada momen."
            render={(o, handle) => (
              <>
                {handle}
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon name="celebration" className="text-[22px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-text">{o.name}</span>
                  <span className="text-xs text-text-muted">{occCount(o.id)} produk</span>
                </span>
                <button
                  type="button"
                  aria-label={`Ubah ${o.name}`}
                  className={iconBtn}
                  onClick={() => occEd.open(o as unknown as R)}
                >
                  <Icon name="edit" className="text-[18px]" />
                </button>
              </>
            )}
          />
        )}
      </div>
      <p className="mt-3 text-xs text-text-muted">
        Pakai panah atau seret baris untuk mengubah urutan. Kategori rokok sengaja disembunyikan.
      </p>
      {catEd.modal}
      {occEd.modal}
    </div>
  )
}
