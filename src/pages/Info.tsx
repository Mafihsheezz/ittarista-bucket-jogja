import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useFaqs, useSettings } from '@/lib/api'
import { cn } from '@/lib/format'
import { generalMessage, waLink } from '@/lib/wa'
import { Breadcrumb, Icon, LinesSkeleton, Seo, WhatsAppIcon } from '@/components/ui'
import { MapEmbed, STUDIO_MAPS_URL } from '@/components/ui/MapEmbed'
import { formatWa } from '@/components/layout/PublicLayout'

/* ---------- potongan bersama ---------- */

export function PinkHeader({ crumb, title, sub, narrow, strong, children }: { crumb: string; title: string; sub?: string; narrow?: boolean; strong?: boolean; children?: ReactNode }) {
  return (
    <section className={cn('border-b border-border py-lg lg:py-xl', strong ? 'bg-secondary-soft lg:bg-[#FF95CD]' : 'bg-secondary-soft')}>
      <div className={cn('mx-auto flex flex-col gap-xs px-md lg:px-lg', narrow ? 'max-w-[900px]' : 'max-w-[1200px]')}>
        <Breadcrumb items={[{ to: '/', label: 'Beranda' }, { label: crumb }]} className="animate-fade-up text-label font-semibold" />
        <h1 className="animate-fade-up font-display [animation-delay:0.08s] text-h1-mobile font-extrabold leading-tight tracking-tight text-text lg:text-[48px]">{title}</h1>
        {sub && <p className="animate-fade-up font-body text-body-sm text-text [animation-delay:0.16s] lg:text-body-lg">{sub}</p>}
        {children && <div className="flex animate-fade-up flex-col [animation-delay:0.22s]">{children}</div>}
      </div>
    </section>
  )
}

function BlueCta({ title, sub, narrow, children }: { title: string; sub: string; narrow?: boolean; children: ReactNode }) {
  return (
    <section className="border-b border-surface/15 bg-primary py-xl text-surface lg:py-2xl">
      <div data-reveal className={cn('mx-auto flex flex-col gap-md px-md text-center lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:px-lg lg:text-left', narrow ? 'max-w-[900px]' : 'max-w-[1200px]')}>
        <div className="flex flex-col gap-xs">
          <h2 className="font-display text-[24px] font-bold text-surface lg:text-h2">{title}</h2>
          <p className="hidden font-body text-body-md text-surface/90 lg:block">{sub}</p>
        </div>
        <div className="grid shrink-0 auto-cols-fr grid-flow-col gap-sm lg:flex lg:items-center lg:gap-md">{children}</div>
      </div>
    </section>
  )
}

function useWa() {
  const { data: s } = useSettings()
  return { s, wa: waLink(s?.wa_number, generalMessage) }
}

/* ---------- P8 Cara Pemesanan ---------- */

const STEPS = [
  ['local_florist', 'Pilih buket atau rakit sendiri', 'Pilih produk dari katalog, rakit buket satin/skripsi, atau pilih Custom lainnya.'],
  ['event_note', 'Isi tanggal, jam kirim & kartu ucapan', 'Tentukan jadwal pengiriman dan tulis ucapan spesial gratis untuk penerima.'],
  ['send', 'Kirim pesanan via WhatsApp', 'Detail pesanan otomatis tersusun rapi dan langsung terkirim ke chat admin.'],
  ['verified', 'Admin konfirmasi ongkir & pembayaran', 'Admin menghitung ongkir sesuai jarak dan mengirimkan detail pembayaran.'],
]

export function CaraPemesanan() {
  const { s } = useWa()
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const radius = s?.service_radius_km ?? 10
  return (
    <>
      <Seo title="Cara Pemesanan" description="Pesan buket cukup lewat website dan WhatsApp: pilih buket, isi jadwal, kirim pesanan, admin konfirmasi ongkir." />
      <PinkHeader crumb="Cara Pemesanan" title="Cara Pemesanan" sub="Pesan buket cukup lewat website dan WhatsApp." />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-xl px-md py-xl lg:gap-2xl lg:px-lg lg:py-2xl">
        <section data-reveal className="relative pt-sm">
          <div className="pointer-events-none absolute left-[10%] right-[10%] top-7 z-0 hidden h-12 lg:block" aria-hidden="true">
            <svg className="size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1000 48">
              <path d="M0 24 C120 4, 210 44, 333 24 C456 4, 544 44, 666 24 C788 4, 880 44, 1000 24" stroke="#ED2690" strokeLinecap="round" strokeWidth="2.5" />
            </svg>
          </div>
          <span className="absolute bottom-6 left-[27px] top-10 w-0.5 rounded-full bg-secondary lg:hidden" aria-hidden="true" />
          <ol className="relative z-10 flex flex-col gap-lg lg:grid lg:grid-cols-4 lg:gap-xl">
            {STEPS.map(([icon, t, d], i) => (
              <li key={t} className="flex gap-md lg:flex-col lg:items-start lg:gap-sm">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-secondary bg-surface text-secondary-deep shadow-sm"><Icon name={icon} className="text-[26px]" /></span>
                <div className="flex flex-col gap-xs lg:gap-sm">
                  <span className="font-label text-label text-secondary-deep">Langkah {i + 1}</span>
                  <h2 className="font-h3 text-body-lg font-bold text-text lg:text-h3">{t}</h2>
                  <p className="font-body text-body-sm text-text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section data-reveal className="grid gap-lg border-t border-border pt-xl lg:grid-cols-3 lg:gap-xl">
          {[
            ['payments', 'Pembayaran', 'Tersedia pembayaran melalui transfer bank, e-wallet, dan QRIS. Detail rekening dikirim admin setelah pesanan dikonfirmasi.'],
            ['bolt', 'Same-day', `Berlaku untuk pesanan sebelum pukul ${cutoff} WIB, khusus produk berstatus Ready, dan menyesuaikan kapasitas antrean hari tersebut.`],
            ['location_on', 'Area pengiriman', `Melayani pengantaran radius ${radius} km dari Pleret, Bantul. Ongkos kirim disesuaikan dengan jarak dan dikonfirmasi oleh admin.`],
          ].map(([icon, t, d]) => (
            <div key={t} className="flex flex-col gap-sm">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name={icon} className="text-[22px]" /></span>
              <h2 className="font-h3 text-h3 font-bold text-text">{t}</h2>
              <p className="font-body text-body-sm text-text-muted">{d}</p>
            </div>
          ))}
        </section>
        {s?.allow_pickup !== false && (
          <div className="flex items-center gap-md rounded-2xl bg-primary-soft p-lg">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary"><Icon name="storefront" className="text-[22px]" /></span>
            <p className="font-body text-body-sm font-semibold text-text lg:text-body-md">Ambil sendiri? Bisa, di Kanggotan, Pleret, Bantul.</p>
          </div>
        )}
      </div>
      <BlueCta title="Siap pesan buketmu hari ini?" sub="Temukan buket siap kirim atau rakit buket sesuai keinginanmu.">
        <Link to="/katalog" className="inline-flex items-center justify-center rounded-full bg-surface px-lg py-3 font-body text-body-sm font-bold text-primary">Lihat Katalog</Link>
        <Link to="/rakit-buket" className="inline-flex items-center justify-center rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface">Rakit Buket</Link>
      </BlueCta>
    </>
  )
}

/* ---------- P9 FAQ ---------- */

export function Faq() {
  const { data, isLoading } = useFaqs()
  const { wa } = useWa()
  const [topic, setTopic] = useState('Semua')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const topics = useMemo(() => ['Semua', ...new Set((data ?? []).map((f) => f.category).filter(Boolean))], [data])
  const list = (data ?? []).filter((f) => (topic === 'Semua' || f.category === topic) && (!q.trim() || `${f.question} ${f.answer}`.toLowerCase().includes(q.trim().toLowerCase())))
  const openId = open ?? list[0]?.id ?? null
  return (
    <>
      <Seo title="FAQ" description="Jawaban untuk pertanyaan yang sering ditanyakan: same-day, ongkir, pembayaran, custom, dan lainnya." />
      <PinkHeader crumb="FAQ" title="Pertanyaan yang Sering Ditanyakan" narrow>
        <label className="relative mt-sm max-w-[520px]">
          <span className="sr-only">Cari pertanyaan</span>
          <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari pertanyaan…" className="w-full rounded-full border border-border bg-surface py-2.5 pl-10 pr-md font-body text-body-sm text-text focus:border-primary focus:ring-0" />
        </label>
      </PinkHeader>
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-lg px-md py-xl lg:gap-xl lg:px-lg lg:py-2xl">
        <div className="no-scrollbar -mx-md flex gap-sm overflow-x-auto px-md lg:mx-0 lg:flex-wrap lg:px-0">
          {topics.map((t) => (
            <button key={t} type="button" onClick={() => { setTopic(t); setOpen(null) }} aria-pressed={topic === t}
              className={cn('shrink-0 rounded-full px-md py-xs font-body text-body-sm', topic === t ? 'border-2 border-secondary bg-secondary-soft font-bold text-secondary-deep' : 'border border-border bg-surface font-semibold text-text')}>
              {t}
            </button>
          ))}
        </div>
        {isLoading ? <LinesSkeleton rows={6} /> : !list.length ? (
          <p className="py-xl text-center font-body text-body-sm text-text-muted">Belum ada pertanyaan yang cocok. Tanyakan langsung ke admin lewat WhatsApp.</p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {list.map((f) => {
              const on = f.id === openId
              return (
                <div key={f.id} className={cn('border-l-4 px-md transition-[padding,background-color,border-color] duration-300', on ? 'border-secondary bg-secondary-soft/35 py-lg' : 'border-transparent py-md')}>
                  <h2>
                    <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : f.id)} className={cn('flex w-full items-center justify-between gap-md text-left font-body text-body-sm text-text lg:text-body-md', on ? 'font-bold' : 'font-semibold')}>
                      <span>{f.question}</span>
                      <Icon name="expand_more" className={cn('shrink-0 text-[20px] transition-transform duration-300', on ? 'rotate-180 text-secondary-deep' : 'text-text-muted')} />
                    </button>
                  </h2>
                  <div className="expand-wrap" data-open={on} inert={!on}><div><p className="pt-sm font-body text-body-sm text-text">{f.answer}</p></div></div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <BlueCta narrow title="Pertanyaanmu belum terjawab?" sub="Chat langsung dengan admin kami, dengan senang hati akan membantu.">
        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-xs rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface">Tanya via WhatsApp</a>
      </BlueCta>
    </>
  )
}

/* ---------- P12 Kebijakan ---------- */

const POLICY: { id: string; t: string; body: ReactNode }[] = [
  { id: 'pemesanan', t: '1. Pemesanan', body: <><p>Seluruh pemesanan dilakukan melalui website dan dilanjutkan ke WhatsApp resmi Ittarista Bucket Jogja. Pesanan dianggap masuk antrean setelah admin mengonfirmasi ketersediaan slot tanggal dan jam pengiriman.</p><p>Untuk pesanan custom atau jumlah besar (di atas 5 buket), kami menyarankan pemesanan minimal H-2 agar pengerjaan tetap rapi dan tepat waktu.</p></> },
  { id: 'pembayaran', t: '2. Pembayaran & DP', body: <><p>Pembayaran dapat dilakukan melalui transfer bank, e-wallet, atau QRIS. Pesanan diproses setelah pembayaran lunas atau uang muka (DP) minimal 50% diterima dan dikonfirmasi oleh admin.</p><p>Pelunasan untuk pesanan dengan sistem DP wajib diselesaikan sebelum buket dikirim atau diambil di workshop.</p></> },
  { id: 'pengiriman', t: '3. Pengiriman & Ongkir', body: <><p>Kami melayani pengantaran area Yogyakarta dalam radius 10 km dari workshop kami di Kanggotan, Pleret, Bantul. Pengiriman menggunakan kurir instan atau kurir internal sesuai ukuran buket.</p><Note icon="info">Harga di website belum termasuk ongkir. Ongkos kirim dihitung sesuai jarak dan dikonfirmasi admin via WhatsApp.</Note></> },
  { id: 'sameday', t: '4. Same-day', body: <><p>Layanan kirim di hari yang sama (same-day) berlaku untuk pemesanan yang masuk dan terkonfirmasi sebelum pukul 14.00 WIB, khusus produk berstatus Ready.</p><Note icon="schedule">Pengiriman same-day menyesuaikan kapasitas antrean pengerjaan pada hari tersebut.</Note></> },
  { id: 'perubahan', t: '5. Perubahan & Pembatalan Pesanan', body: <><p>Perubahan detail kartu ucapan, jam kirim, atau alamat pengiriman dapat diajukan maksimal H-1 sebelum jadwal kirim. Perubahan tema atau isi buket setelah proses perakitan dimulai tidak dapat dilakukan.</p><p>Pembatalan pesanan yang sudah dibayarkan dan sudah masuk tahap pengerjaan atau pembelian bahan tidak dapat dilakukan pengembalian dana (non-refundable).</p></> },
  { id: 'komplain', t: '6. Komplain & Garansi', body: <p>Sebelum dikirim, admin akan mengirimkan foto hasil akhir buket untuk pengecekan. Jika terdapat kerusakan selama pengiriman oleh kurir kami atau ketidaksesuaian pesanan, silakan laporkan maksimal 3 jam setelah buket diterima disertai foto/video.</p> },
  { id: 'khusus', t: '7. Buket Uang & Buket Skripsi', body: <><p>Untuk Buket Uang, harga yang tertera pada katalog atau fitur rakit buket merupakan jasa rangkai dan wrapping (belum termasuk nominal uang di dalam buket). Uang asli dibungkus plastik pelindung rapi agar tetap aman.</p><p>Untuk Buket Skripsi, pelanggan dapat mengirimkan dokumen atau file sampul yang perlu dicetak melalui WhatsApp setelah melakukan pemesanan.</p></> },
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
      <Seo title="Kebijakan Pemesanan" description="Ketentuan pemesanan, pembayaran, pengiriman, same-day, perubahan, dan komplain di Ittarista Bucket Jogja." />
      <PinkHeader crumb="Kebijakan Pemesanan" title="Kebijakan Pemesanan" sub="Terakhir diperbarui: Desember 2026" />
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-xl px-md py-xl lg:grid-cols-12 lg:gap-2xl lg:px-lg lg:py-2xl">
        <aside className="flex flex-col gap-md lg:sticky lg:top-28 lg:col-span-4 lg:border-r lg:border-border lg:pr-lg">
          <h2 className="font-h3 text-body-md font-bold text-text">Daftar Isi</h2>
          <nav aria-label="Daftar isi kebijakan" className="flex flex-col gap-xs">
            {POLICY.map((p) => (
              <a key={p.id} href={`#${p.id}`} onClick={() => setActive(p.id)}
                className={cn('rounded-lg px-md py-2 font-body text-body-sm', active === p.id ? 'bg-secondary-soft font-semibold text-secondary-deep' : 'text-text-muted hover:bg-primary-soft/50 hover:text-primary')}>
                {p.t}
              </a>
            ))}
          </nav>
        </aside>
        <div className="divide-y divide-border lg:col-span-8">
          {POLICY.map((p, i) => (
            <section key={p.id} id={p.id} className={cn('flex scroll-mt-28 flex-col gap-sm font-body text-body-sm text-text-muted lg:text-body-md [&>p]:leading-relaxed', i === 0 ? 'pb-xl' : i === POLICY.length - 1 ? 'pt-xl' : 'py-xl')}>
              <h2 className="font-h3 text-h3 font-bold text-text">{p.t}</h2>
              {p.body}
            </section>
          ))}
        </div>
      </div>
      <BlueCta title="Masih ada pertanyaan?" sub="Tim admin kami siap membantu menjelaskan detail pemesanan atau kebutuhan khususmu.">
        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-xs rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface"><Icon name="chat" className="text-[18px]" />Tanya via WhatsApp</a>
      </BlueCta>
    </>
  )
}

/* ---------- P11 Kontak & Lokasi ---------- */

export function Kontak() {
  const { s, wa } = useWa()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const maps = s?.maps_url || STUDIO_MAPS_URL
  const radius = s?.service_radius_km ?? 10
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const card = 'flex flex-col rounded-2xl border border-border bg-surface p-lg'
  return (
    <>
      <Seo title="Kontak & Lokasi" description="Workshop Ittarista Bucket Jogja di Kanggotan, Pleret, Bantul. Chat WhatsApp untuk pesan, tanya stok, atau ambil sendiri." />
      <PinkHeader strong crumb="Kontak & Lokasi" title="Kontak & Lokasi" sub="Pesan, tanya stok, atau ambil sendiri di workshop kami." />
      {/* mobile: daftar kontak */}
      <div className="flex flex-col px-md py-lg lg:hidden">
        {[
          { icon: 'chat', tone: 'bg-whatsapp text-surface', t: 'WhatsApp', v: formatWa(s?.wa_number), a: <a href={wa} target="_blank" rel="noreferrer" className="mt-sm flex items-center justify-center rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface">Chat WhatsApp</a> },
          { icon: 'photo_camera', tone: 'bg-secondary-soft text-secondary-deep', t: 'Instagram', v: '@ittaaristabucketjogja', a: <a href={ig} target="_blank" rel="noreferrer" className="mt-sm flex items-center justify-center rounded-full border-2 border-secondary-deep py-2 font-body text-body-sm font-semibold text-secondary-deep">Buka Instagram</a> },
          { icon: 'location_on', tone: 'bg-primary-soft text-primary', t: 'Alamat', v: s?.address ?? 'Kanggotan, RT.01/RW.05, Pleret, Bantul, Yogyakarta', a: <a href={maps} target="_blank" rel="noreferrer" className="mt-sm flex items-center justify-center rounded-full border border-primary py-2 font-body text-body-sm font-semibold text-primary">Buka di Google Maps</a> },
          { icon: 'schedule', tone: 'bg-primary-soft text-primary', t: 'Jam layanan', v: s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB', a: <p className="font-label text-label text-secondary-deep">Cut-off same-day: {cutoff} WIB</p> },
        ].map((r) => (
          <div key={r.t} className="flex gap-sm border-b border-border py-md first:pt-0 last:border-0">
            <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', r.tone)}><Icon name={r.icon} className="text-[18px]" /></span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="font-body text-body-md font-semibold text-text">{r.t}</span>
              <span className="font-body text-body-sm text-text-muted">{r.v}</span>
              {r.a}
            </div>
          </div>
        ))}
        <div className="relative mt-sm flex aspect-[215/172] items-center justify-center overflow-hidden rounded-[24px] bg-primary-soft">
          <span className="absolute size-[78%] rounded-full border-2 border-dashed border-secondary bg-secondary/10" aria-hidden="true" />
          <div className="relative flex flex-col items-center rounded-xl bg-surface px-lg py-sm text-center shadow-md">
            <span className="-mt-6 mb-xs flex size-8 items-center justify-center rounded-full bg-secondary-deep text-surface"><Icon name="location_on" className="text-[18px]" /></span>
            <span className="font-body text-body-sm font-bold text-text">Studio Ittarista Bucket Jogja</span>
            <span className="font-label text-label text-text-muted">Pleret, Bantul · Radius {radius} km</span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-xl px-md pb-xl lg:gap-[48px] lg:px-lg lg:py-[48px]">
        {/* tentang */}
        <section data-reveal className="flex flex-col gap-lg lg:grid lg:grid-cols-[461fr_658fr] lg:items-start lg:gap-xl">
          <img src="/demo/tentang.webp" alt="Buket satin di workshop Ittarista" loading="lazy" className="aspect-[461/346] w-full rounded-[20px] border border-border object-cover lg:rounded-[24px]" />
          <div className="flex flex-col gap-md">
            <h2 className="font-h2 text-[24px] font-bold text-text lg:text-[28px]">Tentang Ittarista Bucket Jogja</h2>
            <p className="font-body text-body-sm text-text lg:text-body-md">Ittarista Bucket Jogja merangkai buket handmade dari workshop kami di Pleret, Bantul. Setiap buket dibuat dengan rapi untuk menemani momen wisuda, ulang tahun, maupun acara spesial lainnya.</p>
            <p className="font-body text-body-sm text-text-muted lg:text-body-md">Mulai dari buket satin, snack, boneka, uang, hingga buket custom sesuai warna dan budget—semuanya bisa dipesan langsung atau diambil di workshop.</p>
          </div>
        </section>

        {/* 3 kartu kontak */}
        <section data-reveal className="hidden gap-md lg:grid lg:grid-cols-3 lg:gap-lg">
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">WhatsApp</span>
            <span className="mt-xs font-body text-[20px] font-bold text-text">{formatWa(s?.wa_number)}</span>
            <p className="mt-xs font-body text-body-sm text-text-muted">Chat admin untuk pesan, tanya stok, atau konsultasi buket custom.</p>
            <a href={wa} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center justify-center rounded-full bg-whatsapp py-3 font-body text-body-sm font-semibold text-text max-lg:mt-md lg:mt-lg">Chat WhatsApp</a>
          </div>
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">Instagram</span>
            <span className="mt-xs font-body text-[20px] font-bold text-text">@ittaaristabucketjogja</span>
            <p className="mt-xs font-body text-body-sm text-text-muted">Lihat koleksi terbaru dan kiriman buket harian kami di Instagram.</p>
            <a href={ig} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center justify-center rounded-full border border-primary py-3 font-body text-body-sm font-semibold text-text hover:bg-primary-soft max-lg:mt-md lg:mt-lg">Buka Instagram</a>
          </div>
          <div className={card}>
            <span className="font-body text-body-sm text-text-muted">Jam operasional</span>
            <span className="mt-xs whitespace-pre-line font-body text-[20px] font-bold leading-snug text-text">{(s?.open_hours ?? 'Senin–Minggu, 08.00–20.00 WIB').replace(', ', ',\n')}</span>
            <p className="mt-xs font-body text-body-sm text-text-muted">Cut-off pesanan same-day pukul {cutoff} WIB setiap hari.</p>
            <p className="mt-md border-t border-border pt-md font-body text-body-sm font-semibold text-text">{s?.queue_full ? 'Antrean hari ini penuh' : 'Buka setiap hari'}</p>
          </div>
        </section>

        {/* peta */}
        <section data-reveal className="hidden flex-col gap-lg lg:grid lg:grid-cols-[659fr_460fr] lg:items-center lg:gap-xl">
          <div className="h-[220px] lg:h-[340px]"><MapEmbed radiusKm={radius} /></div>
          <div className="flex flex-col gap-md">
            <span className="font-body text-body-sm text-text-muted">Alamat workshop</span>
            <h2 className="font-h2 text-[24px] font-bold leading-tight text-text lg:text-[28px]">{s?.address ?? 'Kanggotan RT.01/RW.05, Pleret, Bantul, Yogyakarta'}</h2>
            <p className="font-body text-body-sm text-text-muted lg:text-body-md">Melayani pengantaran langsung dalam radius {radius} km dari workshop kami di Pleret, Bantul.</p>
            <a href={maps} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90">Buka di Google Maps</a>
          </div>
        </section>

        {s?.allow_pickup !== false && (
          <section data-reveal className="hidden flex-col gap-md rounded-[24px] bg-primary-soft p-lg lg:flex lg:flex-row lg:items-center lg:justify-between lg:px-xl lg:py-[30px]">
            <div className="flex flex-col gap-xs">
              <h2 className="font-h3 text-h3 font-bold text-text">Ambil sendiri di workshop</h2>
              <p className="font-body text-body-sm text-text lg:text-body-md">Bisa ambil sendiri di workshop. Chat dulu via WhatsApp supaya pesanan disiapkan.</p>
            </div>
            <a href={wa} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-xs rounded-full bg-whatsapp px-xl py-3 font-body text-body-sm font-semibold text-text"><WhatsAppIcon className="size-4 lg:hidden" />Chat WhatsApp</a>
          </section>
        )}
      </div>
    </>
  )
}
