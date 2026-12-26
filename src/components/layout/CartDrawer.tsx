import { useEffect, useState } from 'react'
import { useSettings } from '@/lib/api'
import { rupiah, todayISO } from '@/lib/format'
import { cartOrderMessage, waLink } from '@/lib/wa'
import { cartTotal, selectedItems, useCart } from '@/store/cart'
import { Icon, WhatsAppIcon } from '@/components/ui'
import { minOrderDate } from '@/components/ui/OrderFields'
import { CartRow } from './cart/CartRow'
import { DeliveryForm, type DeliveryErrors, type DeliveryValues } from './cart/DeliveryForm'
import { EmptyCart } from './cart/EmptyCart'
import { OrderPreviewDialog } from './cart/OrderPreviewDialog'
import { SelectAllBar } from './cart/SelectAllBar'

const DEFAULT_SLOTS = ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00']

const EMPTY_FORM: DeliveryValues = { name: '', date: '', slot: '', delivery: 'antar' }

function validate(values: DeliveryValues, minDate: string): DeliveryErrors {
  const errors: DeliveryErrors = {}
  if (!values.name.trim()) errors.name = 'Wajib diisi'
  if (!values.date) errors.date = 'Wajib diisi'
  else if (values.date < todayISO(0)) errors.date = 'Tanggal sudah lewat'
  else if (values.date < minDate) errors.date = 'Same-day sudah tutup, pilih besok'
  if (!values.slot) errors.slot = 'Pilih jam kirim'
  return errors
}

/** Laci keranjang: pilih produk yang mau dipesan, isi pengiriman, lalu kirim ke WhatsApp. */
export function CartDrawer() {
  const { items, drawerOpen, openDrawer, selectAll, removeSelected } = useCart()
  const { data: settings } = useSettings()
  const [form, setForm] = useState<DeliveryValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<DeliveryErrors>({})
  const [preview, setPreview] = useState<string | null>(null)

  const chosen = selectedItems(items)
  const total = cartTotal(chosen)
  const minDate = minOrderDate(settings, { ready: true })
  const slots = settings?.delivery_slots ?? DEFAULT_SLOTS
  const close = () => openDrawer(false)

  // kunci scroll halaman + tombol Esc selama laci terbuka
  useEffect(() => {
    if (!drawerOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (preview) setPreview(null)
      else openDrawer(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [drawerOpen, preview, openDrawer])

  if (!drawerOpen) return null

  const updateForm = (patch: Partial<DeliveryValues>) => setForm((f) => ({ ...f, ...patch }))

  const checkout = () => {
    const found = validate(form, minDate)
    setErrors(found)
    if (Object.keys(found).length) return
    setPreview(
      cartOrderMessage(chosen, {
        date: form.date,
        slot: form.slot,
        delivery: form.delivery,
        recipient: form.name,
      }),
    )
  }

  const sendToWhatsApp = () => {
    if (!preview) return
    window.open(waLink(settings?.wa_number, preview), '_blank', 'noopener')
    removeSelected()
    setPreview(null)
    close()
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      <button
        type="button"
        aria-label="Tutup keranjang"
        className="absolute inset-0 animate-fade-in bg-text/40"
        onClick={close}
      />
      <aside className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] animate-slide-up flex-col rounded-t-xl bg-surface shadow-2xl lg:inset-y-0 lg:right-0 lg:left-auto lg:max-h-none lg:w-[440px] lg:animate-slide-in-right lg:rounded-none lg:border-l lg:border-border">
        <span
          className="mx-auto mt-sm h-1 w-10 shrink-0 rounded-full bg-border lg:hidden"
          aria-hidden="true"
        />
        <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-lg py-md">
          <h2 className="font-h3 text-h3 text-text">Keranjang ({items.length})</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup keranjang"
            className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft"
          >
            <Icon name="close" className="text-[22px]" />
          </button>
        </header>

        {items.length === 0 ? (
          <EmptyCart onNavigate={close} />
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-lg overflow-y-auto px-lg py-md">
              <div className="flex flex-col gap-md">
                {items.length > 1 && (
                  <SelectAllBar
                    selectedCount={chosen.length}
                    totalCount={items.length}
                    onToggle={selectAll}
                  />
                )}
                {items.map((item) => (
                  <CartRow key={item.key} item={item} />
                ))}
              </div>

              <DeliveryForm
                values={form}
                errors={errors}
                minDate={minDate}
                slots={slots}
                allowPickup={settings?.allow_pickup !== false}
                onChange={updateForm}
              />

              <div className="flex flex-col gap-xs rounded-2xl border border-border bg-neutral p-md font-body text-body-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Subtotal ({chosen.length} produk)</span>
                  <span className="font-bold text-text tabular-nums">{rupiah(total)}</span>
                </div>
                <p className="text-text-muted">Ongkir: dikonfirmasi admin via WhatsApp</p>
              </div>
            </div>

            <footer className="flex shrink-0 flex-col gap-sm border-t border-border bg-surface px-lg py-md">
              <div className="flex items-baseline justify-between">
                <span className="font-h3 text-body-md font-bold text-text">
                  Total{' '}
                  <span className="font-body text-body-sm font-normal text-text-muted">
                    ({chosen.length} produk)
                  </span>
                </span>
                <span className="font-display text-h2 font-bold text-text tabular-nums">
                  {rupiah(total)}
                </span>
              </div>
              <button
                type="button"
                onClick={checkout}
                disabled={chosen.length === 0}
                className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-primary px-lg py-3 font-body text-body-sm font-semibold text-surface hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <WhatsAppIcon className="size-4" />
                <span>
                  {chosen.length === 0
                    ? 'Pilih produk dulu'
                    : `Checkout ${chosen.length} produk via WhatsApp`}
                </span>
              </button>
              <button
                type="button"
                onClick={close}
                className="text-center font-body text-body-sm font-semibold text-primary underline"
              >
                Lanjut belanja
              </button>
            </footer>
          </>
        )}
      </aside>

      {preview && (
        <OrderPreviewDialog
          message={preview}
          date={form.date}
          slot={form.slot}
          leftoverCount={items.length - chosen.length}
          onSend={sendToWhatsApp}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  )
}
