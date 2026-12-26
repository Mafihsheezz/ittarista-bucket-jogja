import { useState, type ReactNode } from 'react'
import { errMsg, uploadImage, useTable } from '@/lib/admin'
import { cn } from '@/lib/format'
import { Icon, Spinner } from '@/components/ui'

/* gaya bersama halaman admin (mengikuti desain) */
export const aBtn =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-surface transition hover:opacity-90 disabled:opacity-50'
export const aBtnOutline =
  'inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text transition hover:border-primary hover:text-primary disabled:opacity-50'
export const aCard = 'rounded-2xl border border-border bg-surface'
export const aInput =
  'w-full rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0'
export const aArea =
  'w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text placeholder:text-text-muted/70 focus:border-primary focus:ring-0'
export const aLabel = 'mb-1.5 block text-sm font-semibold text-text'
export const aTh =
  'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-text-muted'

export interface FieldDef {
  key: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'image' | 'datetime'
  options?: { value: string | number; label: string }[]
  required?: boolean
  help?: string
  /** kolom path storage untuk field image (dipakai saat hapus) */
  pathKey?: string
}

type Row = Record<string, unknown> & { id: number }

export function AdminHeader({
  title,
  desc,
  action,
}: {
  title: string
  desc?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-[26px] font-bold tracking-tight text-text">{title}</h2>
        {desc && <p className="mt-0.5 text-sm text-text-muted">{desc}</p>}
      </div>
      {action}
    </div>
  )
}

export function ConfirmButton({
  onConfirm,
  label = 'Hapus',
  question,
  asText,
}: {
  onConfirm: () => void
  label?: string
  question: string
  asText?: boolean
}) {
  const [ask, setAsk] = useState(false)
  if (!ask && asText)
    return (
      <button
        type="button"
        onClick={() => setAsk(true)}
        className="text-sm font-semibold text-secondary-deep hover:underline"
      >
        {label}
      </button>
    )
  if (!ask)
    return (
      <button
        type="button"
        aria-label={label}
        onClick={() => setAsk(true)}
        className="p-2 text-text-muted hover:text-danger"
      >
        <Icon name="delete" className="text-[18px]" />
      </button>
    )
  return (
    <span className="flex items-center gap-2 text-xs">
      <span className="text-danger">{question}</span>
      <button
        type="button"
        className="rounded-full bg-danger px-3 py-1 font-semibold text-white"
        onClick={() => {
          setAsk(false)
          onConfirm()
        }}
      >
        Ya, hapus
      </button>
      <button type="button" className="font-semibold" onClick={() => setAsk(false)}>
        Batal
      </button>
    </span>
  )
}

export function FieldInput({
  f,
  value,
  onChange,
  folder,
  onPath,
}: {
  f: FieldDef
  value: unknown
  onChange: (v: unknown) => void
  folder: string
  onPath?: (p: string) => void
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const id = `f-${f.key}`
  if (f.type === 'bool') {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-text">
        {f.label}
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className="relative h-6 w-11 shrink-0 rounded-full bg-border transition peer-checked:bg-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface after:shadow after:transition peer-checked:after:translate-x-5"
          aria-hidden="true"
        />
      </label>
    )
  }
  return (
    <div>
      <label className={aLabel} htmlFor={id}>
        {f.label}
        {f.required && <span className="text-danger"> *</span>}
      </label>
      {f.type === 'textarea' ? (
        <textarea
          id={id}
          rows={4}
          className={aArea}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : f.type === 'select' ? (
        <select
          id={id}
          className={aInput}
          value={(value as string) ?? ''}
          onChange={(e) =>
            onChange(
              e.target.value === ''
                ? null
                : isNaN(Number(e.target.value))
                  ? e.target.value
                  : Number(e.target.value),
            )
          }
        >
          <option value="">—</option>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === 'image' ? (
        <div className="flex items-center gap-3">
          {value ? (
            <img
              src={value as string}
              alt=""
              className="size-20 rounded-xl border border-border object-cover"
            />
          ) : (
            <div className="grid size-20 place-items-center rounded-xl border border-dashed border-border bg-neutral text-xs text-text-muted">
              <Icon name="image" className="text-[24px]" />
            </div>
          )}
          <label className={cn(aBtnOutline, 'cursor-pointer')}>
            {busy ? (
              <Spinner className="size-4" />
            ) : (
              <Icon name="cloud_upload" className="text-[18px]" />
            )}{' '}
            {value ? 'Ganti foto' : 'Unggah foto'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setBusy(true)
                setErr('')
                try {
                  const r = await uploadImage(file, folder)
                  onChange(r.url)
                  onPath?.(r.path)
                } catch (x) {
                  setErr(errMsg(x))
                } finally {
                  setBusy(false)
                }
              }}
            />
          </label>
          {!!value && (
            <button type="button" className="text-sm text-danger" onClick={() => onChange(null)}>
              Hapus
            </button>
          )}
        </div>
      ) : (
        <input
          id={id}
          className={aInput}
          type={f.type === 'number' ? 'number' : f.type === 'datetime' ? 'datetime-local' : 'text'}
          value={
            f.type === 'datetime'
              ? ((value as string) ?? '').slice(0, 16)
              : ((value as string | number) ?? '')
          }
          onChange={(e) =>
            onChange(
              f.type === 'number'
                ? e.target.value === ''
                  ? null
                  : Number(e.target.value)
                : f.type === 'datetime'
                  ? e.target.value
                    ? new Date(e.target.value).toISOString()
                    : null
                  : e.target.value,
            )
          }
        />
      )}
      {(err || f.help) && (
        <p className={cn('mt-1 text-xs', err ? 'text-danger' : 'text-text-muted')}>
          {err || f.help}
        </p>
      )}
    </div>
  )
}

export default function SimpleCrud({
  table,
  title,
  desc,
  fields,
  columns,
  defaults = {},
  folder,
  transform,
  validate,
  render,
  order,
}: {
  table: string
  title: string
  desc?: string
  fields: FieldDef[]
  columns: { key: string; label: string; render?: (r: Row) => ReactNode }[]
  defaults?: Record<string, unknown>
  folder?: string
  transform?: (r: Row) => Row
  validate?: (r: Row, all: Row[]) => string | null
  render?: (r: Row) => ReactNode
  order?: string
}) {
  const { list, save, remove } = useTable<Row>(table, order)
  const [edit, setEdit] = useState<Row | null>(null)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!edit) return
    const missing = fields.find(
      (f) =>
        f.required && (edit[f.key] === undefined || edit[f.key] === null || edit[f.key] === ''),
    )
    if (missing) {
      setError(`${missing.label} wajib diisi.`)
      return
    }
    const row = transform ? transform(edit) : edit
    const v = validate?.(row, list.data ?? [])
    if (v) {
      setError(v)
      return
    }
    try {
      await save.mutateAsync(row)
      setEdit(null)
      setError('')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  return (
    <div>
      <AdminHeader
        title={title}
        desc={desc}
        action={
          <button
            type="button"
            className={aBtn}
            onClick={() => {
              setEdit({ id: 0, ...defaults } as Row)
              setError('')
            }}
          >
            <Icon name="add" className="text-[18px]" /> Tambah
          </button>
        }
      />
      <div className={cn(aCard, 'overflow-x-auto')}>
        {list.isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : list.error ? (
          <p className="p-6 text-danger">{errMsg(list.error)}</p>
        ) : !list.data?.length ? (
          <p className="p-8 text-center text-sm text-text-muted">
            Belum ada data. Klik Tambah untuk mulai.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className={aTh}>
                    {c.label}
                  </th>
                ))}
                <th className={cn(aTh, 'w-28 text-right')}>Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.data.map((r) => (
                <tr key={r.id}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 align-middle">
                      {c.render ? c.render(r) : String(r[c.key] ?? '—')}
                    </td>
                  ))}
                  <td className="px-2 py-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      aria-label="Ubah"
                      className="p-2 text-text-muted hover:text-primary"
                      onClick={() => {
                        setEdit({ ...r })
                        setError('')
                      }}
                    >
                      <Icon name="edit" className="text-[18px]" />
                    </button>
                    <ConfirmButton question="Hapus data ini?" onConfirm={() => remove.mutate(r)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {remove.error && <p className="p-3 text-sm text-danger">{errMsg(remove.error)}</p>}
      </div>
      {render && list.data && <div className="mt-4">{list.data.map(render)}</div>}

      {edit && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-text/40 md:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={edit.id ? `Ubah ${title}` : `Tambah ${title}`}
        >
          <div className="max-h-[92vh] w-full max-w-[512px] overflow-y-auto rounded-t-2xl bg-surface md:rounded-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-bold text-text">
                {edit.id ? 'Ubah' : 'Tambah'} {title}
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEdit(null)}
                className="flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="flex flex-col gap-4 p-6">
              {fields.map((f) => (
                <FieldInput
                  key={f.key}
                  f={f}
                  value={edit[f.key]}
                  folder={folder ?? table}
                  onChange={(v) => setEdit((e) => (e ? { ...e, [f.key]: v } : e))}
                  onPath={
                    f.pathKey
                      ? (p) => setEdit((e) => (e ? { ...e, [f.pathKey!]: p } : e))
                      : undefined
                  }
                />
              ))}
              {error && <p className="text-sm text-danger">{error}</p>}
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button type="button" className={aBtnOutline} onClick={() => setEdit(null)}>
                Batal
              </button>
              <button type="button" className={aBtn} disabled={save.isPending} onClick={submit}>
                {save.isPending ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
