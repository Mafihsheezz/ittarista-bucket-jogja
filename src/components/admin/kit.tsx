import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/format'
import { db, errMsg, removeFiles } from '@/lib/admin'
import { useQueryClient } from '@tanstack/react-query'
import { ConfirmButton, FieldInput, aBtn, aBtnOutline, type FieldDef } from './SimpleCrud'
import { Icon } from '@/components/ui'

/* ---------- tombol di bilah atas (kanan) ---------- */
export const HeaderSlot = createContext<{ el: HTMLElement | null; mark: (d: 1 | -1) => void }>({
  el: null,
  mark: () => {},
})
/** Menaruh tombol aksi di bilah judul atas (menggantikan nama admin), seperti desain Galeri/FAQ/Konten Beranda. */
export function HeaderAction({ children }: { children: ReactNode }) {
  const { el, mark } = useContext(HeaderSlot)
  useEffect(() => {
    mark(1)
    return () => mark(-1)
  }, [mark])
  return el ? createPortal(children, el) : null
}

/* ---------- toggle ---------- */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50',
        checked ? 'bg-primary' : 'bg-border',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow transition',
          checked && 'translate-x-5',
        )}
      />
    </button>
  )
}

/* ---------- modal ---------- */
export function Modal({
  title,
  onClose,
  onSubmit,
  children,
  footer,
  wide,
}: {
  title: string
  onClose: () => void
  /** Kalau diisi, isi modal jadi <form>: Enter di kolom isian langsung menyimpan. */
  onSubmit?: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-text/40 md:items-center md:p-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button type="button" aria-label="Tutup" className="absolute inset-0" onClick={onClose} />
      <div
        className={cn(
          'relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface md:rounded-2xl',
          wide ? 'max-w-[640px]' : 'max-w-[512px]',
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-6 py-4">
          <h2 className="text-lg font-bold text-text">{title}</h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>
        {onSubmit ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              onSubmit()
            }}
          >
            <ModalBody footer={footer}>{children}</ModalBody>
          </form>
        ) : (
          <ModalBody footer={footer}>{children}</ModalBody>
        )}
      </div>
    </div>
  )
}

function ModalBody({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <>
      <div className="flex flex-col gap-4 px-6 py-5">{children}</div>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-6 py-4">
          {footer}
        </div>
      )}
    </>
  )
}

/* ---------- toast ---------- */
export function useToast() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const t = useRef<number | undefined>(undefined)
  const show = (text: string, ok = true) => {
    setMsg({ ok, text })
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setMsg(null), 3200)
  }
  const node = msg && (
    <div
      role="status"
      className="fixed right-6 bottom-6 z-[60] flex items-center gap-2.5 rounded-full bg-text px-5 py-3 text-sm font-semibold text-surface shadow-lg"
    >
      <Icon
        name={msg.ok ? 'check_circle' : 'error'}
        className={cn('text-[18px]', msg.ok ? 'text-success' : 'text-secondary')}
      />
      {msg.text}
    </div>
  )
  return { show, node }
}

/* ---------- daftar yang bisa diurutkan dengan seret ---------- */
export function SortList<T extends { id: number }>({
  items,
  onReorder,
  render,
  empty = 'Belum ada data.',
}: {
  items: T[]
  onReorder: (ids: number[]) => void
  render: (item: T, handle: ReactNode) => ReactNode
  empty?: string
}) {
  const [drag, setDrag] = useState<number | null>(null)
  const [order, setOrder] = useState<number[]>(items.map((i) => i.id))
  useEffect(() => {
    setOrder(items.map((i) => i.id))
  }, [items])
  const byId = new Map(items.map((i) => [i.id, i]))
  const rows = order.map((id) => byId.get(id)).filter(Boolean) as T[]
  const move = (id: number, dir: -1 | 1) => {
    const i = order.indexOf(id)
    const j = i + dir
    if (j < 0 || j >= order.length) return
    const n = [...order]
    ;[n[i], n[j]] = [n[j], n[i]]
    setOrder(n)
    onReorder(n)
  }
  if (!rows.length) return <p className="p-8 text-center text-sm text-text-muted">{empty}</p>
  return (
    <ul className="divide-y divide-border">
      {rows.map((it) => (
        <li
          key={it.id}
          draggable
          onDragStart={() => setDrag(it.id)}
          onDragEnd={() => {
            if (drag !== null) onReorder(order)
            setDrag(null)
          }}
          onDragOver={(e) => {
            e.preventDefault()
            if (drag === null || drag === it.id) return
            const n = order.filter((x) => x !== drag)
            n.splice(
              n.indexOf(it.id) + (order.indexOf(drag) < order.indexOf(it.id) ? 1 : 0),
              0,
              drag,
            )
            setOrder(n)
          }}
          className={cn(
            'flex items-center gap-4 px-4 py-3.5 lg:px-5',
            drag === it.id && 'bg-primary-soft/40',
          )}
        >
          {render(
            it,
            <MoveButtons
              isFirst={order[0] === it.id}
              isLast={order[order.length - 1] === it.id}
              onUp={() => move(it.id, -1)}
              onDown={() => move(it.id, 1)}
            />,
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * Panah naik/turun yang selalu terlihat. Seret-lepas hanya jalan dengan mouse,
 * jadi di HP urutan diubah lewat tombol ini.
 */
function MoveButtons({
  isFirst,
  isLast,
  onUp,
  onDown,
}: {
  isFirst: boolean
  isLast: boolean
  onUp: () => void
  onDown: () => void
}) {
  const arrow =
    'grid size-7 place-items-center rounded-md text-text-muted hover:bg-primary-soft hover:text-primary disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <span className="flex shrink-0 flex-col" title="Seret atau pakai panah untuk mengubah urutan">
      <button
        type="button"
        className={arrow}
        onClick={onUp}
        disabled={isFirst}
        aria-label="Naikkan"
      >
        <Icon name="expand_less" className="text-[20px]" />
      </button>
      <button
        type="button"
        className={arrow}
        onClick={onDown}
        disabled={isLast}
        aria-label="Turunkan"
      >
        <Icon name="expand_more" className="text-[20px]" />
      </button>
    </span>
  )
}

/** simpan urutan baru ke kolom sort_order */
export async function saveOrder(table: string, ids: number[]) {
  await Promise.all(
    ids.map((id, i) =>
      db()
        .from(table)
        .update({ sort_order: i + 1 })
        .eq('id', id),
    ),
  )
}

/** warna pil kategori/momen, bergiliran */
const PILLS = [
  'bg-secondary-soft text-secondary-deep',
  'bg-primary-soft text-primary',
  'border border-border bg-surface text-text',
]
export const pillTone = (key: string | number | null | undefined) => {
  if (key === null || key === undefined || key === '') return PILLS[2]
  const n = typeof key === 'number' ? key : [...key].reduce((a, c) => a + c.charCodeAt(0), 0)
  return PILLS[n % PILLS.length]
}
export function Pill({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        tone ?? PILLS[2],
      )}
    >
      {children}
    </span>
  )
}

/* ---------- editor baris (modal dengan field) ---------- */

type Row = Record<string, unknown> & { id: number }

export function useRowEditor({
  table,
  title,
  fields,
  folder = table,
  transform,
  validate,
  rows,
  extra,
  afterSave,
}: {
  table: string
  title: string
  fields: FieldDef[]
  folder?: string
  rows: Row[]
  transform?: (r: Row) => Row
  validate?: (r: Row, all: Row[]) => string | null
  /** isi tambahan di modal (mis. pilihan kategori) */
  extra?: (r: Row, set: (r: Row) => void) => ReactNode
  afterSave?: (id: number, r: Row) => Promise<void>
}) {
  const qc = useQueryClient()
  const [edit, setEdit] = useState<Row | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const refresh = () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  const save = async () => {
    if (!edit) return
    const miss = fields.find(
      (f) =>
        f.required && (edit[f.key] === undefined || edit[f.key] === null || edit[f.key] === ''),
    )
    if (miss) {
      setError(`${miss.label} wajib diisi.`)
      return
    }
    const row = transform ? transform(edit) : edit
    const v = validate?.(row, rows)
    if (v) {
      setError(v)
      return
    }
    setBusy(true)
    setError('')
    try {
      const { id, ...rest } = row
      const keep = Object.fromEntries(Object.entries(rest).filter(([k]) => !k.startsWith('_')))
      let newId = id
      if (id) {
        const { error: dbError } = await db().from(table).update(keep).eq('id', id)
        if (dbError) throw new Error(dbError.message)
      } else {
        const { data, error: dbError } = await db()
          .from(table)
          .insert({ ...keep, sort_order: rows.length + 1 })
          .select('id')
          .single()
        if (dbError) throw new Error(dbError.message)
        newId = (data as { id: number }).id
      }
      await afterSave?.(newId, row)
      setEdit(null)
      refresh()
    } catch (e) {
      setError(errMsg(e))
    } finally {
      setBusy(false)
    }
  }
  const remove = async () => {
    if (!edit?.id) return
    const { error: dbError } = await db().from(table).delete().eq('id', edit.id)
    if (dbError) {
      setError(dbError.message)
      return
    }
    await removeFiles([edit.path as string | undefined])
    setEdit(null)
    refresh()
  }
  const modal = edit && (
    <Modal
      title={`${edit.id ? 'Ubah' : 'Tambah'} ${title}`}
      onClose={() => setEdit(null)}
      onSubmit={save}
      footer={
        <>
          {!!edit.id && (
            <span className="mr-auto">
              <ConfirmButton
                asText
                label={`Hapus ${title.toLowerCase()}`}
                question="Yakin hapus?"
                onConfirm={remove}
              />
            </span>
          )}
          <button type="button" className={aBtnOutline} onClick={() => setEdit(null)}>
            Batal
          </button>
          <button type="submit" className={aBtn} disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </>
      }
    >
      {fields.map((f) => (
        <FieldInput
          key={f.key}
          f={f}
          value={edit[f.key]}
          folder={folder}
          onChange={(v) => setEdit({ ...edit, [f.key]: v })}
          onPath={
            f.pathKey ? (p) => setEdit((e) => (e ? { ...e, [f.pathKey!]: p } : e)) : undefined
          }
        />
      ))}
      {extra?.(edit, setEdit)}
      {error && <p className="text-sm text-danger">{error}</p>}
    </Modal>
  )
  return {
    open: (r: Row) => {
      setEdit({ ...r })
      setError('')
    },
    modal,
    refresh,
  }
}
