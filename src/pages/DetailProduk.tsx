import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { useAddonsFor, useProduct, useProducts, useSettings } from '@/lib/api'
import { cn, rupiah, todayISO } from '@/lib/format'
import { askStockMessage, singleOrderMessage, waLink } from '@/lib/wa'
import { useCart, type CartItem } from '@/store/cart'
import {
  Breadcrumb,
  ErrorNote,
  Icon,
  LabelBadge,
  OptionButton,
  ProductCard,
  Skeleton,
  Segmented,
  Seo,
  StatusDot,
  WhatsAppIcon,
  fieldArea,
} from '@/components/ui'
import { minOrderDate } from '@/components/ui/OrderFields'
import NotFound from './NotFound'
import { InfoList } from './detail/InfoList'
import { ProductGallery } from './detail/ProductGallery'

const DEFAULT_SLOTS = ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00']

export default function DetailProduk() {
  const { slug } = useParams()
  const { data: p, isLoading, error } = useProduct(slug)
  const { data: s } = useSettings()
  const { data: addons } = useAddonsFor(p)
  const { data: related } = useProducts({ excludeId: p?.id, limit: 4, featured: false })
  const add = useCart((st) => st.add)
  const [variantId, setVariantId] = useState<number | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [showAddons, setShowAddons] = useState(false)
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [delivery, setDelivery] = useState<'antar' | 'ambil'>('antar')
  const [card, setCard] = useState('')
  const [note, setNote] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const variant = useMemo(() => {
    const vs = p?.variants ?? []
    return (
      vs.find((v) => v.id === variantId) ??
      vs.find((v) => v.price === p?.base_price) ??
      vs[0] ??
      null
    )
  }, [p, variantId])
  if (isLoading)
    return (
      <div
        role="status"
        aria-label="Memuat produk"
        className="mx-auto w-full max-w-[1328px] px-md pt-md pb-2xl lg:px-lg lg:pt-lg"
      >
        <Skeleton className="mb-md h-4 w-56 lg:mb-[40px]" />
        <div className="flex flex-col gap-lg md:grid md:grid-cols-2 md:items-start md:gap-lg lg:grid-cols-[720fr_496fr] lg:gap-[64px]">
          <div className="flex flex-col gap-md">
            <Skeleton className="aspect-square w-full rounded-[24px] lg:aspect-[720/627]" />
            <div className="hidden gap-md lg:flex">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="size-[145px] rounded-[16px]" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-md">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="mt-md h-4 w-24" />
            <div className="flex gap-sm">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-11 w-32 rounded-full" />
            </div>
            <Skeleton className="mt-md h-24 w-full rounded-lg" />
            <Skeleton className="mt-md h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    )
  if (error) return <ErrorNote error={error} />
  if (!p) return <NotFound />

  const images = p.images ?? []
  const chosen = (addons ?? []).filter((a) => picked.includes(a.id))
  const unitPrice = (variant?.price ?? p.base_price) + chosen.reduce((n, a) => n + a.price, 0)
  const minDate = minOrderDate(s, {
    ready: p.status === 'ready',
    preorderDays: p.status === 'preorder' ? p.preorder_days : null,
  })
  const url = `${window.location.origin}/produk/${p.slug}`
  const soldOut = p.status === 'soldout'
  const slots = s?.delivery_slots ?? DEFAULT_SLOTS
  const cutoff = (s?.cutoff_time ?? '14:00').slice(0, 5).replace(':', '.')
  const crumbs = [
    { to: '/', label: 'Beranda' },
    { to: '/katalog', label: 'Katalog' },
    ...(p.category ? [{ to: `/katalog/${p.category.slug}`, label: p.category.name }] : []),
    { label: p.name },
  ]

  const item = (): Omit<CartItem, 'key' | 'qty'> => ({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    image: images[0]?.url ?? null,
    option: variant?.name ?? null,
    unitPrice,
    addons: chosen.map((a) => ({ name: a.name, price: a.price })),
    cardMessage: card,
    note,
    isRakit: false,
  })
  const validate = () => {
    const e: Record<string, string> = {}
    if (!date) e.date = 'Pilih tanggal kirim.'
    else if (date < minDate)
      e.date =
        date < todayISO(0) ? 'Tanggal sudah lewat.' : 'Same-day sudah tutup, pilih tanggal lain.'
    if (!slot) e.slot = 'Pilih jam kirim.'
    setErrors(e)
    return !Object.keys(e).length
  }
  const orderWa = () => {
    if (!validate()) {
      document.getElementById('jadwal')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const msg = singleOrderMessage({ ...item(), key: '', qty: 1 }, { date, slot, delivery }, url)
    window.open(waLink(s?.wa_number, msg), '_blank', 'noopener')
  }
  const toggle = (id: number) =>
    setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]))
  const dateHint =
    minDate > todayISO(0)
      ? `Paling cepat ${minDate.split('-').reverse().join('/')}.`
      : `Same-day untuk pesanan sebelum ${cutoff} WIB`

  const varianChips = !!p.variants?.length && (
    <div className="flex flex-wrap gap-sm">
      {p.variants.map((v) => (
        <OptionButton
          key={v.id}
          active={v.id === variant?.id}
          onClick={() => setVariantId(v.id)}
          className="px-md py-2 lg:px-[14px] lg:py-1.5"
        >
          {v.name}
        </OptionButton>
      ))}
    </div>
  )

  const soldPanel = (
    <div className="flex flex-col gap-md">
      <p className="font-body text-body-sm text-text">
        Maaf, buket ini sedang habis. Hubungi admin untuk menanyakan jadwal restock atau pesan model
        serupa secara custom.
      </p>
      <a
        href={waLink(s?.wa_number, askStockMessage(p.name, url))}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-full items-center justify-center gap-sm rounded-full bg-primary py-3 font-body text-body-sm font-semibold text-surface"
      >
        <WhatsAppIcon className="size-5" />
        Tanya stok via WhatsApp
      </a>
    </div>
  )

  return (
    <>
      <Seo
        title={p.name}
        description={p.description ?? `${p.name} — pesan via WhatsApp di Ittarista Bucket Jogja.`}
      />
      <div className="mx-auto w-full max-w-[1328px] px-md pt-md pb-2xl lg:px-lg lg:pt-[28px] lg:pb-[120px]">
        <Breadcrumb
          items={crumbs}
          className="mb-md text-label font-semibold lg:mb-[40px] lg:text-body-sm lg:font-normal"
        />

        <div className="flex animate-fade-up flex-col gap-lg md:grid md:grid-cols-2 md:items-start md:gap-lg lg:grid-cols-[720fr_496fr] lg:gap-[64px]">
          <ProductGallery product={p} />

          {/* ---------- kolom beli ---------- */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-sm lg:hidden">
              {soldOut ? (
                <>
                  <LabelBadge p={p} className="rounded-full bg-text-muted" />
                  <span className="font-label text-label text-text-muted">
                    Stok habis sementara
                  </span>
                </>
              ) : (
                <>
                  <LabelBadge p={p} className="rounded-md" />
                  <StatusDot p={p} />
                  <span className="-ml-1 font-label text-label text-text">
                    · {p.status === 'ready' ? 'Bisa same-day' : 'Pesan lebih awal'}
                  </span>
                </>
              )}
            </div>
            <h1
              className={cn(
                'mt-sm font-h1 text-[28px] leading-tight font-bold lg:-mt-1 lg:text-[32px]',
                soldOut ? 'text-text-muted' : 'text-text',
              )}
            >
              {p.name}
            </h1>
            <p
              className={cn(
                'mt-xs font-price text-[28px] font-bold tabular-nums lg:mt-sm lg:text-[24px]',
                soldOut ? 'text-text-muted' : 'text-primary',
              )}
            >
              {rupiah(variant?.price ?? p.base_price)}
              {p.compare_price && p.compare_price > p.base_price && (
                <s className="ml-sm text-body-md font-normal text-text-muted">
                  {rupiah(p.compare_price)}
                </s>
              )}
            </p>

            {soldOut ? (
              <div className="mt-md">{soldPanel}</div>
            ) : (
              <>
                {p.description && (
                  <p className="mt-sm font-body text-body-sm text-text-muted lg:mt-md lg:max-w-[440px] lg:text-body-md lg:text-text">
                    {p.description.split('\n')[0]}
                  </p>
                )}
                <p className="mt-sm hidden font-body text-label font-normal text-text-muted lg:block">
                  Kartu ucapan gratis · Antar radius {s?.service_radius_km ?? 10} km ·{' '}
                  {p.status === 'preorder'
                    ? `Pre-Order ${p.preorder_days ?? 1} hari`
                    : `Same-day sebelum ${cutoff}`}
                </p>
                <div className="mt-sm flex gap-md font-label text-label text-text lg:hidden">
                  <span className="inline-flex items-center gap-xs">
                    <Icon name="card_giftcard" className="text-[16px] text-secondary-deep" />
                    Kartu ucapan gratis
                  </span>
                  <span className="inline-flex items-center gap-xs">
                    <Icon name="local_shipping" className="text-[16px] text-secondary-deep" />
                    Antar radius {s?.service_radius_km ?? 10} km
                  </span>
                </div>

                {/* mobile: total & tombol (menempel di bawah saat digulir) */}
                <div className="sticky bottom-0 z-20 -mx-md mt-md border-y border-border bg-neutral/95 px-md py-sm backdrop-blur lg:hidden">
                  <div className="flex items-baseline justify-between">
                    <span className="font-label text-label text-text">
                      Total{' '}
                      <span className="font-price text-body-lg font-bold text-primary">
                        {rupiah(unitPrice)}
                      </span>
                    </span>
                    <span className="font-label text-label font-normal text-text-muted">
                      Belum termasuk ongkir
                    </span>
                  </div>
                  <div className="mt-xs grid grid-cols-2 gap-sm">
                    <button
                      type="button"
                      onClick={() => add(item())}
                      className="rounded-full bg-secondary-deep py-2.5 font-body text-body-sm font-semibold text-surface"
                    >
                      Tambah ke Keranjang
                    </button>
                    <button
                      type="button"
                      onClick={orderWa}
                      className="inline-flex items-center justify-center gap-xs rounded-full bg-primary py-2.5 font-body text-body-sm font-semibold text-surface"
                    >
                      <WhatsAppIcon className="size-4" />
                      Pesan via WhatsApp
                    </button>
                  </div>
                </div>

                {/* varian */}
                {varianChips && (
                  <div className="mt-md lg:mt-lg lg:border-t lg:border-border lg:pt-lg">
                    <p className="mb-sm hidden font-body text-body-sm font-semibold text-text lg:block">
                      Pilih varian
                    </p>
                    {varianChips}
                  </div>
                )}

                {/* tambahan */}
                {!!addons?.length && (
                  <div className="mt-lg lg:border-t lg:border-border lg:py-sm">
                    <p className="mb-sm font-body text-body-sm font-semibold text-text lg:hidden">
                      Tambahan (Opsional)
                    </p>
                    <button
                      type="button"
                      aria-expanded={showAddons}
                      onClick={() => setShowAddons((v) => !v)}
                      className="hidden w-full items-center justify-between py-xs font-body text-body-sm font-semibold text-text lg:flex"
                    >
                      <span>
                        Tambahan (opsional) —{' '}
                        {chosen.length ? `${chosen.length} dipilih` : 'Pilih tambahan'}
                      </span>
                      <Icon
                        name={showAddons ? 'expand_less' : 'expand_more'}
                        className="text-[22px] text-text-muted"
                      />
                    </button>
                    <ul className={cn('flex flex-col gap-sm lg:mt-sm', !showAddons && 'lg:hidden')}>
                      {addons.map((a) => {
                        const on = picked.includes(a.id)
                        return (
                          <li key={a.id}>
                            <label
                              className={cn(
                                'flex cursor-pointer items-center gap-sm rounded-xl border bg-surface px-sm py-2.5',
                                on
                                  ? 'border-2 border-secondary bg-secondary-soft/50'
                                  : 'border-border',
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={on}
                                onChange={() => toggle(a.id)}
                                className="size-4 rounded border-border text-secondary-deep focus:ring-0"
                              />
                              {a.image_url && (
                                <img
                                  src={a.image_url}
                                  alt=""
                                  className="size-7 rounded-md object-cover"
                                />
                              )}
                              <span className="flex-1 font-body text-body-sm text-text">
                                {a.name}
                              </span>
                              <span className="font-label text-label text-primary">
                                +{rupiah(a.price)}
                              </span>
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}

                {/* jadwal + kartu */}
                <div
                  id="jadwal"
                  className="mt-lg flex flex-col gap-md rounded-2xl border border-border bg-surface p-md lg:mt-0 lg:gap-0 lg:rounded-none lg:border-0 lg:border-t lg:bg-transparent lg:p-0 lg:pt-lg"
                >
                  <h2 className="font-h3 text-h3 text-text lg:hidden">Detail Pemesanan</h2>

                  {/* desktop: tanggal + jam berdampingan */}
                  <div className="hidden lg:block">
                    <p className="mb-sm font-body text-body-sm font-semibold text-text">
                      Tanggal & jam kirim
                    </p>
                    <div className="grid grid-cols-2 gap-sm">
                      <input
                        type="date"
                        min={minDate}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        aria-label="Tanggal kirim"
                        className={cn(
                          'rounded-full bg-surface px-md py-2.5 font-body text-body-sm focus:ring-0',
                          errors.date
                            ? 'border-2 border-danger'
                            : 'border-border focus:border-primary',
                        )}
                      />
                      <select
                        value={slot}
                        onChange={(e) => setSlot(e.target.value)}
                        aria-label="Jam kirim"
                        className={cn(
                          'rounded-full bg-surface px-md py-2.5 font-body text-body-sm focus:ring-0',
                          errors.slot
                            ? 'border-2 border-danger'
                            : 'border-border focus:border-primary',
                        )}
                      >
                        <option value="">Pilih jam</option>
                        {slots.map((t) => (
                          <option key={t} value={t}>
                            {t} WIB
                          </option>
                        ))}
                      </select>
                    </div>
                    <p
                      className={cn(
                        'mt-xs font-label text-label font-normal',
                        errors.date || errors.slot ? 'text-danger' : 'text-text-muted',
                      )}
                    >
                      {errors.date ?? errors.slot ?? dateHint}
                    </p>
                  </div>

                  {/* mobile: tanggal lalu tombol jam */}
                  <div className="flex flex-col gap-xs lg:hidden">
                    <label
                      htmlFor="m-date"
                      className="font-body text-body-sm font-semibold text-text"
                    >
                      Tanggal kirim
                    </label>
                    <input
                      id="m-date"
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={cn(
                        'rounded-full bg-surface px-md py-2 font-body text-body-sm focus:ring-0',
                        errors.date ? 'border-2 border-danger' : 'border-border',
                      )}
                    />
                    <span
                      className={cn(
                        'font-label text-label font-normal',
                        errors.date ? 'text-danger' : 'text-text-muted',
                      )}
                    >
                      {errors.date ?? dateHint}
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs lg:hidden">
                    <span className="font-body text-body-sm font-semibold text-text">
                      Jam kirim
                    </span>
                    <div className="grid grid-cols-2 gap-sm">
                      {slots.map((t) => (
                        <OptionButton
                          key={t}
                          active={slot === t}
                          onClick={() => setSlot(t)}
                          className="py-1.5"
                        >
                          {t}
                        </OptionButton>
                      ))}
                    </div>
                    {errors.slot && (
                      <span className="font-label text-label text-danger">{errors.slot}</span>
                    )}
                  </div>

                  <div className="lg:mt-lg lg:border-t lg:border-border lg:pt-md">
                    <div className="mb-xs flex items-baseline justify-between">
                      <label
                        htmlFor="d-card"
                        className="font-body text-body-sm font-semibold text-text"
                      >
                        Kartu ucapan (gratis)
                      </label>
                      <span className="font-label text-label font-normal text-text-muted">
                        {card.length}/150
                      </span>
                    </div>
                    <textarea
                      id="d-card"
                      rows={3}
                      maxLength={150}
                      value={card}
                      onChange={(e) => setCard(e.target.value)}
                      placeholder="Contoh: Selamat wisuda, Dina! Bangga banget sama kamu."
                      className={cn(fieldArea, 'rounded-[16px]')}
                    />
                  </div>

                  <div className="flex flex-col gap-xs lg:hidden">
                    <label
                      htmlFor="m-note"
                      className="font-body text-body-sm font-semibold text-text"
                    >
                      Catatan untuk penjual (opsional)
                    </label>
                    <input
                      id="m-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Contoh: dominan warna pink"
                      className="rounded-full border-border bg-surface px-md py-2 font-body text-body-sm focus:ring-0"
                    />
                  </div>
                  <div className="hidden lg:mt-md lg:block lg:border-t lg:border-border lg:pt-md">
                    {showNote ? (
                      <input
                        autoFocus
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Catatan untuk penjual, mis. dominan warna pink"
                        aria-label="Catatan"
                        className="w-full rounded-full border-border bg-surface px-md py-2.5 font-body text-body-sm focus:border-primary focus:ring-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowNote(true)}
                        className="font-body text-body-sm font-semibold text-primary"
                      >
                        + Tambah catatan
                      </button>
                    )}
                  </div>

                  {s?.allow_pickup !== false && (
                    <div className="flex flex-col gap-xs lg:hidden">
                      <span className="font-body text-body-sm font-semibold text-text">
                        Pengiriman
                      </span>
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
                </div>

                {/* desktop: total */}
                <div className="mt-lg hidden border-t border-border pt-lg lg:block">
                  <div className="flex items-baseline justify-between">
                    <span className="font-body text-body-md font-semibold text-text">Total</span>
                    <span className="font-display text-[28px] font-bold text-primary tabular-nums">
                      {rupiah(unitPrice)}
                    </span>
                  </div>
                  <p className="mt-sm font-label text-label font-normal text-text-muted">
                    Belum termasuk ongkir, dikonfirmasi admin via WhatsApp.
                  </p>
                  <div className="mt-md flex flex-col gap-sm">
                    <button
                      type="button"
                      onClick={orderWa}
                      className="w-full rounded-full bg-primary py-3 font-body text-body-sm font-semibold text-surface hover:opacity-90"
                    >
                      Pesan via WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => add(item())}
                      className="w-full rounded-full border border-primary py-3 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft"
                    >
                      Tambah ke Keranjang
                    </button>
                  </div>
                </div>
              </>
            )}
            {!soldOut && (
              <div className="mt-lg lg:hidden">
                <InfoList p={p} mobile />
              </div>
            )}
          </div>
        </div>

        {!!related?.length && !soldOut && (
          <section data-reveal className="mt-2xl lg:mt-[88px]">
            <h2 className="mb-md font-h2 text-[24px] font-bold text-text lg:mb-lg lg:text-[24px]">
              Kamu mungkin suka
            </h2>
            <div className="no-scrollbar -mx-md flex gap-md overflow-x-auto px-md md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:gap-[28px]">
              {related.map((r, i) => (
                <div key={r.id} className="w-[200px] shrink-0 md:w-auto">
                  <ProductCard p={r} i={i + 1} variant="mini" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
