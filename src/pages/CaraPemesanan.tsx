import { Link } from 'react-router'
import { Icon, Seo } from '@/components/ui'
import { BlueCta, PinkHeader, useWa } from './info/InfoBlocks'

const STEPS = [
  [
    'local_florist',
    'Pilih buket atau rakit sendiri',
    'Pilih produk dari katalog, rakit buket satin/skripsi, atau pilih Custom lainnya.',
  ],
  [
    'event_note',
    'Isi tanggal, jam kirim & kartu ucapan',
    'Pilih jadwal kirim dan tulis ucapan untuk penerima. Kartunya gratis.',
  ],
  [
    'send',
    'Kirim pesanan via WhatsApp',
    'Detail pesanan otomatis tersusun rapi dan langsung terkirim ke chat admin.',
  ],
  [
    'verified',
    'Admin konfirmasi ongkir & pembayaran',
    'Admin menghitung ongkir sesuai jarak dan mengirimkan detail pembayaran.',
  ],
]

export function CaraPemesanan() {
  const { s } = useWa()
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const radius = s?.service_radius_km ?? 10
  return (
    <>
      <Seo
        title="Cara Pemesanan"
        description="Pesan buket cukup lewat website dan WhatsApp: pilih buket, isi jadwal, kirim pesanan, admin konfirmasi ongkir."
      />
      <PinkHeader
        crumb="Cara Pemesanan"
        title="Cara Pemesanan"
        sub="Pesan buket cukup lewat website dan WhatsApp."
      />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-xl px-md py-xl lg:gap-2xl lg:px-lg lg:py-2xl">
        <section data-reveal className="relative pt-sm">
          <div
            className="pointer-events-none absolute top-7 right-[10%] left-[10%] z-0 hidden h-12 lg:block"
            aria-hidden="true"
          >
            <svg className="size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1000 48">
              <path
                d="M0 24 C120 4, 210 44, 333 24 C456 4, 544 44, 666 24 C788 4, 880 44, 1000 24"
                stroke="#ED2690"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <span
            className="absolute top-10 bottom-6 left-[27px] w-0.5 rounded-full bg-secondary lg:hidden"
            aria-hidden="true"
          />
          <ol className="relative z-10 flex flex-col gap-lg lg:grid lg:grid-cols-4 lg:gap-xl">
            {STEPS.map(([icon, t, d], i) => (
              <li key={t} className="flex gap-md lg:flex-col lg:items-start lg:gap-sm">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep shadow-sm">
                  <Icon name={icon} className="text-[26px]" />
                </span>
                <div className="flex flex-col gap-xs lg:gap-sm">
                  <span className="font-label text-label text-secondary-deep">Langkah {i + 1}</span>
                  <h2 className="font-h3 text-body-lg font-bold text-text lg:text-h3">{t}</h2>
                  <p className="font-body text-body-sm text-text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section
          data-reveal
          className="grid gap-lg border-t border-border pt-xl lg:grid-cols-3 lg:gap-xl"
        >
          {[
            [
              'payments',
              'Pembayaran',
              'Tersedia pembayaran melalui transfer bank, e-wallet, dan QRIS. Detail rekening dikirim admin setelah pesanan dikonfirmasi.',
            ],
            [
              'bolt',
              'Same-day',
              `Berlaku untuk pesanan sebelum pukul ${cutoff} WIB, khusus produk berstatus Ready, dan menyesuaikan kapasitas antrean hari tersebut.`,
            ],
            [
              'location_on',
              'Area pengiriman',
              `Melayani pengantaran radius ${radius} km dari Pleret, Bantul. Ongkos kirim disesuaikan dengan jarak dan dikonfirmasi oleh admin.`,
            ],
          ].map(([icon, t, d]) => (
            <div key={t} className="flex flex-col gap-sm">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Icon name={icon} className="text-[22px]" />
              </span>
              <h2 className="font-h3 text-h3 font-bold text-text">{t}</h2>
              <p className="font-body text-body-sm text-text-muted">{d}</p>
            </div>
          ))}
        </section>
        {s?.allow_pickup !== false && (
          <div className="flex items-center gap-md rounded-2xl bg-primary-soft p-lg">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
              <Icon name="storefront" className="text-[22px]" />
            </span>
            <p className="font-body text-body-sm font-semibold text-text lg:text-body-md">
              Ambil sendiri? Bisa, di Kanggotan, Pleret, Bantul.
            </p>
          </div>
        )}
      </div>
      <BlueCta
        title="Siap pesan buketmu hari ini?"
        sub="Temukan buket siap kirim atau rakit buket sesuai keinginanmu."
      >
        <Link
          to="/katalog"
          className="inline-flex items-center justify-center rounded-full bg-surface px-lg py-3 font-body text-body-sm font-bold text-primary"
        >
          Lihat Katalog
        </Link>
        <Link
          to="/rakit-buket"
          className="inline-flex items-center justify-center rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface"
        >
          Rakit Buket
        </Link>
      </BlueCta>
    </>
  )
}
