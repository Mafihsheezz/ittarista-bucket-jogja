import { Link } from 'react-router'
import { wrap } from './layout'

export function CustomCta() {
  return (
    <section data-reveal className={wrap}>
      <div className="flex flex-col gap-md rounded-[28px] bg-secondary-soft p-lg lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:p-xl">
        <div className="flex max-w-[576px] flex-col gap-xs">
          <h2 className="font-h2 text-[24px] font-bold text-text lg:text-h2">Mau buket custom?</h2>
          <p className="font-body text-body-sm text-text lg:text-body-md">
            Atur warna kertas, jenis isi, dan budget sesuai keinginanmu.
            <span className="hidden lg:inline"> Konsultasi gratis lewat WhatsApp.</span>
          </p>
        </div>
        <Link
          to="/rakit-buket?jenis=custom"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90 lg:py-3.5"
        >
          <span className="lg:hidden">Rakit Custom</span>
          <span className="hidden lg:inline">Request Custom</span>
        </Link>
      </div>
    </section>
  )
}
