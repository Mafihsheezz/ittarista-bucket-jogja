import { Link } from 'react-router'
import { Icon } from '@/components/ui'

/** Kartu "Rakit Buket" di tengah grid katalog */
export function RakitCard() {
  return (
    <article data-reveal className="flex h-full flex-col gap-sm">
      <Link
        to="/rakit-buket"
        className="group/img relative block aspect-square overflow-hidden rounded-[20px] bg-secondary-soft lg:rounded-xl"
      >
        <img
          src="/demo/rakit-teaser.webp"
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-md bg-primary px-sm py-xs font-label text-label text-surface lg:top-md lg:left-md">
          Rakit Buket
        </span>
      </Link>
      <div className="flex items-end justify-between gap-sm pt-xs lg:hidden">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex items-center gap-xs font-label text-label text-text">
            <span className="size-2 rounded-full bg-primary" />
            Custom
          </span>
          <h3 className="line-clamp-2 min-h-[2lh] font-body text-body-sm font-semibold text-text">
            <Link to="/rakit-buket">Rakit Buket Sesukamu</Link>
          </h3>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-surface px-sm py-1">
            <span className="size-1.5 rounded-full border border-border bg-neutral" />
            <span className="font-price text-body-sm font-bold text-primary">Mulai Rp35rb</span>
          </span>
        </div>
        <Link
          to="/rakit-buket"
          aria-label="Mulai rakit buket"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-surface"
        >
          <Icon name="tune" className="text-[16px]" />
        </Link>
      </div>
      <div className="hidden flex-1 flex-col lg:flex">
        <h3 className="line-clamp-2 pt-xs font-body text-body-md font-semibold text-text">
          <Link to="/rakit-buket" className="hover:text-primary">
            Rakit Buket Sesukamu
          </Link>
        </h3>
        <span className="mt-1 font-price text-[17px] font-bold text-primary">Mulai Rp35.000</span>
        <span className="mt-1 min-h-5 font-body text-body-sm text-text-muted">
          Pilih isi & warna
        </span>
        <div className="mt-auto flex items-center gap-sm pt-md">
          <Link
            to="/rakit-buket"
            className="press inline-flex h-10 flex-1 items-center justify-center rounded-full border border-primary font-body text-body-sm font-semibold text-primary hover:bg-primary-soft"
          >
            Detail
          </Link>
          <Link
            to="/rakit-buket"
            aria-label="Mulai rakit buket"
            className="press inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-deep text-surface"
          >
            <Icon name="add_shopping_cart" className="text-[18px]" />
          </Link>
        </div>
      </div>
    </article>
  )
}
