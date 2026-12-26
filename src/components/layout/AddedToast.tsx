import { useEffect, useState } from 'react'
import { useCart } from '@/store/cart'
import { Icon } from '@/components/ui'

/** notifikasi kecil saat produk ditambah dari kartu */
export function AddedToast() {
  const last = useCart((s) => s.lastAdded)
  const openDrawer = useCart((s) => s.openDrawer)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!last) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 3200)
    return () => clearTimeout(t)
  }, [last])
  if (!show || !last) return null
  return (
    <div
      key={last.at}
      role="status"
      className="fixed inset-x-4 top-[68px] z-50 mx-auto flex max-w-[380px] animate-slide-down items-center gap-sm rounded-lg border border-border bg-surface p-2 pr-3 shadow-[0_12px_32px_rgba(45,49,66,0.16)] lg:top-[92px] lg:right-6 lg:left-auto lg:mx-0"
    >
      {last.image ? (
        <img src={last.image} alt="" className="size-11 shrink-0 rounded-md object-cover" />
      ) : (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary-soft text-secondary-deep">
          <Icon name="check" className="text-[20px]" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-body text-[12px] text-success">Masuk keranjang</p>
        <p className="truncate font-body text-body-sm font-semibold text-text">{last.name}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          setShow(false)
          openDrawer(true)
        }}
        className="press shrink-0 rounded-full bg-primary px-3 py-1.5 font-body text-[12px] font-semibold text-surface"
      >
        Lihat
      </button>
    </div>
  )
}
