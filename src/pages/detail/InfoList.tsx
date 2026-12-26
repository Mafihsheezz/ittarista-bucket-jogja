import { useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui'

export function InfoList({ p, mobile }: { p: { description: string | null }; mobile?: boolean }) {
  const [open, setOpen] = useState<number | null>(0)
  const items: { t: string; body: React.ReactNode }[] = [
    {
      t: 'Detail produk',
      body: p.description ? (
        <ul className="flex flex-col gap-xs">
          {(p.description.split(/\n+/).length > 1
            ? p.description.split(/\n+/).slice(1)
            : [p.description]
          ).map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      ) : (
        'Dirangkai handmade di workshop kami. Warna kertas dan pita bisa disesuaikan lewat catatan.'
      ),
    },
    {
      t: mobile ? 'Pengiriman & same-day' : 'Pengiriman',
      body: 'Antar langsung dalam radius 10 km dari Pleret, Bantul, atau ambil sendiri di workshop. Same-day untuk pesanan sebelum 14.00 WIB (produk Ready). Ongkir dikonfirmasi admin.',
    },
    {
      t: mobile ? 'Ketentuan pemesanan' : 'Ketentuan',
      body: (
        <>
          Pesanan diproses setelah pembayaran dikonfirmasi admin. Baca{' '}
          <Link to="/kebijakan" className="text-primary underline">
            Kebijakan Pemesanan
          </Link>
          .
        </>
      ),
    },
  ]
  return (
    <div className="flex flex-col">
      {items.map((it, i) => (
        <div key={it.t} className="border-b border-border">
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between py-md text-left font-body text-body-sm font-semibold text-text lg:py-[18px] lg:text-body-md"
          >
            {it.t}
            <Icon
              name={open === i ? 'expand_less' : 'expand_more'}
              className="text-[22px] text-text-muted"
            />
          </button>
          {open === i && (
            <div className="pb-md font-body text-body-sm text-text-muted lg:pl-md">{it.body}</div>
          )}
        </div>
      ))}
    </div>
  )
}
