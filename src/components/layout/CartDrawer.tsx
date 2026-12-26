import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useSettings } from '@/lib/api'
import { cn, rupiah, tanggal, todayISO } from '@/lib/format'
import { cartOrderMessage, waLink } from '@/lib/wa'
import { cartTotal, useCart, type CartItem } from '@/store/cart'
import { Icon, Segmented, WhatsAppIcon } from '@/components/ui'
import { minOrderDate } from '@/components/ui/OrderFields'

const inputCls = 'w-full rounded-xl border bg-surface px-md py-sm font-body text-body-sm text-text focus:ring-0'

function CartRow({ item }: { item: CartItem }) {
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const update = useCart((s) => s.update)
  const [editing, setEditing] = useState(false)
  const [card, setCard] = useState(item.cardMessage)
  const meta = [item.option, ...item.addons.map((a) => a.name)].filter(Boolean).join(' · ') || '-'
  return (
    <div className="flex gap-md rounded-2xl border border-border bg-surface p-md">
      {item.image ? <img src={item.image} alt="" className="size-16 shrink-0 rounded-xl border border-border object-cover lg:size-20" /> : <span className="size-16 shrink-0 rounded-xl bg-secondary-soft lg:size-20" />}
      <div className="flex min-w-0 flex-1 flex-col gap-xs">
        <div className="flex items-start justify-between gap-xs">
          <h3 className="font-body text-body-sm font-bold text-text">
            <Link to={item.isRakit ? '/rakit-buket' : `/produk/${item.slug}`} onClick={() => useCart.getState().openDrawer(false)}>{item.name}</Link>
          </h3>
          <button type="button" onClick={() => remove(item.key)} aria-label={`Hapus ${item.name}`} className="shrink-0 text-text-muted hover:text-danger">
            <Icon name="delete" className="text-[18px]" />
          </button>
        </div>
        <p className="font-label text-label font-normal text-text-muted">{meta}</p>
        {editing ? (
          <div className="flex flex-col gap-xs">
            <textarea rows={2} maxLength={150} value={card} onChange={(e) => setCard(e.target.value)} autoFocus aria-label="Kartu ucapan"
              placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu." className="w-full resize-none rounded-lg border border-border bg-surface px-sm py-xs font-body text-label focus:border-primary focus:ring-0" />
            <div className="flex items-center justify-between">
              <span className="font-label text-label text-text-muted">{card.length}/150</span>
              <button type="button" onClick={() => { update(item.key, { cardMessage: card.trim() }); setEditing(false) }} className="font-label text-label text-primary underline">Simpan</button>
            </div>
          </div>
        ) : item.cardMessage ? (
          <div className="flex items-center justify-between gap-xs rounded-lg bg-secondary-soft/60 px-sm py-xs">
            <span className="truncate font-body text-label text-text">Kartu: {item.cardMessage}</span>
            <button type="button" onClick={() => setEditing(true)} className="shrink-0 font-label text-label text-primary underline">Ubah</button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-xs rounded-lg border border-border bg-neutral px-sm py-xs">
            <span className="font-body text-label text-text-muted">Kartu: (kosong)</span>
            <button type="button" onClick={() => setEditing(true)} className="shrink-0 font-label text-label text-primary underline">Tambah kartu</button>
          </div>
        )}
        <div className="flex items-center justify-between pt-xs">
          <div className="inline-flex items-center rounded-full border border-border bg-neutral">
            <button type="button" onClick={() => setQty(item.key, item.qty - 1)} disabled={item.qty <= 1} aria-label="Kurangi" className="flex size-7 items-center justify-center font-bold text-text disabled:opacity-40">−</button>
            <span className="px-sm font-label text-label tabular-nums" aria-live="polite">{item.qty}</span>
            <button type="button" onClick={() => setQty(item.key, item.qty + 1)} aria-label="Tambah" className="flex size-7 items-center justify-center font-bold text-text">+</button>
          </div>
          <span className="font-price text-body-md font-bold tabular-nums text-primary">{rupiah(item.unitPrice * item.qty)}</span>
        </div>
      </div>
    </div>
  )
}

export function CartDrawer() {
  const { items, drawerOpen, openDrawer, clear } = useCart()
  const { data: s } = useSettings()
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [delivery, setDelivery] = useState<'antar' | 'ambil'>('antar')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState<string | null>(null)
  const count = items.length
  const total = cartTotal(items)
  const minDate = minOrderDate(s, { ready: true })
  const slots = s?.delivery_slots ?? ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00']

  useEffect(() => {
    if (!drawerOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (confirm ? setConfirm(null) : openDrawer(false))
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey) }
  }, [drawerOpen, confirm, openDrawer])

  if (!drawerOpen) return null

  const checkout = () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Wajib diisi'
    if (!date) e.date = 'Wajib diisi'
    else if (date < minDate) e.date = date < todayISO(0) ? 'Tanggal sudah lewat' : 'Same-day sudah tutup, pilih besok'
    if (!slot) e.slot = 'Pilih jam kirim'
    setErrors(e)
    if (Object.keys(e).length) return
    setConfirm(cartOrderMessage(items, { date, slot, delivery, recipient: name }))
  }

  const sendWa = () => {
    if (!confirm) return
    window.open(waLink(s?.wa_number, confirm), '_blank', 'noopener')
    clear(); setConfirm(null); openDrawer(false)
  }

  const errLabel = (k: string) => cn('font-label text-label', errors[k] ? 'text-danger' : 'text-text')

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Keranjang belanja">
      <button type="button" aria-label="Tutup keranjang" className="absolute inset-0 animate-fade-in bg-text/40" onClick={() => openDrawer(false)} />
      <aside className="absolute inset-x-0 bottom-0 flex animate-slide-up lg:animate-slide-in-right max-h-[92dvh] flex-col rounded-t-xl bg-surface shadow-2xl lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[440px] lg:rounded-none lg:border-l lg:border-border">
        <span className="mx-auto mt-sm h-1 w-10 shrink-0 rounded-full bg-border lg:hidden" aria-hidden="true" />
        <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-lg py-md">
          <h2 className="font-h3 text-h3 text-text">Keranjang ({count})</h2>
          <button type="button" onClick={() => openDrawer(false)} aria-label="Tutup keranjang" className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft">
            <Icon name="close" className="text-[22px]" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-md px-xl py-2xl text-center">
            <div className="flex size-24 items-center justify-center rounded-full border-2 border-secondary bg-secondary-soft text-secondary">
              <Icon name="remove_shopping_cart" className="text-[44px]" />
            </div>
            <h3 className="font-h3 text-h3 text-text">Keranjangmu masih kosong</h3>
            <p className="font-body text-body-sm text-text-muted">Yuk pilih buket favoritmu atau rakit buket custom sesuai keinginan.</p>
            <div className="flex w-full flex-col gap-sm pt-sm">
              <Link to="/katalog" onClick={() => openDrawer(false)} className="w-full rounded-full bg-primary py-3 text-center font-body text-body-sm font-semibold text-surface">Lihat Katalog</Link>
              <Link to="/rakit-buket" onClick={() => openDrawer(false)} className="w-full rounded-full bg-secondary-deep py-3 text-center font-body text-body-sm font-bold text-surface">Rakit Buket</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-lg overflow-y-auto px-lg py-md">
              <div className="flex flex-col gap-md">
                {items.map((i) => <CartRow key={i.key} item={i} />)}
              </div>

              <div className="flex flex-col gap-sm border-t border-border pt-md">
                <h3 className="font-h3 text-body-md font-bold text-text">Detail pengiriman</h3>
                <div className="flex flex-col gap-xs">
                  <label htmlFor="c-nama" className={errLabel('name')}>Nama pemesan <span className="text-danger">*</span></label>
                  <input id="c-nama" value={name} onChange={(e) => setName(e.target.value)} placeholder="Masukkan nama lengkap" autoComplete="name"
                    className={cn(inputCls, errors.name ? 'border-2 border-danger' : 'border-border focus:border-primary')} />
                  {errors.name && <span className="font-label text-label text-danger">{errors.name}</span>}
                </div>
                <div className="flex flex-col gap-xs">
                  <label htmlFor="c-tgl" className={errLabel('date')}>Tanggal kirim <span className="text-danger">*</span></label>
                  <input id="c-tgl" type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)}
                    className={cn(inputCls, errors.date ? 'border-2 border-danger' : 'border-border focus:border-primary')} />
                  {errors.date && <span className="font-label text-label text-danger">{errors.date}</span>}
                </div>
                <div className="flex flex-col gap-xs">
                  <span className={errLabel('slot')}>Jam kirim</span>
                  <div className="grid grid-cols-2 gap-xs">
                    {slots.map((t) => (
                      <button key={t} type="button" onClick={() => setSlot(t)} aria-pressed={slot === t}
                        className={cn('rounded-full py-xs font-label text-label tabular-nums', slot === t ? 'border-2 border-secondary bg-secondary-soft text-secondary-deep' : 'border border-border bg-surface')}>
                        {t}
                      </button>
                    ))}
                  </div>
                  {errors.slot && <span className="font-label text-label text-danger">{errors.slot}</span>}
                </div>
                {s?.allow_pickup !== false && (
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label text-text">Pengiriman</span>
                    <Segmented value={delivery} onChange={setDelivery} options={[{ value: 'antar', label: 'Diantar' }, { value: 'ambil', label: 'Ambil sendiri' }]} />
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-xs rounded-2xl border border-border bg-neutral p-md font-body text-body-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Subtotal</span>
                  <span className="font-bold tabular-nums text-text">{rupiah(total)}</span>
                </div>
                <p className="text-text-muted">Ongkir: dikonfirmasi admin via WhatsApp</p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-sm border-t border-border bg-surface px-lg py-md">
              <div className="flex items-baseline justify-between">
                <span className="font-h3 text-body-md font-bold text-text">Total</span>
                <span className="font-display text-h2 font-bold tabular-nums text-primary">{rupiah(total)}</span>
              </div>
              <button type="button" onClick={checkout} className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-primary px-lg py-3 font-body text-body-sm font-semibold text-surface hover:brightness-95">
                <WhatsAppIcon className="size-4" /><span>Checkout via WhatsApp</span>
              </button>
              <button type="button" onClick={() => openDrawer(false)} className="text-center font-body text-body-sm font-semibold text-primary underline">Lanjut belanja</button>
            </div>
          </>
        )}
      </aside>

      {confirm && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-md" role="alertdialog" aria-modal="true" aria-labelledby="wa-title">
          <button type="button" aria-label="Tutup" className="absolute inset-0 animate-fade-in bg-text/30" onClick={() => setConfirm(null)} />
          <div className="relative flex w-full max-w-[460px] animate-scale-in flex-col gap-md rounded-2xl bg-surface p-lg text-center shadow-2xl">
            <span className="mx-auto flex size-12 animate-[bump_0.6s_var(--ease-soft)_0.15s_both] items-center justify-center rounded-full bg-secondary-soft text-secondary-deep"><Icon name="check_circle" className="text-[26px]" /></span>
            <h2 id="wa-title" className="font-h3 text-h3 text-text">Pesananmu siap dikirim ke WhatsApp</h2>
            <div className="flex max-h-[40dvh] flex-col gap-xs overflow-y-auto rounded-xl border border-border bg-neutral p-md text-left font-body text-body-sm text-text-muted">
              <p className="font-semibold text-text">Pratinjau Pesan:</p>
              <p className="whitespace-pre-line">{confirm}</p>
            </div>
            <button type="button" onClick={sendWa} className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-whatsapp py-3 font-body text-body-sm font-bold text-text">
              <WhatsAppIcon className="size-4" /><span>Buka WhatsApp</span>
            </button>
            <p className="font-label text-label font-normal text-text-muted">Keranjang akan dikosongkan setelah pesan terkirim. Kirim {tanggal(date)}, {slot}.</p>
          </div>
        </div>
      )}
    </div>
  )
}
