import { Link } from 'react-router'
import { useSettings } from '@/lib/api'
import { formatWa, generalMessage, waLink } from '@/lib/wa'
import { Icon } from '@/components/ui'
import { Logo } from './Navbar'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { data: s } = useSettings()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const wa = waLink(s?.wa_number, generalMessage)
  const link = 'font-body text-body-sm text-surface/90 hover:underline'
  return (
    <footer className="mt-auto bg-primary text-surface">
      {/* desktop */}
      <div className="hidden py-2xl md:block">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-lg px-lg lg:gap-xl lg:px-xl">
          <div className="col-span-4 flex flex-col gap-md">
            <span className="inline-flex w-fit rounded-md bg-surface px-sm py-xs">
              <Logo className="h-10 w-28" />
            </span>
            <p className="font-body text-body-sm text-surface/90">
              Kanggotan, Pleret, Bantul, Yogyakarta
            </p>
            <div className="flex flex-col gap-xs pt-xs">
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-xs font-body text-body-sm font-semibold text-surface hover:underline"
              >
                <Icon name="chat" className="text-[18px]" />
                <span>{formatWa(s?.wa_number)}</span>
              </a>
              <a
                href={ig}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-xs font-body text-body-sm font-semibold text-surface hover:underline"
              >
                <Icon name="photo_camera" className="text-[18px]" />
                <span>@ittaaristabucketjogja</span>
              </a>
            </div>
          </div>
          <div className="col-span-4 flex flex-col gap-sm">
            <h3 className="font-body text-body-sm font-semibold text-surface">Belanja</h3>
            <Link to="/katalog" className={link}>
              Katalog
            </Link>
            <Link to="/rakit-buket" className={link}>
              Rakit Buket
            </Link>
            <Link to="/cara-pemesanan" className={link}>
              Cara Pemesanan
            </Link>
            <Link to="/faq" className={link}>
              FAQ
            </Link>
          </div>
          <div className="col-span-4 flex flex-col gap-sm">
            <h3 className="font-body text-body-sm font-semibold text-surface">Informasi</h3>
            <Link to="/galeri" className={link}>
              Galeri
            </Link>
            <Link to="/kontak" className={link}>
              Kontak & Lokasi
            </Link>
            <Link to="/kebijakan" className={link}>
              Kebijakan Pemesanan
            </Link>
          </div>
        </div>
        <div className="mx-auto mt-lg max-w-[1248px] border-t border-surface/20 px-lg pt-lg lg:px-[56px]">
          <p className="font-label text-label text-surface/90">
            © {CURRENT_YEAR} Ittarista Bucket Jogja
          </p>
        </div>
      </div>

      {/* mobile */}
      <div className="flex flex-col gap-lg px-md pt-xl pb-[88px] md:hidden">
        <div className="flex flex-col gap-sm">
          <span className="inline-flex w-fit rounded-md bg-surface px-sm py-xs">
            <Logo className="h-9 w-24" />
          </span>
          <p className="font-body text-body-sm text-surface/90">
            Kanggotan, Pleret, Bantul, Yogyakarta
          </p>
        </div>
        <div className="grid grid-cols-2 gap-sm border-t border-surface/20 pt-md">
          <Link to="/katalog" className={link}>
            Katalog
          </Link>
          <Link to="/rakit-buket" className={link}>
            Rakit Buket
          </Link>
          <Link to="/cara-pemesanan" className={link}>
            Cara Pemesanan
          </Link>
          <Link to="/faq" className={link}>
            FAQ
          </Link>
        </div>
        <p className="font-label text-label text-surface/90">
          © {CURRENT_YEAR} Ittarista Bucket Jogja
        </p>
      </div>
    </footer>
  )
}
