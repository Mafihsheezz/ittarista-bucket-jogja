const rupiahFmt = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

/** 170000 → "Rp170.000" */
export const rupiah = (n: number) => rupiahFmt.format(n).replace(/\s/g, '')

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const dateFmt = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** "2026-12-26" → "Sabtu, 26 Desember 2026" */
export const tanggal = (iso: string) => (iso ? dateFmt.format(new Date(iso + 'T00:00:00')) : '')

/** tanggal lokal hari ini dalam format YYYY-MM-DD */
export function todayISO(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** apakah pesanan hari ini masih bisa (sebelum jam cut-off, mis. "14:00") */
export function beforeCutoff(cutoff: string) {
  const [h, m] = cutoff.split(':').map(Number)
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes() < h * 60 + (m || 0)
}

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
