import { useEffect, useMemo, useState } from 'react'
import { RakitHero } from './rakit/RakitHero'
import { RakitMobileBar, RakitSummary } from './rakit/RakitSummary'
import { useSearchParams } from 'react-router'
import { useAddonsFor, useBanners, useBuilder, useSettings } from '@/lib/api'
import { cn, rupiah, todayISO } from '@/lib/format'
import { customRequestMessage, singleOrderMessage, waLink } from '@/lib/wa'
import type { Finish } from '@/lib/types'
import { useCart, type CartItem } from '@/store/cart'
import { OptionButton, Segmented, Seo, Skeleton, fieldArea } from '@/components/ui'
import { minOrderDate } from '@/components/ui/OrderFields'
import { PriceTable } from './rakit/PriceTable'
import { Step } from './rakit/Step'
import { DEFAULT_SLOTS, FINISH_LABEL, JENIS, Jenis } from './rakit/data'

export default function RakitBuket() {
  const [sp, setSp] = useSearchParams()
  const jenis: Jenis =
    (['satin', 'skripsi', 'custom'] as const).find((j) => j === sp.get('jenis')) ?? 'satin'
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
  useEffect(() => {
    if (stems === null && forFinish.length)
      setStems(forFinish.find((o) => o.stems === 15)?.stems ?? forFinish[0].stems)
  }, [forFinish, stems])
  const opt = forFinish.find((o) => o.stems === stems) ?? null
  const chosen = (addons ?? []).filter((a) => picked.includes(a.id))
  const total = (opt?.price ?? 0) + chosen.reduce((n, a) => n + a.price, 0)
  const minDate = minOrderDate(s, { ready: true })
  const slots = s?.delivery_slots ?? DEFAULT_SLOTS
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const heroImg = hero?.[0]?.image_desktop
  const jenisInfo = JENIS.find((j) => j.id === jenis)!
  const summary =
    jenis === 'custom'
      ? `Custom${custom.kind ? ` · ${custom.kind}` : ''}`
      : `${jenisInfo.name}${f ? ` · ${FINISH_LABEL[f]}` : ''}${opt ? ` · ${opt.stems} tangkai` : ''}`

  const setJenis = (j: Jenis) => {
    setSp({ jenis: j }, { replace: true })
    setFinish(null)
    setStems(null)
    setPicked([])
  }
  const toggle = (id: number) =>
    setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!date) e.date = 'Pilih tanggal kirim.'
    else if (date < minDate)
      e.date =
        date < todayISO(0) ? 'Tanggal sudah lewat.' : 'Same-day sudah tutup, pilih tanggal lain.'
    if (!slot) e.slot = 'Pilih jam kirim.'
    setErrors(e)
    if (Object.keys(e).length)
      document.getElementById('step-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return !Object.keys(e).length
  }
  const toItem = (): Omit<CartItem, 'key' | 'qty'> | null => {
    if (!product || !opt) return null
    return {
      productId: product.id,
      slug: product.slug,
      name: jenisInfo.name,
      image: product.images?.[0]?.url ?? jenisInfo.img,
      option: `${FINISH_LABEL[opt.finish]} · ${opt.stems} tangkai`,
      unitPrice: total,
      addons: chosen.map((a) => ({ name: a.name, price: a.price })),
      cardMessage: card,
      note,
      isRakit: true,
    }
  }
  const submit = (mode: 'wa' | 'cart') => {
    if (jenis === 'custom') {
      if (!validate()) return
      window.open(
        waLink(s?.wa_number, customRequestMessage({ ...custom, date, slot, delivery, note, card })),
        '_blank',
        'noopener',
      )
      return
    }
    const it = toItem()
    if (!it) {
      document
        .getElementById('step-tangkai')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (mode === 'cart') {
      add(it)
      return
    }
    if (!validate()) return
    window.open(
      waLink(
        s?.wa_number,
        singleOrderMessage({ ...it, key: '', qty: 1 }, { date, slot, delivery }),
      ),
      '_blank',
      'noopener',
    )
  }

  const detailStep = (n: number) => (
    <section id="step-detail" className="scroll-mt-28 pt-lg lg:pt-[28px]">
      <div className="flex flex-col gap-md rounded-2xl border border-border bg-surface p-md lg:p-lg">
        <h2 className="flex items-center gap-sm font-h3 text-body-lg font-bold text-text lg:text-h3 lg:font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-text font-label text-label text-surface lg:size-7">
            {n}
          </span>
          Detail pesanan
        </h2>
        <div className="grid gap-md lg:grid-cols-2 lg:gap-lg">
          <div className="flex flex-col gap-xs">
            <label htmlFor="r-date" className="font-label text-label text-text">
              Tanggal kirim
            </label>
            <input
              id="r-date"
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(
                'rounded-full bg-surface px-md py-2 font-body text-body-sm focus:ring-0',
                errors.date ? 'border-2 border-danger' : 'border-border focus:border-primary',
              )}
            />
            <span
              className={cn(
                'font-label text-label font-normal',
                errors.date ? 'text-danger' : 'text-text-muted',
              )}
            >
              {errors.date ?? `Same-day untuk pesanan sebelum ${cutoff} WIB`}
            </span>
          </div>
          {s?.allow_pickup !== false && (
            <div className="order-last flex flex-col gap-xs lg:order-none">
              <span className="font-label text-label text-text">Pengiriman</span>
              <Segmented
                value={delivery}
                onChange={setDelivery}
                options={[
                  { value: 'antar', label: 'Diantar' },
                  { value: 'ambil', label: 'Ambil sendiri' },
                ]}
              />
            </div>
          )}
          <div className="flex flex-col gap-xs lg:col-span-2">
            <span className="font-label text-label text-text">Jam kirim</span>
            <div className="grid grid-cols-2 gap-sm lg:flex lg:flex-wrap">
              {slots.map((t) => (
                <OptionButton
                  key={t}
                  active={slot === t}
                  onClick={() => setSlot(t)}
                  className="py-1 lg:px-md"
                >
                  {t}
                </OptionButton>
              ))}
            </div>
            {errors.slot && (
              <span className="font-label text-label text-danger">{errors.slot}</span>
            )}
          </div>
          <div className="flex flex-col gap-xs lg:col-span-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="r-card" className="font-label text-label text-text">
                Kartu ucapan gratis
              </label>
              <span className="font-label text-label font-normal text-text-muted">
                {card.length}/150
              </span>
            </div>
            <textarea
              id="r-card"
              rows={3}
              maxLength={150}
              value={card}
              onChange={(e) => setCard(e.target.value)}
              placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu."
              className={cn(fieldArea, 'rounded-[16px]')}
            />
          </div>
          <div className="flex flex-col gap-xs lg:col-span-2">
            <label htmlFor="r-note" className="font-label text-label text-text">
              {jenis === 'custom' ? 'Ceritakan buket yang kamu mau' : 'Catatan warna / wrapping'}
            </label>
            <input
              id="r-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                jenis === 'custom'
                  ? 'Isi, warna, ukuran, atau link referensi'
                  : 'Wrapping biru muda, pita pink'
              }
              className="rounded-full border-border bg-surface px-md py-2 font-body text-body-sm focus:border-primary focus:ring-0"
            />
          </div>
        </div>
      </div>
    </section>
  )

  return (
    <>
      <Seo
        title="Rakit Buket"
        description="Rakit buket satin atau skripsi sendiri, harga langsung muncul. Atau pilih Custom lainnya."
      />

      {/* hero desktop */}
      <RakitHero photo={heroImg} />

      <div
        id="rakit"
        className="mx-auto grid w-full max-w-[1200px] scroll-mt-24 gap-xl px-md pt-lg pb-[150px] lg:grid-cols-[660fr_462fr] lg:gap-[34px] lg:px-lg lg:pt-[32px] lg:pb-2xl"
      >
        <div className="min-w-0">
          <Step n={1} title="Pilih jenis buket">
            <div className="no-scrollbar -mx-md flex gap-sm overflow-x-auto px-md md:mx-0 md:grid md:grid-cols-3 md:gap-md md:px-0">
              {JENIS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => setJenis(j.id)}
                  aria-pressed={jenis === j.id}
                  className={cn(
                    'flex w-[44%] shrink-0 flex-col gap-sm rounded-[16px] border bg-surface p-sm text-left transition-colors md:w-auto lg:flex-row lg:items-center lg:gap-sm',
                    jenis === j.id
                      ? 'border-2 border-text bg-surface'
                      : 'border-border hover:border-text/40',
                  )}
                >
                  <img
                    src={j.img}
                    alt=""
                    className="aspect-[4/3] w-full rounded-xl object-cover lg:aspect-square lg:size-[48px]"
                  />
                  <span className="min-w-0">
                    <span className="block font-body text-body-sm font-bold text-text lg:text-[15px]">
                      {j.name}
                    </span>
                    <span className="block font-label text-label text-text-muted">{j.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </Step>

          {jenis === 'custom' ? (
            <>
              <Step n={2} title="Jenis buket">
                <div className="flex flex-wrap gap-sm">
                  {['Uang', 'Snack', 'Boneka', 'Bunga', 'Lainnya'].map((k) => (
                    <OptionButton
                      key={k}
                      active={custom.kind === k}
                      onClick={() => setCustom({ ...custom, kind: k })}
                      className="px-md py-2"
                    >
                      {k}
                    </OptionButton>
                  ))}
                </div>
              </Step>
              <Step n={3} title="Kisaran budget">
                <div className="flex flex-wrap gap-sm">
                  {['< Rp100rb', 'Rp100–200rb', 'Rp200–350rb', '> Rp350rb'].map((b) => (
                    <OptionButton
                      key={b}
                      active={custom.budget === b}
                      onClick={() => setCustom({ ...custom, budget: b })}
                      className="px-md py-2"
                    >
                      {b}
                    </OptionButton>
                  ))}
                </div>
                <p className="mt-md font-body text-body-sm text-text-muted">
                  Punya foto referensi? Kirim langsung di chat WhatsApp setelah menekan tombol
                  kirim.
                </p>
              </Step>
              {detailStep(4)}
            </>
          ) : builder.isLoading ? (
            <div role="status" aria-label="Memuat pilihan" className="flex flex-col gap-lg py-lg">
              {[0, 1, 2].map((k) => (
                <div key={k} className="flex flex-col gap-sm">
                  <Skeleton className="h-5 w-40" />
                  <div className="grid grid-cols-3 gap-sm md:grid-cols-4 lg:grid-cols-5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Skeleton key={i} className="h-12 rounded-lg" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <Step n={2} title={jenis === 'skripsi' ? 'Pilih jenis kertas' : 'Pilih finishing'}>
                <div className="flex flex-wrap gap-sm">
                  {finishes.map((x) => (
                    <OptionButton
                      key={x}
                      active={x === f}
                      onClick={() => {
                        setFinish(x)
                        setStems(null)
                      }}
                      className="px-lg py-2"
                    >
                      {FINISH_LABEL[x]}
                    </OptionButton>
                  ))}
                </div>
              </Step>
              <Step
                n={3}
                id="step-tangkai"
                title="Jumlah tangkai"
                right={
                  <span className="font-label text-label font-normal text-text-muted">
                    {f ? (
                      <>
                        <span className="hidden lg:inline">Harga varian </span>
                        {FINISH_LABEL[f]}
                      </>
                    ) : (
                      ''
                    )}
                  </span>
                }
              >
                <div className="grid grid-cols-2 gap-sm md:grid-cols-4 lg:grid-cols-5">
                  {forFinish.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setStems(o.stems)}
                      aria-pressed={stems === o.stems}
                      className={cn(
                        'rounded-[14px] border bg-surface px-sm py-2 text-center lg:rounded-full',
                        stems === o.stems
                          ? 'border-2 border-text bg-surface'
                          : 'border-border hover:border-text/40',
                      )}
                    >
                      <span className="block font-body text-body-sm font-bold text-text">
                        {o.stems} tangkai
                      </span>
                      <span
                        className={cn(
                          'block font-label text-label tabular-nums',
                          stems === o.stems ? 'text-text' : 'text-text-muted',
                        )}
                      >
                        {rupiah(o.price)}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setTable(true)}
                  className="mt-md font-body text-body-sm font-semibold text-text underline lg:hidden"
                >
                  Lihat tabel harga lengkap
                </button>
              </Step>
              {!!addons?.length && (
                <Step n={4} title="Tambahan (opsional)">
                  <div className="grid gap-sm lg:grid-cols-2">
                    {addons.map((a) => {
                      const on = picked.includes(a.id)
                      return (
                        <label
                          key={a.id}
                          className={cn(
                            'flex cursor-pointer items-center gap-sm rounded-full border bg-surface px-md py-2',
                            on ? 'border-2 border-text bg-surface' : 'border-border',
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => toggle(a.id)}
                            className="size-4 rounded border-border text-text focus:ring-0"
                          />
                          <span className="flex-1 font-body text-body-sm font-semibold text-text">
                            {a.name}
                          </span>
                          <span className="font-label text-label text-text-muted tabular-nums">
                            +{rupiah(a.price)}
                          </span>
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

        <RakitSummary
          isCustom={jenis === 'custom'}
          jenis={jenisInfo}
          summary={summary}
          option={opt}
          addons={chosen}
          total={total}
          budget={custom.budget}
          onAddToCart={() => submit('cart')}
          onOrderWa={() => submit('wa')}
          onShowPriceTable={() => setTable(true)}
        />
      </div>

      <RakitMobileBar
        isCustom={jenis === 'custom'}
        summary={summary}
        option={opt}
        total={total}
        onAddToCart={() => submit('cart')}
        onOrderWa={() => submit('wa')}
      />

      {table && <PriceTable options={options} onClose={() => setTable(false)} />}
    </>
  )
}
