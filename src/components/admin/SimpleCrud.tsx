import { useState, type ReactNode } from 'react'
import { errMsg, uploadImage } from '@/lib/admin'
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
