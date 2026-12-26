import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/admin'
import { cn, rupiah } from '@/lib/format'
import type { Addon, AddonLink, Category } from '@/lib/types'
import { AdminHeader, aBtn, aCard } from '@/components/admin/SimpleCrud'
import { SortList, Toggle, saveOrder, useRowEditor } from '@/components/admin/kit'
import { Icon, Spinner } from '@/components/ui'

type R = Record<string, unknown> & { id: number }

/** tambahan (kupu-kupu, LED, dll.) + di kategori mana tambahan muncul */
export default function Tambahan() {
  const qc = useQueryClient()
  const addons = useQuery({
    queryKey: ['admin', 'addons'],
    queryFn: async () =>
      (await db().from('addons').select('*').order('sort_order').order('id')).data as Addon[],
  })
  const cats = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () =>
      (await db().from('categories').select('*').order('sort_order')).data as Category[],
  })
  const links = useQuery({
    queryKey: ['admin', 'addon_links'],
    queryFn: async () => (await db().from('addon_links').select('*')).data as AddonLink[],
  })
  const refresh = () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  const visibleCats = (cats.data ?? []).filter((c) => c.is_visible)
  const catIds = (addonId: number) =>
    (links.data ?? [])
      .filter((l) => l.addon_id === addonId && l.category_id)
      .map((l) => l.category_id as number)

  const ed = useRowEditor({
    table: 'addons',
    title: 'Tambahan',
    folder: 'tambahan',
    rows: (addons.data ?? []) as unknown as R[],
    fields: [
      { key: 'name', label: 'Nama', type: 'text', required: true },
      { key: 'price', label: 'Harga (Rp)', type: 'number', required: true },
      { key: 'image_url', label: 'Foto (opsional)', type: 'image' },
      { key: 'is_active', label: 'Aktif', type: 'bool' },
    ],
    extra: (r, set) => {
      const sel = (r._cats as number[] | undefined) ?? []
      return (
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-text">Muncul di kategori</span>
          <div className="flex flex-wrap gap-2">
            {visibleCats.map((c) => {
              const on = sel.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set({ ...r, _cats: on ? sel.filter((x) => x !== c.id) : [...sel, c.id] })
                  }
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-semibold',
                    on
                      ? 'border-2 border-secondary-deep bg-secondary-soft text-secondary-deep'
                      : 'border border-border text-text',
                  )}
                >
                  {c.name}
                </button>
              )
            })}
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Pilih semua kategori bila tambahan ini berlaku untuk semua buket.
          </p>
        </div>
      )
    },
    afterSave: async (id, r) => {
      const sel = (r._cats as number[] | undefined) ?? []
      await db().from('addon_links').delete().eq('addon_id', id).not('category_id', 'is', null)
      if (sel.length)
        await db()
          .from('addon_links')
          .insert(sel.map((c) => ({ addon_id: id, category_id: c })))
    },
  })
  const setActive = async (a: Addon, v: boolean) => {
    await db().from('addons').update({ is_active: v }).eq('id', a.id)
    refresh()
  }

  return (
    <div className="max-w-[960px]">
      <AdminHeader
        title="Tambahan Aksesoris"
        desc="Atur opsi tambahan yang bisa dipilih pelanggan saat memesan buket"
        action={
          <button
            type="button"
            className={aBtn}
            onClick={() => ed.open({ id: 0, price: 0, is_active: true, _cats: [] })}
          >
            <Icon name="add" className="text-[18px]" />
            Tambah
          </button>
        }
      />
      <div className={aCard}>
        {addons.isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : (
          <SortList
            items={addons.data ?? []}
            onReorder={async (ids) => {
              await saveOrder('addons', ids)
              refresh()
            }}
            empty="Belum ada tambahan."
            render={(a, handle) => {
              const ids = catIds(a.id)
              const all = visibleCats.length > 0 && visibleCats.every((c) => ids.includes(c.id))
              const names = all
                ? ['Semua Kategori']
                : (cats.data ?? []).filter((c) => ids.includes(c.id)).map((c) => c.name)
              return (
                <>
                  <span className="hidden lg:contents">{handle}</span>
                  <span
                    className={cn(
                      'flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary-soft text-secondary-deep',
                      !a.is_active && 'opacity-60 grayscale',
                    )}
                  >
                    {a.image_url ? (
                      <img src={a.image_url} alt="" className="size-full object-cover" />
                    ) : (
                      <Icon name="auto_awesome" className="text-[22px]" />
                    )}
                  </span>
                  <span className="w-40 min-w-0 shrink-0">
                    <span
                      className={cn(
                        'block truncate text-sm font-bold',
                        a.is_active ? 'text-text' : 'text-text-muted',
                      )}
                    >
                      {a.name}
                    </span>
                    <span className="text-xs font-bold text-primary">{rupiah(a.price)}</span>
                  </span>
                  <span className="hidden min-w-0 flex-1 flex-wrap justify-center gap-1.5 md:flex">
                    {names.length ? (
                      names.map((n) => (
                        <span
                          key={n}
                          className="rounded-full border border-border px-2.5 py-0.5 text-xs text-text"
                        >
                          {n}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted">Belum dipasang ke kategori</span>
                    )}
                  </span>
                  <span className="flex-1 md:hidden" />
                  <Toggle
                    checked={a.is_active}
                    onChange={(v) => setActive(a, v)}
                    label={`Aktifkan ${a.name}`}
                  />
                  <button
                    type="button"
                    aria-label={`Ubah ${a.name}`}
                    className="flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral hover:text-primary"
                    onClick={() => ed.open({ ...(a as unknown as R), _cats: ids })}
                  >
                    <Icon name="edit" className="text-[18px]" />
                  </button>
                </>
              )
            }}
          />
        )}
      </div>
      {ed.modal}
    </div>
  )
}
