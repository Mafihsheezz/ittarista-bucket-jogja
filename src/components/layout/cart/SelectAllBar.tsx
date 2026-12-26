/** Baris "Pilih semua" di atas daftar produk keranjang. */
export function SelectAllBar({
  selectedCount,
  totalCount,
  onToggle,
}: {
  selectedCount: number
  totalCount: number
  onToggle: (selectAll: boolean) => void
}) {
  const allSelected = selectedCount === totalCount
  return (
    <label className="flex cursor-pointer items-center justify-between gap-sm rounded-xl bg-neutral px-md py-sm font-body text-body-sm text-text">
      <span className="flex items-center gap-sm">
        <input
          type="checkbox"
          checked={allSelected}
          ref={(el) => {
            if (el) el.indeterminate = selectedCount > 0 && !allSelected
          }}
          onChange={() => onToggle(!allSelected)}
          className="size-5 cursor-pointer rounded border-text-muted/60 text-text focus:ring-0"
        />
        <span className="font-semibold">Pilih semua</span>
      </span>
      <span className="text-text-muted">
        {selectedCount} dari {totalCount} dipilih
      </span>
    </label>
  )
}
