import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db, errMsg, removeFiles, uploadImage } from '@/lib/admin'
import { cn } from '@/lib/format'
import type { GalleryItem, Occasion } from '@/lib/types'
import { aBtn } from '@/components/admin/SimpleCrud'
import { HeaderAction, Modal, pillTone, useToast } from '@/components/admin/kit'
import { Icon, Spinner } from '@/components/ui'

export default function GaleriAdmin() {
  const qc = useQueryClient()
  const key = ['admin', 'gallery_items']
  const items = useQuery({
    queryKey: key,
    queryFn: async () =>
      (
        await db()
          .from('gallery_items')
          .select('*')
          .order('sort_order')
          .order('created_at', { ascending: false })
      ).data as GalleryItem[],
  })
  const occs = useQuery({
    queryKey: ['admin', 'occasions'],
    queryFn: async () =>
      (await db().from('occasions').select('*').order('sort_order')).data as Occasion[],
  })
  const [sel, setSel] = useState<number[]>([])
  const [ask, setAsk] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const toast = useToast()
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key })
    qc.invalidateQueries({ queryKey: ['gallery'] })
  }

  const upload = async (files: FileList) => {
    setError('')
    let n = 0
    for (const f of Array.from(files)) {
      setProgress(`Mengunggah ${++n} dari ${files.length}…`)
      try {
        const { url, path } = await uploadImage(f, 'galeri')
        const { error: dbError } = await db().from('gallery_items').insert({ image_url: url, path })
        if (dbError) throw new Error(dbError.message)
      } catch (e) {
        setError(`${f.name}: ${errMsg(e)}`)
      }
    }
    setProgress('')
    refresh()
    toast.show(`${n} foto diunggah. Pilih momen di bawah fotonya.`)
  }
  const update = async (id: number, patch: Partial<GalleryItem>) => {
    await db().from('gallery_items').update(patch).eq('id', id)
    refresh()
  }
  const removeSelected = async () => {
    const rows = (items.data ?? []).filter((g) => sel.includes(g.id))
    await db().from('gallery_items').delete().in('id', sel)
    await removeFiles(rows.map((g) => g.path))
    setSel([])
    setAsk(false)
    refresh()
    toast.show(`${rows.length} foto dihapus`)
  }
  const toggle = (id: number) =>
    setSel((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]))

  return (
    <div>
      <HeaderAction>
        {sel.length > 0 && (
          <button
            type="button"
            onClick={() => setAsk(true)}
            className="inline-flex items-center rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-surface hover:opacity-90"
          >
            Hapus ({sel.length} dipilih)
          </button>
        )}
        <label className={cn(aBtn, 'cursor-pointer')}>
          <Icon name="upload" className="text-[18px]" />
          Unggah Foto
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => e.target.files && upload(e.target.files)}
          />
        </label>
      </HeaderAction>

      {progress && (
        <p className="mb-4 flex items-center gap-2 text-sm text-text">
          <Spinner className="size-4" />
          {progress}
        </p>
      )}
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}
      {items.isLoading ? (
        <div className="grid place-items-center py-12">
          <Spinner />
        </div>
      ) : !items.data?.length ? (
        <p className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-text-muted">
          Belum ada foto. Klik Unggah Foto di kanan atas. Foto otomatis dikompres ke WebP.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.data.map((g) => {
            const on = sel.includes(g.id)
            return (
              <div
                key={g.id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-surface',
                  on ? 'border-primary ring-1 ring-primary' : 'border-border',
                  !g.is_visible && 'opacity-60',
                )}
              >
                <button
                  type="button"
                  onClick={() => toggle(g.id)}
                  aria-pressed={on}
                  aria-label={on ? 'Batal pilih foto' : 'Pilih foto'}
                  className="relative block w-full"
                >
                  <img
                    src={g.image_url}
                    alt={g.caption ?? ''}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span
                    className={cn(
                      'absolute top-3 left-3 flex size-5 items-center justify-center rounded-md border-2',
                      on
                        ? 'border-primary bg-primary text-surface'
                        : 'border-surface bg-surface/80',
                    )}
                  >
                    {on && <Icon name="check" className="text-[14px]" />}
                  </span>
                </button>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <label className="relative">
                    <span className="sr-only">Momen</span>
                    <select
                      value={g.occasion_id ?? ''}
                      onChange={(e) =>
                        update(g.id, {
                          occasion_id: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className={cn(
                        'appearance-none rounded-full border-0 bg-none py-0.5 pr-6 pl-2.5 text-xs font-semibold focus:ring-1 focus:ring-primary',
                        pillTone(g.occasion_id),
                      )}
                    >
                      <option value="">Lainnya</option>
                      {occs.data?.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    <Icon
                      name="expand_more"
                      className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-[14px] opacity-60"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => update(g.id, { is_visible: !g.is_visible })}
                    aria-label={g.is_visible ? 'Sembunyikan foto' : 'Tampilkan foto'}
                    title={g.is_visible ? 'Tampil' : 'Disembunyikan'}
                    className="flex size-7 items-center justify-center rounded-full text-text-muted hover:bg-neutral hover:text-primary"
                  >
                    <Icon
                      name={g.is_visible ? 'visibility' : 'visibility_off'}
                      className="text-[16px]"
                    />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {ask && (
        <Modal
          title="Hapus foto?"
          onClose={() => setAsk(false)}
          footer={
            <>
              <button type="button" className="btn-outline" onClick={() => setAsk(false)}>
                Batal
              </button>
              <button
                type="button"
                className="inline-flex items-center rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-surface"
                onClick={removeSelected}
              >
                Hapus {sel.length} foto
              </button>
            </>
          }
        >
          <p className="text-sm text-text-muted">
            {sel.length} foto akan dihapus dari galeri dan penyimpanan. Tindakan ini tidak bisa
            dibatalkan.
          </p>
        </Modal>
      )}
      {toast.node}
    </div>
  )
}
