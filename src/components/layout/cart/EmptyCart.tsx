import { Link } from 'react-router'
import { Icon } from '@/components/ui'

/** Isi keranjang saat belum ada produk. */
export function EmptyCart({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-md px-xl py-2xl text-center">
      <div className="flex size-24 items-center justify-center rounded-full border-2 border-secondary bg-secondary-soft text-secondary">
        <Icon name="remove_shopping_cart" className="text-[44px]" />
      </div>
      <h3 className="font-h3 text-h3 text-text">Keranjangmu masih kosong</h3>
      <p className="font-body text-body-sm text-text-muted">
        Yuk pilih buket favoritmu atau rakit buket custom sesuai keinginan.
      </p>
      <div className="flex w-full flex-col gap-sm pt-sm">
        <Link
          to="/katalog"
          onClick={onNavigate}
          className="w-full rounded-full bg-primary py-3 text-center font-body text-body-sm font-semibold text-surface"
        >
          Lihat Katalog
        </Link>
        <Link
          to="/rakit-buket"
          onClick={onNavigate}
          className="w-full rounded-full bg-secondary-deep py-3 text-center font-body text-body-sm font-bold text-surface"
        >
          Rakit Buket
        </Link>
      </div>
    </div>
  )
}
