import { tanggal } from '@/lib/format'
import { Icon, WhatsAppIcon } from '@/components/ui'

/** Pratinjau pesan WhatsApp sebelum dikirim. */
export function OrderPreviewDialog({
  message,
  date,
  slot,
  leftoverCount,
  onSend,
  onClose,
}: {
  message: string
  date: string
  slot: string
  /** jumlah produk yang tidak ikut checkout dan tetap di keranjang */
  leftoverCount: number
  onSend: () => void
  onClose: () => void
}) {
  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center p-md"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="wa-title"
    >
      <button
        type="button"
        aria-label="Tutup"
        className="absolute inset-0 animate-fade-in bg-text/30"
        onClick={onClose}
      />
      <div className="relative flex w-full max-w-[460px] animate-scale-in flex-col gap-md rounded-2xl bg-surface p-lg text-center shadow-2xl">
        <span className="mx-auto flex size-12 animate-[bump_0.6s_var(--ease-soft)_0.15s_both] items-center justify-center rounded-full bg-secondary-soft text-secondary-deep">
          <Icon name="check_circle" className="text-[26px]" />
        </span>
        <h2 id="wa-title" className="font-h3 text-h3 text-text">
          Pesananmu siap dikirim ke WhatsApp
        </h2>
        <div className="flex max-h-[40dvh] flex-col gap-xs overflow-y-auto rounded-xl border border-border bg-neutral p-md text-left font-body text-body-sm text-text-muted">
          <p className="font-semibold text-text">Pratinjau Pesan:</p>
          <p className="whitespace-pre-line">{message}</p>
        </div>
        <button
          type="button"
          onClick={onSend}
          className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-whatsapp py-3 font-body text-body-sm font-bold text-text"
        >
          <WhatsAppIcon className="size-4" />
          <span>Buka WhatsApp</span>
        </button>
        <p className="font-label text-label font-normal text-text-muted">
          Kirim {tanggal(date)}, {slot}.{' '}
          {leftoverCount > 0
            ? `Produk yang dipesan akan dihapus dari keranjang, ${leftoverCount} produk lain tetap tersimpan.`
            : 'Keranjang akan dikosongkan setelah pesan terkirim.'}
        </p>
      </div>
    </div>
  )
}
