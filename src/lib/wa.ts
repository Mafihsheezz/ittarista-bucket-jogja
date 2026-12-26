/**
 * Template pesan WhatsApp (tanpa kode pesanan, sesuai SRS).
 * Semua pesan berakhir dengan catatan bahwa ongkir dikonfirmasi admin.
 */
import { rupiah, tanggal } from './format'
import type { CartItem } from '@/store/cart'

export const DEFAULT_WA = '6285691696572'

export function waLink(number: string | undefined, text: string) {
  const n = (number || DEFAULT_WA).replace(/[^0-9]/g, '').replace(/^0/, '62')
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

export interface OrderInfo {
  date: string // YYYY-MM-DD
  slot: string
  delivery: 'antar' | 'ambil'
  recipient?: string
  address?: string
  note?: string
}

function infoLines(o: OrderInfo) {
  const lines = [
    `Tanggal: ${o.date ? tanggal(o.date) : '-'}${o.slot ? `, jam ${o.slot}` : ''}`,
    `Pengiriman: ${o.delivery === 'antar' ? 'Diantar' : 'Ambil sendiri di workshop'}`,
  ]
  if (o.delivery === 'antar' && o.address) lines.push(`Alamat: ${o.address}`)
  if (o.note) lines.push(`Catatan: ${o.note}`)
  return lines
}

function itemLines(i: CartItem, n?: number) {
  const head = `${n ? `${n}. ` : ''}${i.name}${i.option ? ` (${i.option})` : ''} x${i.qty} — ${rupiah(i.unitPrice * i.qty)}`
  const out = [head]
  if (i.addons.length) out.push(`   Tambahan: ${i.addons.map((a) => a.name).join(', ')}`)
  if (i.cardMessage.trim()) out.push(`   Kartu ucapan: "${i.cardMessage.trim()}"`)
  if (i.note.trim()) out.push(`   Catatan: ${i.note.trim()}`)
  return out
}

/** Pesan langsung dari Detail Produk / Rakit Buket (satu item). */
const hello = (o: OrderInfo) =>
  `Halo Ittarista, saya ${o.recipient?.trim() ? `${o.recipient.trim()} ` : ''}mau pesan:`

export function singleOrderMessage(item: CartItem, info: OrderInfo, url?: string) {
  return [
    hello(info),
    ...itemLines(item),
    `Total: ${rupiah(item.unitPrice * item.qty)} (belum termasuk ongkir)`,
    '',
    ...infoLines(info),
    ...(url ? ['', `Link produk: ${url}`] : []),
  ].join('\n')
}

/** Checkout keranjang (banyak item). */
export function cartOrderMessage(items: CartItem[], info: OrderInfo) {
  const total = items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
  return [
    hello(info),
    ...items.flatMap((i, idx) => itemLines(i, idx + 1)),
    `Total: ${rupiah(total)} (belum termasuk ongkir)`,
    '',
    ...infoLines(info),
  ].join('\n')
}

/** Rakit Buket → Custom lainnya (harga dikonfirmasi admin). */
export function customRequestMessage(r: {
  kind: string
  budget: string
  date: string
  slot: string
  delivery: 'antar' | 'ambil'
  note: string
  card: string
}) {
  return [
    'Halo Ittarista, saya mau request buket custom:',
    `Jenis buket: ${r.kind || '-'}`,
    `Kisaran budget: ${r.budget || '-'}`,
    ...(r.card.trim() ? [`Kartu ucapan: "${r.card.trim()}"`] : []),
    ...(r.note.trim() ? [`Detail: ${r.note.trim()}`] : []),
    '',
    ...infoLines({ date: r.date, slot: r.slot, delivery: r.delivery }),
    '',
    'Foto referensi saya kirim di chat ini ya.',
  ].join('\n')
}

export function askStockMessage(productName: string, url: string) {
  return `Halo Ittarista, apakah ${productName} masih bisa dipesan?\n${url}`
}

export const generalMessage = 'Halo Ittarista, saya mau tanya-tanya soal buket.'

/** 6285691696572 -> 0856-9169-6572 (untuk ditampilkan) */
export const formatWa = (n?: string) =>
  n ? '0' + n.replace(/^62/, '').replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3') : '0856-9169-6572'
