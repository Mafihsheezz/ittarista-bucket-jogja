import { cn, rupiah } from '@/lib/format'
import type { Addon, BuilderOption } from '@/lib/types'
import { Icon, WhatsAppIcon } from '@/components/ui'
import { FINISH_LABEL, type JENIS } from './data'

type SummaryProps = {
  isCustom: boolean
  jenis: (typeof JENIS)[number]
  summary: string
  option: BuilderOption | null
  addons: Addon[]
  total: number
  budget: string
  onAddToCart: () => void
  onOrderWa: () => void
  onShowPriceTable: () => void
}

/** Ringkasan harga di kanan (desktop): rincian, total, dan tombol pesan. */
export function RakitSummary({
  isCustom,
  jenis: jenisInfo,
  summary,
  option: opt,
  addons: chosen,
  total,
  budget,
  onAddToCart,
  onOrderWa,
  onShowPriceTable,
}: SummaryProps) {
  return (
    <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
      <div className="rounded-2xl border border-border bg-surface p-lg">
        <div className="flex items-center gap-md">
          <img src={jenisInfo.img} alt="" className="size-[80px] rounded-xl object-cover" />
          <div>
            <span className="font-label text-label text-text-muted">Ringkasan Buket</span>
            <p className="font-body text-body-md font-bold text-text">{summary}</p>
          </div>
        </div>
        <ul className="mt-md flex flex-col gap-sm border-y border-border py-md font-body text-body-sm">
          {isCustom ? (
            <li className="flex justify-between">
              <span className="text-text-muted">Budget</span>
              <span className="font-semibold text-text">{budget || '-'}</span>
            </li>
          ) : (
            <>
              <li className="flex justify-between gap-md">
                <span className="text-text-muted">
                  {opt
                    ? `${jenisInfo.name} ${FINISH_LABEL[opt.finish]} (${opt.stems} tangkai)`
                    : 'Pilih jumlah tangkai'}
                </span>
                <span className="font-semibold text-text tabular-nums">
                  {opt ? rupiah(opt.price) : '-'}
                </span>
              </li>
              {chosen.map((a) => (
                <li key={a.id} className="flex justify-between">
                  <span className="text-text-muted">Tambahan: {a.name}</span>
                  <span className="font-semibold text-text tabular-nums">+{rupiah(a.price)}</span>
                </li>
              ))}
            </>
          )}
        </ul>
        <div className="mt-md flex items-baseline justify-between">
          <span className="font-body text-body-lg font-bold text-text">Total</span>
          <span className="font-display text-[30px] font-bold text-text tabular-nums">
            {isCustom ? 'Via WhatsApp' : opt ? rupiah(total) : '—'}
          </span>
        </div>
        <p className="font-body text-body-sm text-text-muted">
          Belum termasuk ongkir, dikonfirmasi admin via WhatsApp
        </p>
        <div className="mt-md flex flex-col gap-sm">
          {!isCustom && (
            <button
              type="button"
              disabled={!opt}
              onClick={onAddToCart}
              className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-secondary-deep py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90 disabled:opacity-50"
            >
              <Icon name="shopping_bag" className="text-[18px]" />
              Tambah ke Keranjang
            </button>
          )}
          <button
            type="button"
            onClick={onOrderWa}
            className="inline-flex w-full items-center justify-center gap-xs rounded-full border border-text bg-surface py-3 font-body text-body-sm font-semibold text-text transition-colors hover:bg-text hover:text-surface"
          >
            <WhatsAppIcon className="size-4" />
            {isCustom ? 'Kirim Request via WhatsApp' : 'Pesan via WhatsApp'}
          </button>
        </div>
        {!isCustom && (
          <button
            type="button"
            onClick={onShowPriceTable}
            className="mt-md w-full text-center font-body text-body-sm font-semibold text-text underline"
          >
            Lihat tabel harga lengkap
          </button>
        )}
      </div>
    </aside>
  )
}

/** Bar harga + tombol yang menempel di bawah layar (HP & tablet). */
export function RakitMobileBar({
  isCustom,
  summary,
  option: opt,
  total,
  onAddToCart,
  onOrderWa,
}: Pick<SummaryProps, 'isCustom' | 'summary' | 'option' | 'total' | 'onAddToCart' | 'onOrderWa'>) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-md pt-sm pb-md backdrop-blur lg:hidden">
      <div className="flex items-end justify-between gap-sm">
        <div className="min-w-0">
          <p className="truncate font-label text-label font-normal text-text">{summary}</p>
          <p className="font-price text-body-lg font-bold text-text">
            {isCustom ? 'Harga via WhatsApp' : `Total ${opt ? rupiah(total) : '—'}`}
          </p>
        </div>
        <span className="shrink-0 pb-1 font-label text-label font-normal text-text-muted">
          Belum termasuk ongkir
        </span>
      </div>
      <div className={cn('mt-xs grid gap-sm', isCustom ? 'grid-cols-1' : 'grid-cols-2')}>
        {!isCustom && (
          <button
            type="button"
            disabled={!opt}
            onClick={onAddToCart}
            className="rounded-full bg-secondary-deep py-2.5 font-body text-body-sm font-semibold text-surface disabled:opacity-50"
          >
            Tambah ke Keranjang
          </button>
        )}
        <button
          type="button"
          onClick={onOrderWa}
          className="inline-flex items-center justify-center gap-xs rounded-full border border-text bg-surface py-2.5 font-body text-body-sm font-semibold text-text"
        >
          <WhatsAppIcon className="size-4" />
          {isCustom ? 'Kirim Request via WhatsApp' : 'Pesan via WhatsApp'}
        </button>
      </div>
    </div>
  )
}
