import { Link } from 'react-router'
import { Icon } from '@/components/ui'

export function CustomBand() {
  return (
    <>
      <div className="col-span-2 flex flex-col justify-center gap-sm rounded-[24px] bg-secondary-soft p-lg md:col-span-1 lg:hidden">
        <div className="flex gap-sm">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-secondary-deep">
            <Icon name="local_florist" className="text-[18px]" />
          </span>
          <div>
            <p className="font-body text-body-md font-bold text-text">
              Tidak menemukan yang cocok?
              <br />
              Rakit buket custom
            </p>
            <p className="mt-xs font-body text-body-sm text-text-muted">
              Kirim referensi foto atau budget ke admin WhatsApp.
            </p>
          </div>
        </div>
        <Link
          to="/rakit-buket?jenis=custom"
          className="mt-xs inline-flex items-center justify-center gap-xs rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface"
        >
          <Icon name="chat" className="text-[18px]" />
          Rakit Custom
        </Link>
      </div>
      <div className="col-span-4 hidden items-center justify-between border-y border-border py-lg lg:flex">
        <p className="font-body text-body-md font-semibold text-text">
          Tidak menemukan yang cocok?
        </p>
        <Link
          to="/rakit-buket?jenis=custom"
          className="inline-flex items-center rounded-full border border-primary px-lg py-2.5 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft"
        >
          Rakit Custom
        </Link>
      </div>
    </>
  )
}
