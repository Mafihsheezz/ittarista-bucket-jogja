import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAddonsFor, useBanners, useBuilder, useSettings } from '@/lib/api'
import { cn, rupiah, todayISO } from '@/lib/format'
import { customRequestMessage, singleOrderMessage, waLink } from '@/lib/wa'
import type { BuilderOption, Finish } from '@/lib/types'
import { useCart, type CartItem } from '@/store/cart'
import { Breadcrumb, Icon, OptionButton, PhotoPair, Segmented, Seo, Skeleton, WhatsAppIcon, fieldArea } from '@/components/ui'
import { minOrderDate } from '@/components/ui/OrderFields'

type Jenis = 'satin' | 'skripsi' | 'custom'
const FINISH_LABEL: Record<Finish, string> = {
  non_gliter: 'Non Gliter',
  gliter: 'Gliter',
  skripsi_klien_gliter: 'Kertas dari kamu + gliter',
  skripsi_klien_non_gliter: 'Kertas dari kamu, non gliter',
  skripsi_full_non_gliter: 'Full kertas skripsi',
}
const JENIS: { id: Jenis; name: string; sub: string; img: string }[] = [
  { id: 'satin', name: 'Buket Satin', sub: 'Mulai Rp35.000', img: '/demo/jenis-satin.webp' },
  { id: 'skripsi', name: 'Buket Skripsi', sub: 'Mulai Rp45.000', img: '/demo/jenis-skripsi.webp' },
  { id: 'custom', name: 'Custom lainnya', sub: 'Harga via WhatsApp', img: '/demo/jenis-custom.webp' },
]
const DEFAULT_SLOTS = ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00']

function Step({ n, title, right, children, id }: { n: number; title: string; right?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-border py-lg first:pt-0 lg:py-[28px]">
      <div className="mb-md flex items-center justify-between gap-sm">
        <h2 className="flex items-center gap-sm font-h3 text-body-lg font-bold text-text lg:text-h3 lg:font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary font-label text-label text-surface lg:size-7">{n}</span>{title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  )
}

function PriceTable({ options, onClose }: { options: BuilderOption[]; onClose: () => void }) {
  const finishes = [...new Set(options.map((o) => o.finish))]
  const stems = [...new Set(options.map((o) => o.stems))].sort((a, b) => a - b)
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center" role="dialog" aria-modal="true" aria-label="Tabel harga">
      <button type="button" aria-label="Tutup" className="absolute inset-0 animate-fade-in bg-text/40" onClick={onClose} />
      <div className="relative max-h-[85dvh] animate-slide-up lg:animate-scale-in w-full max-w-[560px] overflow-y-auto rounded-t-xl bg-surface p-lg lg:rounded-2xl">
        <div className="mb-md flex items-center justify-between">
          <h2 className="font-h3 text-h3 text-text">Tabel harga lengkap</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="flex size-9 items-center justify-center rounded-full text-primary hover:bg-primary-soft"><Icon name="close" className="text-[22px]" /></button>
        </div>
        <table className="w-full font-body text-body-sm">
          <thead><tr className="border-b border-border text-left text-text-muted"><th className="py-sm font-semibold">Tangkai</th>{finishes.map((f) => <th key={f} className="py-sm text-right font-semibold">{FINISH_LABEL[f]}</th>)}</tr></thead>
          <tbody>
            {stems.map((s) => (
              <tr key={s} className="border-b border-border last:border-0">
                <td className="py-sm font-semibold text-text">{s} tangkai</td>
                {finishes.map((f) => { const o = options.find((x) => x.stems === s && x.finish === f); return <td key={f} className="py-sm text-right tabular-nums text-primary">{o ? rupiah(o.price) : '-'}</td> })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function RakitBuket() {
  const [sp, setSp] = useSearchParams()
  const jenis: Jenis = (['satin', 'skripsi', 'custom'] as const).find((j) => j === sp.get('jenis')) ?? 'satin'
  const { data: s } = useSettings()
  const { data: hero } = useBanners('rakit_hero')
  const builder = useBuilder(jenis === 'skripsi' ? 'skripsi' : 'satin')
  const product = builder.data?.product
  const options = useMemo(() => builder.data?.options ?? [], [builder.data])
  const { data: addons } = useAddonsFor(jenis === 'custom' ? null : product)
  const add = useCart((st) => st.add)

  const finishes = useMemo(() => [...new Set(options.map((o) => o.finish))], [options])
  const [finish, setFinish] = useState<Finish | null>(null)
  const [stems, setStems] = useState<number | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [delivery, setDelivery] = useState<'antar' | 'ambil'>('antar')
  const [card, setCard] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [custom, setCustom] = useState({ kind: '', budget: '' })
  const [table, setTable] = useState(false)

  const f = finish ?? (finishes.includes('gliter') ? 'gliter' : finishes[0]) ?? null
  const forFinish = options.filter((o) => o.finish === f)
  useEffect(() => { if (stems === null && forFinish.length) setStems(forFinish.find((o) => o.stems === 15)?.stems ?? forFinish[0].stems) }, [forFinish, stems])
  const opt = forFinish.find((o) => o.stems === stems) ?? null
  const chosen = (addons ?? []).filter((a) => picked.includes(a.id))
  const total = (opt?.price ?? 0) + chosen.reduce((n, a) => n + a.price, 0)
  const minDate = minOrderDate(s, { ready: true })
  const slots = s?.delivery_slots ?? DEFAULT_SLOTS
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const heroImg = hero?.[0]?.image_desktop
  const jenisInfo = JENIS.find((j) => j.id === jenis)!
  const summary = jenis === 'custom' ? `Custom${custom.kind ? ` · ${custom.kind}` : ''}` : `${jenisInfo.name}${f ? ` · ${FINISH_LABEL[f]}` : ''}${opt ? ` · ${opt.stems} tangkai` : ''}`

  const setJenis = (j: Jenis) => { setSp({ jenis: j }, { replace: true }); setFinish(null); setStems(null); setPicked([]) }
  const toggle = (id: number) => setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!date) e.date = 'Pilih tanggal kirim.'
    else if (date < minDate) e.date = date < todayISO(0) ? 'Tanggal sudah lewat.' : 'Same-day sudah tutup, pilih tanggal lain.'
    if (!slot) e.slot = 'Pilih jam kirim.'
    setErrors(e)
    if (Object.keys(e).length) document.getElementById('step-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return !Object.keys(e).length
  }
  const toItem = (): Omit<CartItem, 'key' | 'qty'> | null => {
    if (!product || !opt) return null
    return {
      productId: product.id, slug: product.slug, name: jenisInfo.name, image: product.images?.[0]?.url ?? jenisInfo.img,
      option: `${FINISH_LABEL[opt.finish]} · ${opt.stems} tangkai`, unitPrice: total,
      addons: chosen.map((a) => ({ name: a.name, price: a.price })), cardMessage: card, note, isRakit: true,
    }
  }
  const submit = (mode: 'wa' | 'cart') => {
    if (jenis === 'custom') {
      if (!validate()) return
      window.open(waLink(s?.wa_number, customRequestMessage({ ...custom, date, slot, delivery, note, card })), '_blank', 'noopener')
      return
    }
    const it = toItem()
    if (!it) { document.getElementById('step-tangkai')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    if (mode === 'cart') { add(it); return }
    if (!validate()) return
    window.open(waLink(s?.wa_number, singleOrderMessage({ ...it, key: '', qty: 1 }, { date, slot, delivery })), '_blank', 'noopener')
  }

  const detailStep = (n: number) => (
    <section id="step-detail" className="scroll-mt-28 pt-lg lg:pt-[28px]">
      <div className="flex flex-col gap-md rounded-2xl border border-border bg-surface p-md lg:p-lg">
        <h2 className="flex items-center gap-sm font-h3 text-body-lg font-bold text-text lg:text-h3 lg:font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary font-label text-label text-surface lg:size-7">{n}</span>Detail pesanan
        </h2>
        <div className="grid gap-md lg:grid-cols-2 lg:gap-lg">
          <div className="flex flex-col gap-xs">
            <label htmlFor="r-date" className="font-label text-label text-text">Tanggal kirim</label>
            <input id="r-date" type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)}
              className={cn('rounded-full bg-surface px-md py-2 font-body text-body-sm focus:ring-0', errors.date ? 'border-2 border-danger' : 'border-border focus:border-primary')} />
            <span className={cn('font-label text-label font-normal', errors.date ? 'text-danger' : 'text-text-muted')}>{errors.date ?? `Same-day untuk pesanan sebelum ${cutoff} WIB`}</span>
          </div>
          {s?.allow_pickup !== false && (
            <div className="order-last flex flex-col gap-xs lg:order-none">
              <span className="font-label text-label text-text">Pengiriman</span>
              <Segmented value={delivery} onChange={setDelivery} options={[{ value: 'antar', label: 'Diantar' }, { value: 'ambil', label: 'Ambil sendiri' }]} />
            </div>
          )}
          <div className="flex flex-col gap-xs lg:col-span-2">
            <span className="font-label text-label text-text">Jam kirim</span>
            <div className="grid grid-cols-2 gap-sm lg:flex lg:flex-wrap">
              {slots.map((t) => <OptionButton key={t} active={slot === t} onClick={() => setSlot(t)} className="py-1 lg:px-md">{t}</OptionButton>)}
            </div>
            {errors.slot && <span className="font-label text-label text-danger">{errors.slot}</span>}
          </div>
          <div className="flex flex-col gap-xs lg:col-span-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="r-card" className="font-label text-label text-text">Kartu ucapan gratis</label>
              <span className="font-label text-label font-normal text-text-muted">{card.length}/150</span>
            </div>
            <textarea id="r-card" rows={3} maxLength={150} value={card} onChange={(e) => setCard(e.target.value)} placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu." className={cn(fieldArea, 'rounded-[16px]')} />
          </div>
          <div className="flex flex-col gap-xs lg:col-span-2">
            <label htmlFor="r-note" className="font-label text-label text-text">{jenis === 'custom' ? 'Ceritakan buket yang kamu mau' : 'Catatan warna / wrapping'}</label>
            <input id="r-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={jenis === 'custom' ? 'Isi, warna, ukuran, atau link referensi' : 'Wrapping biru muda, pita pink'} className="rounded-full border-border bg-surface px-md py-2 font-body text-body-sm focus:border-primary focus:ring-0" />
          </div>
        </div>
      </div>
    </section>
  )

  return (
    <>
      <Seo title="Rakit Buket" description="Rakit buket satin atau skripsi sendiri, harga langsung muncul. Atau pilih Custom lainnya." />

      {/* hero desktop */}
      {/* hero: HP teks lalu foto, tablet & desktop dua kolom */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-[1200px] gap-lg px-md pb-xl pt-md md:grid-cols-12 md:items-center md:px-lg md:py-xl lg:gap-xl lg:py-[52px]">
          <div className="flex animate-fade-up flex-col md:col-span-6">
            <Breadcrumb items={[{ to: '/', label: 'Beranda' }, { label: 'Rakit Buket' }]} />
            <h1 className="mt-xs font-display text-[30px] md:mt-md md:text-[38px] lg:text-[48px] font-extrabold leading-[1.15] tracking-tight text-text">Rakit Buket Sesuai Keinginanmu</h1>
            <p className="mt-xs max-w-[500px] font-body text-body-sm text-text-muted md:mt-md md:text-body-md">Pilih jenis, jumlah tangkai, dan tambahan, harga langsung muncul. Mau yang beda? Pilih Custom lainnya.</p>
            <p className="mt-md hidden gap-lg font-body text-body-sm font-semibold text-text lg:flex"><span>Harga otomatis</span><span>Bisa same-day</span><span>Kartu ucapan gratis</span></p>
            <div className="mt-lg hidden flex-wrap items-center gap-x-lg gap-y-sm md:flex">
              <a href="#rakit" className="inline-flex items-center rounded-full bg-primary px-xl py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90">Mulai Rakit</a>
              <Link to="/galeri" className="font-body text-body-sm font-semibold text-primary hover:underline">Lihat contoh di Galeri</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[440px] animate-[scale-in_0.8s_var(--ease-soft)_0.2s_both] md:col-span-6 md:max-w-none">
            <div className="relative ml-auto max-w-[556px] pl-md pt-md">
              <div className="absolute inset-0 bottom-md right-md rounded-[32px] bg-primary-soft" aria-hidden="true" />
              {heroImg
                ? <img src={heroImg} alt="Buket satin rakitan Ittarista" fetchPriority="high" className="relative aspect-[538/358] w-full rounded-[28px] object-cover" />
                : <PhotoPair eager left="/foto/bunga-pastel-mix.webp" right="/foto/boneka-mawar-biru.webp" alt="Buket rakitan Ittarista dengan bunga pastel dan mawar biru" className="relative aspect-[538/400] pb-[6%]" />}
              <span className="absolute right-md top-[40px] animate-float rounded-full bg-surface px-md py-1.5 font-body text-body-sm font-bold text-text shadow">Mulai Rp35.000</span>
            </div>
          </div>
        </div>
      </section>

      <div id="rakit" className="mx-auto grid w-full max-w-[1200px] scroll-mt-24 gap-xl px-md pb-[150px] pt-lg lg:grid-cols-[660fr_462fr] lg:gap-[34px] lg:px-lg lg:pb-2xl lg:pt-[32px]">
        <div className="min-w-0">
          <Step n={1} title="Pilih jenis buket">
            <div className="no-scrollbar -mx-md flex gap-sm overflow-x-auto px-md md:mx-0 md:grid md:grid-cols-3 md:gap-md md:px-0">
              {JENIS.map((j) => (
                <button key={j.id} type="button" onClick={() => setJenis(j.id)} aria-pressed={jenis === j.id}
                  className={cn('flex w-[44%] shrink-0 flex-col gap-sm rounded-[16px] border bg-surface p-sm text-left transition-colors md:w-auto lg:flex-row lg:items-center lg:gap-sm',
                    jenis === j.id ? 'border-2 border-secondary bg-secondary-soft/60' : 'border-border hover:border-primary/40')}>
                  <img src={j.img} alt="" className="aspect-[4/3] w-full rounded-xl object-cover lg:size-[48px] lg:aspect-square" />
                  <span className="min-w-0">
                    <span className="block font-body text-body-sm font-bold text-text lg:text-[15px]">{j.name}</span>
                    <span className={cn('block font-label text-label', j.id === 'custom' ? 'text-primary' : 'text-secondary-deep')}>{j.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </Step>

          {jenis === 'custom' ? (
            <>
              <Step n={2} title="Jenis buket">
                <div className="flex flex-wrap gap-sm">{['Uang', 'Snack', 'Boneka', 'Bunga', 'Lainnya'].map((k) => <OptionButton key={k} active={custom.kind === k} onClick={() => setCustom({ ...custom, kind: k })} className="px-md py-2">{k}</OptionButton>)}</div>
              </Step>
              <Step n={3} title="Kisaran budget">
                <div className="flex flex-wrap gap-sm">{['< Rp100rb', 'Rp100–200rb', 'Rp200–350rb', '> Rp350rb'].map((b) => <OptionButton key={b} active={custom.budget === b} onClick={() => setCustom({ ...custom, budget: b })} className="px-md py-2">{b}</OptionButton>)}</div>
                <p className="mt-md font-body text-body-sm text-text-muted">Punya foto referensi? Kirim langsung di chat WhatsApp setelah menekan tombol kirim.</p>
              </Step>
              {detailStep(4)}
            </>
          ) : builder.isLoading ? (
            <div role="status" aria-label="Memuat pilihan" className="flex flex-col gap-lg py-lg">
              {[0, 1, 2].map((k) => (
                <div key={k} className="flex flex-col gap-sm">
                  <Skeleton className="h-5 w-40" />
                  <div className="grid grid-cols-3 gap-sm md:grid-cols-4 lg:grid-cols-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <Step n={2} title={jenis === 'skripsi' ? 'Pilih jenis kertas' : 'Pilih finishing'}>
                <div className="flex flex-wrap gap-sm">
                  {finishes.map((x) => <OptionButton key={x} active={x === f} onClick={() => { setFinish(x); setStems(null) }} className="px-lg py-2">{FINISH_LABEL[x]}</OptionButton>)}
                </div>
              </Step>
              <Step n={3} id="step-tangkai" title="Jumlah tangkai" right={<span className="font-label text-label font-normal text-text-muted">{f ? <><span className="hidden lg:inline">Harga varian </span>{FINISH_LABEL[f]}</> : ''}</span>}>
                <div className="grid grid-cols-2 gap-sm md:grid-cols-4 lg:grid-cols-5">
                  {forFinish.map((o) => (
                    <button key={o.id} type="button" onClick={() => setStems(o.stems)} aria-pressed={stems === o.stems}
                      className={cn('rounded-[14px] border bg-surface px-sm py-2 text-center lg:rounded-full', stems === o.stems ? 'border-2 border-secondary bg-secondary-soft/60' : 'border-border hover:border-primary/40')}>
                      <span className={cn('block font-body text-body-sm font-bold', stems === o.stems ? 'text-secondary-deep' : 'text-text')}>{o.stems} tangkai</span>
                      <span className={cn('block font-label text-label', stems === o.stems ? 'text-secondary-deep' : 'text-primary')}>{rupiah(o.price)}</span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setTable(true)} className="mt-md font-body text-body-sm font-semibold text-primary underline lg:hidden">Lihat tabel harga lengkap</button>
              </Step>
              {!!addons?.length && (
                <Step n={4} title="Tambahan (opsional)">
                  <div className="grid gap-sm lg:grid-cols-2">
                    {addons.map((a) => {
                      const on = picked.includes(a.id)
                      return (
                        <label key={a.id} className={cn('flex cursor-pointer items-center gap-sm rounded-full border bg-surface px-md py-2', on ? 'border-2 border-secondary bg-secondary-soft/50' : 'border-border')}>
                          <input type="checkbox" checked={on} onChange={() => toggle(a.id)} className="size-4 rounded border-border text-secondary-deep focus:ring-0" />
                          <span className="flex-1 font-body text-body-sm font-semibold text-text">{a.name}</span>
                          <span className="font-label text-label text-primary">+{rupiah(a.price)}</span>
                        </label>
                      )
                    })}
                  </div>
                </Step>
              )}
              {detailStep(addons?.length ? 5 : 4)}
            </>
          )}
        </div>

        {/* ringkasan desktop */}
        <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <div className="rounded-2xl border border-border bg-surface p-lg">
            <div className="flex items-center gap-md">
              <img src={jenisInfo.img} alt="" className="size-[80px] rounded-xl object-cover" />
              <div>
                <span className="font-label text-label text-secondary-deep">Ringkasan Buket</span>
                <p className="font-body text-body-md font-bold text-text">{summary}</p>
              </div>
            </div>
            <ul className="mt-md flex flex-col gap-sm border-y border-border py-md font-body text-body-sm">
              {jenis === 'custom' ? (
                <li className="flex justify-between"><span className="text-text-muted">Budget</span><span className="font-semibold text-text">{custom.budget || '-'}</span></li>
              ) : (
                <>
                  <li className="flex justify-between gap-md"><span className="text-text-muted">{opt ? `${jenisInfo.name} ${FINISH_LABEL[opt.finish]} (${opt.stems} tangkai)` : 'Pilih jumlah tangkai'}</span><span className="font-semibold tabular-nums text-text">{opt ? rupiah(opt.price) : '-'}</span></li>
                  {chosen.map((a) => <li key={a.id} className="flex justify-between"><span className="text-text-muted">Tambahan: {a.name}</span><span className="font-semibold tabular-nums text-text">+{rupiah(a.price)}</span></li>)}
                </>
              )}
            </ul>
            <div className="mt-md flex items-baseline justify-between">
              <span className="font-body text-body-lg font-bold text-text">Total</span>
              <span className="font-display text-[30px] font-bold tabular-nums text-primary">{jenis === 'custom' ? 'Via WhatsApp' : opt ? rupiah(total) : '—'}</span>
            </div>
            <p className="font-body text-body-sm text-text-muted">Belum termasuk ongkir, dikonfirmasi admin via WhatsApp</p>
            <div className="mt-md flex flex-col gap-sm">
              {jenis !== 'custom' && (
                <button type="button" disabled={!opt} onClick={() => submit('cart')} className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-secondary-deep py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90 disabled:opacity-50">
                  <Icon name="shopping_bag" className="text-[18px]" />Tambah ke Keranjang
                </button>
              )}
              <button type="button" onClick={() => submit('wa')} className="inline-flex w-full items-center justify-center gap-xs rounded-full bg-primary py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90">
                <WhatsAppIcon className="size-4" />{jenis === 'custom' ? 'Kirim Request via WhatsApp' : 'Pesan via WhatsApp'}
              </button>
            </div>
            {jenis !== 'custom' && <button type="button" onClick={() => setTable(true)} className="mt-md w-full text-center font-body text-body-sm font-semibold text-primary underline">Lihat tabel harga lengkap</button>}
          </div>
        </aside>
      </div>

      {/* bar bawah mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-md pb-md pt-sm backdrop-blur lg:hidden">
        <div className="flex items-end justify-between gap-sm">
          <div className="min-w-0">
            <p className="truncate font-label text-label font-normal text-text">{summary}</p>
            <p className="font-price text-body-lg font-bold text-primary">{jenis === 'custom' ? 'Harga via WhatsApp' : `Total ${opt ? rupiah(total) : '—'}`}</p>
          </div>
          <span className="shrink-0 pb-1 font-label text-label font-normal text-text-muted">Belum termasuk ongkir</span>
        </div>
        <div className={cn('mt-xs grid gap-sm', jenis === 'custom' ? 'grid-cols-1' : 'grid-cols-2')}>
          {jenis !== 'custom' && <button type="button" disabled={!opt} onClick={() => submit('cart')} className="rounded-full bg-secondary-deep py-2.5 font-body text-body-sm font-semibold text-surface disabled:opacity-50">Tambah ke Keranjang</button>}
          <button type="button" onClick={() => submit('wa')} className="inline-flex items-center justify-center gap-xs rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface"><WhatsAppIcon className="size-4" />{jenis === 'custom' ? 'Kirim Request via WhatsApp' : 'Pesan via WhatsApp'}</button>
        </div>
      </div>

      {table && <PriceTable options={options} onClose={() => setTable(false)} />}
    </>
  )
}
