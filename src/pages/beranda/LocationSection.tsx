import { Link } from 'react-router'
import { useSettings } from '@/lib/api'
import { Icon } from '@/components/ui'
import { MapEmbed, STUDIO_MAPS_URL } from '@/components/ui/MapEmbed'
import { generalMessage, waLink } from '@/lib/wa'
import { cn } from '@/lib/format'
import { wrap } from './layout'

export function LocationSection() {
  const { data: s } = useSettings()
  const radius = s?.service_radius_km ?? 10
  const maps = s?.maps_url || STUDIO_MAPS_URL
  return (
    <section
      aria-labelledby="lokasi-heading"
      data-reveal
      className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}
    >
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="lokasi-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
            Lokasi & area antar
          </h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">
            Studio kami di Pleret, Bantul melayani antar langsung maupun ambil di tempat.
          </p>
        </div>
        <Link
          to="/kontak"
          className="shrink-0 font-body text-body-sm font-semibold text-primary hover:underline"
        >
          <span className="lg:hidden">Detail kontak</span>
          <span className="hidden lg:inline">Lihat Kontak & Lokasi</span>
        </Link>
      </div>
      <div className="flex flex-col gap-md md:grid md:grid-cols-12 md:items-center md:gap-lg lg:gap-xl">
        <div className="h-[220px] md:col-span-7 md:h-[300px] lg:h-[320px]">
          <MapEmbed radiusKm={radius} />
        </div>
        <div className="flex flex-col gap-sm md:col-span-5 lg:gap-lg">
          <div className="flex flex-col gap-xs lg:gap-md">
            <div className="flex items-start gap-sm">
              <Icon
                name="location_on"
                className="mt-0.5 hidden text-[22px] text-secondary-deep lg:inline-block"
              />
              <div className="flex flex-col gap-xs">
                <span className="hidden font-label text-label text-text-muted lg:block">
                  Alamat studio
                </span>
                <p className="font-body text-body-sm font-semibold text-text lg:text-body-md">
                  {s?.address ?? 'Kanggotan, RT.01/RW.05, Pleret, Bantul, Yogyakarta'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-sm">
              <Icon
                name="schedule"
                className="mt-0.5 hidden text-[22px] text-primary lg:inline-block"
              />
              <div className="flex flex-col gap-xs">
                <span className="hidden font-label text-label text-text-muted lg:block">
                  Jam layanan
                </span>
                <p className="font-body text-body-sm text-text-muted lg:text-text">
                  {s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB'} · Cut-off same-day{' '}
                  {(s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')} WIB
                </p>
              </div>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-xs rounded-full bg-secondary-soft px-sm py-1 font-label text-label text-text lg:px-md lg:py-sm lg:font-body lg:text-body-sm lg:font-semibold">
            <Icon
              name="local_shipping"
              className="text-[16px] text-secondary-deep lg:text-[18px]"
            />
            Antar radius {radius} km · bisa ambil sendiri
          </span>
          <div className="grid grid-cols-2 gap-sm pt-xs md:grid-cols-1 lg:flex lg:gap-md">
            <a
              href={maps}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-xs rounded-full border border-primary px-lg py-2.5 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft lg:py-3"
            >
              <Icon name="map" className="hidden text-[18px] lg:inline-block" />
              <span className="lg:hidden">Buka di Maps</span>
              <span className="hidden lg:inline">Buka di Google Maps</span>
            </a>
            <a
              href={waLink(s?.wa_number, generalMessage)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-primary px-lg py-2.5 font-body text-body-sm font-semibold text-surface hover:opacity-90 lg:py-3"
            >
              Chat WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
