import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/format'
import { Icon, Seo } from '@/components/ui'
import { BlueCta, PinkHeader, useWa } from './info/InfoBlocks'

const POLICY: { id: string; t: string; body: ReactNode }[] = [
  {
    id: 'pemesanan',
    t: '1. Pemesanan',
    body: (
      <>
        <p>
          Seluruh pemesanan dilakukan melalui website dan dilanjutkan ke WhatsApp resmi Ittarista
          Bucket Jogja. Pesanan dianggap masuk antrean setelah admin mengonfirmasi ketersediaan slot
          tanggal dan jam pengiriman.
        </p>
        <p>
          Untuk pesanan custom atau jumlah besar (di atas 5 buket), kami menyarankan pemesanan
          minimal H-2 agar pengerjaan tetap rapi dan tepat waktu.
        </p>
      </>
    ),
  },
  {
    id: 'pembayaran',
    t: '2. Pembayaran & DP',
    body: (
      <>
        <p>
          Pembayaran dapat dilakukan melalui transfer bank, e-wallet, atau QRIS. Pesanan diproses
          setelah pembayaran lunas atau uang muka (DP) minimal 50% diterima dan dikonfirmasi oleh
          admin.
        </p>
        <p>
          Pelunasan untuk pesanan dengan sistem DP wajib diselesaikan sebelum buket dikirim atau
          diambil di workshop.
        </p>
      </>
    ),
  },
  {
    id: 'pengiriman',
    t: '3. Pengiriman & Ongkir',
    body: (
      <>
        <p>
          Kami melayani pengantaran area Yogyakarta dalam radius 10 km dari workshop kami di
          Kanggotan, Pleret, Bantul. Pengiriman menggunakan kurir instan atau kurir internal sesuai
          ukuran buket.
        </p>
        <Note icon="info">
          Harga di website belum termasuk ongkir. Ongkos kirim dihitung sesuai jarak dan
          dikonfirmasi admin via WhatsApp.
        </Note>
      </>
    ),
  },
  {
    id: 'sameday',
    t: '4. Same-day',
    body: (
      <>
        <p>
          Layanan kirim di hari yang sama (same-day) berlaku untuk pemesanan yang masuk dan
          terkonfirmasi sebelum pukul 14.00 WIB, khusus produk berstatus Ready.
        </p>
        <Note icon="schedule">
          Pengiriman same-day menyesuaikan kapasitas antrean pengerjaan pada hari tersebut.
        </Note>
      </>
    ),
  },
  {
    id: 'perubahan',
    t: '5. Perubahan & Pembatalan Pesanan',
    body: (
      <>
        <p>
          Perubahan detail kartu ucapan, jam kirim, atau alamat pengiriman dapat diajukan maksimal
          H-1 sebelum jadwal kirim. Perubahan tema atau isi buket setelah proses perakitan dimulai
          tidak dapat dilakukan.
        </p>
        <p>
          Pembatalan pesanan yang sudah dibayarkan dan sudah masuk tahap pengerjaan atau pembelian
          bahan tidak dapat dilakukan pengembalian dana (non-refundable).
        </p>
      </>
    ),
  },
  {
    id: 'komplain',
    t: '6. Komplain & Garansi',
    body: (
      <p>
        Sebelum dikirim, admin akan mengirimkan foto hasil akhir buket untuk pengecekan. Jika
        terdapat kerusakan selama pengiriman oleh kurir kami atau ketidaksesuaian pesanan, silakan
        laporkan maksimal 3 jam setelah buket diterima disertai foto/video.
      </p>
    ),
  },
  {
    id: 'khusus',
    t: '7. Buket Uang & Buket Skripsi',
    body: (
      <>
        <p>
          Untuk Buket Uang, harga yang tertera pada katalog atau fitur rakit buket merupakan jasa
          rangkai dan wrapping (belum termasuk nominal uang di dalam buket). Uang asli dibungkus
          plastik pelindung rapi agar tetap aman.
        </p>
        <p>
          Untuk Buket Skripsi, pelanggan dapat mengirimkan dokumen atau file sampul yang perlu
          dicetak melalui WhatsApp setelah melakukan pemesanan.
        </p>
      </>
    ),
  },
]

function Note({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-sm rounded-2xl bg-primary-soft p-md">
      <Icon name={icon} className="text-[20px] text-primary" />
      <p className="font-body text-body-sm font-semibold text-text">{children}</p>
    </div>
  )
}

export function Kebijakan() {
  const { wa } = useWa()
  const [active, setActive] = useState('pemesanan')
  return (
    <>
      <Seo
        title="Kebijakan Pemesanan"
        description="Ketentuan pemesanan, pembayaran, pengiriman, same-day, perubahan, dan komplain di Ittarista Bucket Jogja."
      />
      <PinkHeader
        crumb="Kebijakan Pemesanan"
        title="Kebijakan Pemesanan"
        sub="Terakhir diperbarui: Desember 2026"
      />
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-xl px-md py-xl lg:grid-cols-12 lg:gap-2xl lg:px-lg lg:py-2xl">
        <aside className="flex flex-col gap-md lg:sticky lg:top-28 lg:col-span-4 lg:border-r lg:border-border lg:pr-lg">
          <h2 className="font-h3 text-body-md font-bold text-text">Daftar Isi</h2>
          <nav aria-label="Daftar isi kebijakan" className="flex flex-col gap-xs">
            {POLICY.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                onClick={() => setActive(p.id)}
                className={cn(
                  'rounded-lg px-md py-2 font-body text-body-sm',
                  active === p.id
                    ? 'bg-secondary-soft font-semibold text-secondary-deep'
                    : 'text-text-muted hover:bg-primary-soft/50 hover:text-primary',
                )}
              >
                {p.t}
              </a>
            ))}
          </nav>
        </aside>
        <div className="divide-y divide-border lg:col-span-8">
          {POLICY.map((p, i) => (
            <section
              key={p.id}
              id={p.id}
              className={cn(
                'flex scroll-mt-28 flex-col gap-sm font-body text-body-sm text-text-muted lg:text-body-md [&>p]:leading-relaxed',
                i === 0 ? 'pb-xl' : i === POLICY.length - 1 ? 'pt-xl' : 'py-xl',
              )}
            >
              <h2 className="font-h3 text-h3 font-bold text-text">{p.t}</h2>
              {p.body}
            </section>
          ))}
        </div>
      </div>
      <BlueCta
        title="Masih ada pertanyaan?"
        sub="Tim admin kami siap membantu menjelaskan detail pemesanan atau kebutuhan khususmu."
      >
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-xs rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface"
        >
          <Icon name="chat" className="text-[18px]" />
          Tanya via WhatsApp
        </a>
      </BlueCta>
    </>
  )
}
