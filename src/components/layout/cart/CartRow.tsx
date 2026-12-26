import { useState } from 'react'
import { Link } from 'react-router'
import { cn, rupiah } from '@/lib/format'
import { isSelected, useCart, type CartItem } from '@/store/cart'
import { Icon } from '@/components/ui'

export function CartRow({ item }: { item: CartItem }) {
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const update = useCart((s) => s.update)
  const toggleSelected = useCart((s) => s.toggleSelected)
  const checked = isSelected(item)
  const [editing, setEditing] = useState(false)
  const [card, setCard] = useState(item.cardMessage)
  const meta = [item.option, ...item.addons.map((a) => a.name)].filter(Boolean).join(' · ') || '-'
  return (
    <div
      className={cn(
        'flex gap-sm rounded-2xl border bg-surface p-md transition-colors',
        checked ? 'border-text/60' : 'border-border',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => toggleSelected(item.key)}
        aria-label={`Pilih ${item.name} untuk checkout`}
        className="mt-xs size-5 shrink-0 cursor-pointer rounded border-text-muted/60 text-text focus:ring-0"
      />
      {item.image ? (
        <img
          src={item.image}
          alt=""
          className="size-16 shrink-0 rounded-xl border border-border object-cover lg:size-20"
        />
      ) : (
        <span className="size-16 shrink-0 rounded-xl bg-secondary-soft lg:size-20" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-xs">
        <div className="flex items-start justify-between gap-xs">
          <h3 className="font-body text-body-sm font-bold text-text">
            <Link
              to={item.isRakit ? '/rakit-buket' : `/produk/${item.slug}`}
              onClick={() => useCart.getState().openDrawer(false)}
            >
              {item.name}
            </Link>
          </h3>
          <button
            type="button"
            onClick={() => remove(item.key)}
            aria-label={`Hapus ${item.name}`}
            className="shrink-0 text-text-muted hover:text-danger"
          >
            <Icon name="delete" className="text-[18px]" />
          </button>
        </div>
        <p className="font-label text-label font-normal text-text-muted">{meta}</p>
        {editing ? (
          <div className="flex flex-col gap-xs">
            <textarea
              rows={2}
              maxLength={150}
              value={card}
              onChange={(e) => setCard(e.target.value)}
              autoFocus
              aria-label="Kartu ucapan"
              placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu."
              className="w-full resize-none rounded-lg border border-border bg-surface px-sm py-xs font-body text-label focus:border-primary focus:ring-0"
            />
            <div className="flex items-center justify-between">
              <span className="font-label text-label text-text-muted">{card.length}/150</span>
              <button
                type="button"
                onClick={() => {
                  update(item.key, { cardMessage: card.trim() })
                  setEditing(false)
                }}
                className="font-label text-label text-primary underline"
              >
                Simpan
              </button>
            </div>
          </div>
        ) : item.cardMessage ? (
          <div className="flex items-center justify-between gap-xs rounded-lg bg-secondary-soft/60 px-sm py-xs">
            <span className="truncate font-body text-label text-text">
              Kartu: {item.cardMessage}
            </span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="shrink-0 font-label text-label text-primary underline"
            >
              Ubah
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-xs rounded-lg border border-border bg-neutral px-sm py-xs">
            <span className="font-body text-label text-text-muted">Kartu: (kosong)</span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="shrink-0 font-label text-label text-primary underline"
            >
              Tambah kartu
            </button>
          </div>
        )}
        <div className="flex items-center justify-between pt-xs">
          <div className="inline-flex items-center rounded-full border border-border bg-neutral">
            <button
              type="button"
              onClick={() => setQty(item.key, item.qty - 1)}
              disabled={item.qty <= 1}
              aria-label="Kurangi"
              className="flex size-7 items-center justify-center font-bold text-text disabled:opacity-40"
            >
              −
            </button>
            <span className="px-sm font-label text-label tabular-nums" aria-live="polite">
              {item.qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(item.key, item.qty + 1)}
              aria-label="Tambah"
              className="flex size-7 items-center justify-center font-bold text-text"
            >
              +
            </button>
          </div>
          <span className="font-price text-body-md font-bold text-text tabular-nums">
            {rupiah(item.unitPrice * item.qty)}
          </span>
        </div>
      </div>
    </div>
  )
}
