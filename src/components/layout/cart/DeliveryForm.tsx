import { cn } from '@/lib/format'
import { OptionButton, Segmented } from '@/components/ui'

export type Delivery = 'antar' | 'ambil'

export interface DeliveryValues {
  name: string
  date: string
  slot: string
  delivery: Delivery
}

export type DeliveryErrors = Partial<Record<'name' | 'date' | 'slot', string>>

const inputClass =
  'w-full rounded-xl border bg-surface px-md py-sm font-body text-body-sm text-text focus:ring-0'

const fieldBorder = (hasError: boolean) =>
  hasError ? 'border-2 border-danger' : 'border-border focus:border-primary'

const labelClass = (hasError: boolean) =>
  cn('font-label text-label', hasError ? 'text-danger' : 'text-text')

function ErrorText({ children }: { children?: string }) {
  if (!children) return null
  return <span className="font-label text-label text-danger">{children}</span>
}

/** Form nama pemesan, tanggal, jam kirim, dan cara pengiriman di keranjang. */
export function DeliveryForm({
  values,
  errors,
  minDate,
  slots,
  allowPickup,
  onChange,
}: {
  values: DeliveryValues
  errors: DeliveryErrors
  minDate: string
  slots: string[]
  allowPickup: boolean
  onChange: (patch: Partial<DeliveryValues>) => void
}) {
  return (
    <div className="flex flex-col gap-sm border-t border-border pt-md">
      <h3 className="font-h3 text-body-md font-bold text-text">Detail pengiriman</h3>

      <div className="flex flex-col gap-xs">
        <label htmlFor="c-nama" className={labelClass(!!errors.name)}>
          Nama pemesan <span className="text-danger">*</span>
        </label>
        <input
          id="c-nama"
          value={values.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          className={cn(inputClass, fieldBorder(!!errors.name))}
        />
        <ErrorText>{errors.name}</ErrorText>
      </div>

      <div className="flex flex-col gap-xs">
        <label htmlFor="c-tgl" className={labelClass(!!errors.date)}>
          Tanggal kirim <span className="text-danger">*</span>
        </label>
        <input
          id="c-tgl"
          type="date"
          min={minDate}
          value={values.date}
          onChange={(e) => onChange({ date: e.target.value })}
          className={cn(inputClass, fieldBorder(!!errors.date))}
        />
        <ErrorText>{errors.date}</ErrorText>
      </div>

      <div className="flex flex-col gap-xs">
        <span className={labelClass(!!errors.slot)}>Jam kirim</span>
        <div className="grid grid-cols-2 gap-xs">
          {slots.map((slot) => (
            <OptionButton
              key={slot}
              active={values.slot === slot}
              onClick={() => onChange({ slot })}
              className="py-xs font-label text-label tabular-nums"
            >
              {slot}
            </OptionButton>
          ))}
        </div>
        <ErrorText>{errors.slot}</ErrorText>
      </div>

      {allowPickup && (
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label text-text">Pengiriman</span>
          <Segmented
            value={values.delivery}
            onChange={(delivery) => onChange({ delivery })}
            options={[
              { value: 'antar', label: 'Diantar' },
              { value: 'ambil', label: 'Ambil sendiri' },
            ]}
          />
        </div>
      )}
    </div>
  )
}
