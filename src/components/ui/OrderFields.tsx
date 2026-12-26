import { beforeCutoff, cn, todayISO } from '@/lib/format'
import type { StoreSettings } from '@/lib/types'

export interface OrderFieldValues {
  date: string
  slot: string
  delivery: 'antar' | 'ambil'
  card: string
  note: string
  recipient: string
  address: string
}

export const emptyOrder = (): OrderFieldValues => ({
  date: '',
  slot: '',
  delivery: 'antar',
  card: '',
  note: '',
  recipient: '',
  address: '',
})

/** tanggal paling awal yang boleh dipilih */
export function minOrderDate(
  s: StoreSettings | undefined,
  opts: { ready: boolean; preorderDays?: number | null },
) {
  if (opts.preorderDays && opts.preorderDays > 0) return todayISO(opts.preorderDays)
  const sameDay = !!s && opts.ready && !s.queue_full && beforeCutoff(s.cutoff_time)
  return todayISO(sameDay ? 0 : 1)
}

export type OrderErrors = Partial<Record<keyof OrderFieldValues, string>>

export function validateOrder(
  v: OrderFieldValues,
  minDate: string,
  need: { recipient?: boolean } = {},
): OrderErrors {
  const e: OrderErrors = {}
  if (!v.date) e.date = 'Pilih tanggal kirim.'
  else if (v.date < minDate) e.date = 'Tanggal ini sudah tidak bisa dipilih.'
  if (!v.slot) e.slot = 'Pilih jam kirim.'
  if (need.recipient && !v.recipient.trim()) e.recipient = 'Isi nama pemesan.'
  if (need.recipient && v.delivery === 'antar' && !v.address.trim())
    e.address = 'Isi alamat pengiriman.'
  return e
}

export function OrderFields({
  value,
  onChange,
  settings,
  minDate,
  errors = {},
  show = { card: true },
}: {
  value: OrderFieldValues
  onChange: (v: OrderFieldValues) => void
  settings: StoreSettings | undefined
  minDate: string
  errors?: OrderErrors
  show?: { card?: boolean; recipient?: boolean; note?: boolean }
}) {
  const set = <K extends keyof OrderFieldValues>(k: K, val: OrderFieldValues[K]) =>
    onChange({ ...value, [k]: val })
  const slots = settings?.delivery_slots ?? []
  const sameDayOff = minDate > todayISO(0)
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="of-date">
            Tanggal kirim
          </label>
          <input
            id="of-date"
            type="date"
            className={cn('input', errors.date && 'border-danger')}
            min={minDate}
            value={value.date}
            onChange={(e) => set('date', e.target.value)}
          />
          <p className={cn('mt-1 text-xs', errors.date ? 'text-danger' : 'text-muted')}>
            {errors.date ??
              (sameDayOff
                ? 'Same-day tidak tersedia untuk pesanan ini, paling cepat besok.'
                : `Same-day untuk pesanan sebelum ${settings?.cutoff_time?.slice(0, 5) ?? '14.00'} WIB.`)}
          </p>
        </div>
        {settings?.allow_pickup !== false && (
          <div>
            <span className="label">Pengiriman</span>
            <div className="grid grid-cols-2 rounded-full border border-line bg-white p-1">
              {(['antar', 'ambil'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('delivery', d)}
                  aria-pressed={value.delivery === d}
                  className={cn(
                    'rounded-full py-2.5 text-sm font-semibold',
                    value.delivery === d ? 'bg-primary text-white' : 'text-ink',
                  )}
                >
                  {d === 'antar' ? 'Diantar' : 'Ambil sendiri'}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-muted">
              Antar dalam radius {settings?.service_radius_km ?? 10} km, ongkir dikonfirmasi admin.
            </p>
          </div>
        )}
      </div>

      <div>
        <span className="label">Jam kirim</span>
        <div className="flex flex-wrap gap-2">
          {slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => set('slot', s)}
              aria-pressed={value.slot === s}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold',
                value.slot === s
                  ? 'border-accent-deep bg-accent-soft text-accent-deep'
                  : 'border-line bg-white',
              )}
            >
              {s}
            </button>
          ))}
        </div>
        {errors.slot && <p className="mt-1 text-xs text-danger">{errors.slot}</p>}
      </div>

      {show.recipient && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="of-name">
              Nama pemesan
            </label>
            <input
              id="of-name"
              className={cn('input', errors.recipient && 'border-danger')}
              value={value.recipient}
              onChange={(e) => set('recipient', e.target.value)}
              placeholder="Nama kamu"
            />
            {errors.recipient && <p className="mt-1 text-xs text-danger">{errors.recipient}</p>}
          </div>
          {value.delivery === 'antar' && (
            <div>
              <label className="label" htmlFor="of-addr">
                Alamat pengiriman
              </label>
              <input
                id="of-addr"
                className={cn('input', errors.address && 'border-danger')}
                value={value.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Jalan, desa, kecamatan"
              />
              {errors.address && <p className="mt-1 text-xs text-danger">{errors.address}</p>}
            </div>
          )}
        </div>
      )}

      {show.card && (
        <div>
          <div className="flex items-baseline justify-between">
            <label className="label" htmlFor="of-card">
              Kartu ucapan (gratis)
            </label>
            <span className="text-xs text-muted">{value.card.length}/150</span>
          </div>
          <textarea
            id="of-card"
            rows={3}
            maxLength={150}
            className="input resize-none"
            value={value.card}
            onChange={(e) => set('card', e.target.value)}
            placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu."
          />
        </div>
      )}

      {show.note !== false && (
        <div>
          <label className="label" htmlFor="of-note">
            Catatan (opsional)
          </label>
          <input
            id="of-note"
            className="input"
            value={value.note}
            onChange={(e) => set('note', e.target.value)}
            placeholder="Mis. warna wrapping biru muda, pita pink"
          />
        </div>
      )}
    </div>
  )
}
