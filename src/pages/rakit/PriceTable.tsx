import { rupiah } from '@/lib/format'
import type { BuilderOption } from '@/lib/types'
import { Icon, Overlay } from '@/components/ui'
import { FINISH_LABEL } from './data'

export function PriceTable({
  options,
  onClose,
}: {
  options: BuilderOption[]
  onClose: () => void
}) {
  const finishes = [...new Set(options.map((o) => o.finish))]
  const stems = [...new Set(options.map((o) => o.stems))].sort((a, b) => a - b)
  return (
    <Overlay onClose={onClose}>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center lg:items-center"
        role="dialog"
        aria-modal="true"
        aria-label="Tabel harga"
      >
        <button
          type="button"
          aria-label="Tutup"
          className="absolute inset-0 animate-fade-in bg-text/40"
          onClick={onClose}
        />
        <div className="relative max-h-[85dvh] w-full max-w-140 animate-slide-up overflow-y-auto rounded-t-xl bg-surface p-lg lg:animate-scale-in lg:rounded-2xl">
          <div className="mb-md flex items-center justify-between">
            <h2 className="font-h3 text-h3 text-text">Tabel harga lengkap</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft"
            >
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>
          <table className="w-full font-body text-body-sm">
            <thead>
              <tr className="border-b border-border text-left text-text-muted">
                <th className="py-sm font-semibold">Tangkai</th>
                {finishes.map((f) => (
                  <th key={f} className="py-sm text-right font-semibold">
                    {FINISH_LABEL[f]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stems.map((s) => (
                <tr key={s} className="border-b border-border last:border-0">
                  <td className="py-sm font-semibold text-text">{s} tangkai</td>
                  {finishes.map((f) => {
                    const o = options.find((x) => x.stems === s && x.finish === f)
                    return (
                      <td key={f} className="py-sm text-right text-text tabular-nums">
                        {o ? rupiah(o.price) : '-'}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Overlay>
  )
}
