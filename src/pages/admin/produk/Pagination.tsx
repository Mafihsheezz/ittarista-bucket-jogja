import { cn } from '@/lib/format'

/** Keterangan "Menampilkan 1–10 dari 15" dan tombol halaman. */
export function Pagination({
  page,
  pages,
  perPage,
  total,
  onPage,
}: {
  page: number
  pages: number
  perPage: number
  total: number
  onPage: (n: number) => void
}) {
  const first = total ? (page - 1) * perPage + 1 : 0
  const last = Math.min(page * perPage, total)
  const pill = 'rounded-full border border-border px-3 py-1 disabled:opacity-40'
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-text-muted">
      <span>
        Menampilkan {first}–{last} dari {total} produk
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className={pill}
        >
          Sebelumnya
        </button>
        {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPage(n)}
            aria-current={n === page ? 'page' : undefined}
            className={cn(
              'size-7 rounded-full',
              n === page ? 'bg-primary text-surface' : 'border border-border',
            )}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className={pill}
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
