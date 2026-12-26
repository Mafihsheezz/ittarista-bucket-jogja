import { cn } from '@/lib/format'
import { formatWa } from '@/lib/wa'
import { Icon, PhotoPair, Seo, WhatsAppIcon } from '@/components/ui'
import { MapEmbed, STUDIO_MAPS_URL } from '@/components/ui/MapEmbed'
import { storeJsonLd } from '@/lib/structuredData'
import { PinkHeader, useWa } from './info/InfoBlocks'

export function Kontak() {
  const { s, wa } = useWa()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const maps = s?.maps_url || STUDIO_MAPS_URL
  const radius = s?.service_radius_km ?? 10
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const card = 'flex flex-col rounded-2xl border border-border bg-surface p-lg'
  return (
    <>
      <Seo
        title="Kontak & Lokasi"
        description="Workshop Ittarista Bucket Jogja di Kanggotan, Pleret, Bantul. Chat WhatsApp untuk pesan, tanya stok, atau ambil sendiri."
        jsonLd={storeJsonLd(s)}
      />
      <PinkHeader
        strong
        crumb="Kontak & Lokasi"
        title="Kontak & Lokasi"
        sub="Pesan, tanya stok, atau ambil sendiri di workshop kami."
      />
      {/* mobile: daftar kontak */}
      <div className="flex flex-col px-md py-lg md:grid md:grid-cols-2 md:gap-x-xl lg:hidden">
        {[
          {
            icon: 'chat',
            tone: 'bg-whatsapp text-surface',
            t: 'WhatsApp',
            v: formatWa(s?.wa_number),
            a: (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="mt-sm flex items-center justify-center rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface"
              >
                Chat WhatsApp
              </a>
            ),
          },
          {
            icon: 'photo_camera',
            tone: 'bg-secondary-soft text-secondary-deep',
            t: 'Instagram',
            v: '@ittaaristabucketjogja',
            a: (
              <a
                href={ig}
                target="_blank"
                rel="noreferrer"
                className="mt-sm flex items-center justify-center rounded-full border-2 border-secondary-deep py-2 font-body text-body-sm font-semibold text-secondary-deep"
              >
                Buka Instagram
              </a>
            ),
          },
          {
            icon: 'location_on',
            tone: 'bg-primary-soft text-primary',
            t: 'Alamat',
            v: s?.address ?? 'Kanggotan, RT.01/RW.05, Pleret, Bantul, Yogyakarta',
            a: (
              <a
                href={maps}
                target="_blank"
                rel="noreferrer"
                className="mt-sm flex items-center justify-center rounded-full border border-primary py-2 font-body text-body-sm font-semibold text-primary"
              >
                Buka di Google Maps
              </a>
            ),
          },
          {
            icon: 'schedule',
            tone: 'bg-primary-soft text-primary',
            t: 'Jam layanan',
            v: s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB',
            a: (
              <p className="font-label text-label text-secondary-deep">
                Cut-off same-day: {cutoff} WIB
              </p>
            ),
          },
        ].map((r) => (
          <div
            key={r.t}
            className="flex gap-sm border-b border-border py-md first:pt-0 last:border-0"
          >
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full',
                r.tone,
              )}
            >
              <Icon name={r.icon} className="text-[18px]" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="font-body text-body-md font-semibold text-text">{r.t}</span>
              <span className="font-body text-body-sm text-text-muted">{r.v}</span>
              {r.a}
            </div>
          </div>
        ))}
        <div className="mt-sm h-[240px] md:col-span-2 md:h-[300px]">
          <MapEmbed radiusKm={radius} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-xl px-md pb-xl lg:gap-[48px] lg:px-lg lg:py-[48px]">
        {/* tentang */}
        <section
          data-reveal
          className="flex flex-col gap-lg md:grid md:grid-cols-2 md:items-center lg:grid-cols-[461fr_658fr] lg:gap-xl"
        >
          <PhotoPair
            left="/foto/galeri-a.webp"
            right="/foto/galeri-g.webp"
            alt="Buket boneka wisuda buatan workshop Ittarista"
            className="aspect-[461/380] pb-[6%]"
          />
          <div className="flex flex-col gap-md">
            <h2 className="font-h2 text-[24px] font-bold text-text lg:text-[28px]">
              Tentang Ittarista Bucket Jogja
            </h2>
            <p className="font-body text-body-sm text-text lg:text-body-md">
              Ittarista Bucket Jogja merangkai buket handmade dari workshop kami di Kanggotan,
              Pleret, Bantul. Kebanyakan pesanan kami untuk wisuda, sidang skripsi, ulang tahun, dan
              anniversary.
            </p>
            <p className="font-body text-body-sm text-text-muted lg:text-body-md">
              Pilihannya mulai dari buket satin, snack, coklat, boneka, uang, sampai buket custom
              yang disesuaikan dengan warna favorit dan budget kamu. Setiap buket dirangkai satu per
              satu setelah pesanan masuk, jadi warna wrapping, pita, dan isi bisa kamu tentukan
              sendiri.
            </p>
            <p className="font-body text-body-sm text-text-muted lg:text-body-md">
              Pesanan masuk lewat WhatsApp. Admin akan mengonfirmasi detail buket, ongkir, dan
              jadwal kirim sebelum buket mulai dirangkai.
            </p>
            <ul className="mt-xs flex flex-wrap gap-x-lg gap-y-sm font-body text-body-sm text-text">
              {[
                ['schedule', `Same-day sebelum ${cutoff} WIB`],
                ['local_shipping', `Antar radius ${radius} km`],
                ['storefront', 'Bisa ambil di workshop'],
              ].map(([icon, text]) => (
                <li key={icon} className="flex items-center gap-xs">
                  <Icon name={icon} className="shrink-0 text-[20px] text-text-muted" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3 kartu kontak */}
        <section data-reveal className="hidden gap-md lg:grid lg:grid-cols-3 lg:gap-lg">
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">WhatsApp</span>
            <span className="mt-xs font-body text-[20px] font-bold text-text">
              {formatWa(s?.wa_number)}
            </span>
            <p className="mt-xs font-body text-body-sm text-text-muted">
              Chat admin untuk pesan, tanya stok, atau konsultasi buket custom.
            </p>
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center justify-center rounded-full bg-whatsapp py-3 font-body text-body-sm font-semibold text-text max-lg:mt-md lg:mt-lg"
            >
              Chat WhatsApp
            </a>
          </div>
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">Instagram</span>
            <span className="mt-xs font-body text-[20px] font-bold text-text">
              @ittaaristabucketjogja
            </span>
            <p className="mt-xs font-body text-body-sm text-text-muted">
              Lihat koleksi terbaru dan kiriman buket harian kami di Instagram.
            </p>
            <a
              href={ig}
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center justify-center rounded-full border border-primary py-3 font-body text-body-sm font-semibold text-text hover:bg-primary-soft max-lg:mt-md lg:mt-lg"
            >
              Buka Instagram
            </a>
          </div>
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">Jam operasional</span>
            <span className="mt-xs font-body text-[20px] leading-snug font-bold whitespace-pre-line text-text">
              {(s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB').replace(', ', ',\n')}
            </span>
            <p className="mt-xs font-body text-body-sm text-text-muted">
              Cut-off pesanan same-day pukul {cutoff} WIB setiap hari.
            </p>
            <p className="mt-md border-t border-border pt-md font-body text-body-sm font-semibold text-text">
              {s?.queue_full ? 'Antrean hari ini penuh' : 'Buka setiap hari'}
            </p>
          </div>
        </section>

        {/* peta */}
        <section
          data-reveal
          className="hidden flex-col gap-lg lg:grid lg:grid-cols-[659fr_460fr] lg:items-center lg:gap-xl"
        >
          <div className="h-[220px] lg:h-[340px]">
            <MapEmbed radiusKm={radius} />
          </div>
          <div className="flex flex-col gap-md">
            <span className="font-body text-body-sm text-text-muted">Alamat workshop</span>
            <h2 className="font-h2 text-[24px] leading-tight font-bold text-text lg:text-[28px]">
              {s?.address ?? 'Kanggotan RT.01/RW.05, Pleret, Bantul, Yogyakarta'}
            </h2>
            <p className="font-body text-body-sm text-text-muted lg:text-body-md">
              Melayani pengantaran langsung dalam radius {radius} km dari workshop kami di Pleret,
              Bantul.
            </p>
            <a
              href={maps}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90"
            >
              Buka di Google Maps
            </a>
          </div>
        </section>

        {s?.allow_pickup !== false && (
          <section
            data-reveal
            className="hidden flex-col gap-md rounded-[24px] bg-primary-soft p-lg lg:flex lg:flex-row lg:items-center lg:justify-between lg:px-xl lg:py-[30px]"
          >
            <div className="flex flex-col gap-xs">
              <h2 className="font-h3 text-h3 font-bold text-text">Ambil sendiri di workshop</h2>
              <p className="font-body text-body-sm text-text lg:text-body-md">
                Bisa ambil sendiri di workshop. Chat dulu via WhatsApp supaya pesanan disiapkan.
              </p>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-xs rounded-full bg-whatsapp px-xl py-3 font-body text-body-sm font-semibold text-text"
            >
              <WhatsAppIcon className="size-4 lg:hidden" />
              Chat WhatsApp
            </a>
          </section>
        )}
      </div>
    </>
  )
}
