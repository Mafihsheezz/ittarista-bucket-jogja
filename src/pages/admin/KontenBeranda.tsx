import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db, errMsg, uploadImage } from '@/lib/admin'
import { cn, rupiah } from '@/lib/format'
import type { Banner, Product } from '@/lib/types'
import { aBtn, aCard } from '@/components/admin/SimpleCrud'
import { HeaderAction, SortList, useToast } from '@/components/admin/kit'
import { Icon, Spinner } from '@/components/ui'

type Place = Banner['placement']
type Tag = { label: string; product_id: number | null }
type Lite = Pick<
  Product,
  'id' | 'name' | 'base_price' | 'is_featured' | 'sort_order' | 'price_type'
>
const MAX_BEST = 8
export const DEFAULT_HERO = {
  title: 'Buket cantik untuk setiap momen',
  subtitle: 'Satin, snack, uang, boneka & custom. Antar se-Jogja, bisa same-day.',
  cta_primary: 'Lihat Katalog',
  cta_secondary: 'Rakit Buket',
  tags: [
    { label: 'Satin 15 tangkai Rp170.000', product_id: null },
    { label: 'Snack mulai Rp23.000', product_id: null },
    { label: 'Bisa same-day', product_id: null },
  ] as Tag[],
}
const blank = (placement: Place): Partial<Banner> => ({ placement, is_active: true, sort_order: 0 })

function PhotoField({
  label,
  value,
  onChange,
  folder = 'konten',
  hint,
}: {
  label: string
  value: string | null | undefined
  onChange: (v: string | null) => void
  folder?: string
  hint?: string
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const name = value ? decodeURIComponent(value.split('/').pop() ?? '').replace(/^\d+-/, '') : ''
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-neutral p-3">
        <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
          {value && <img src={value} alt="" className="size-full object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-text">
            {name || 'Belum ada foto'}
          </span>
          <label className="cursor-pointer text-xs font-semibold text-primary underline">
            {busy ? 'Mengunggah…' : value ? 'Ganti foto' : 'Unggah foto'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setBusy(true)
                setErr('')
                try {
                  onChange((await uploadImage(f, folder)).url)
                } catch (x) {
                  setErr(errMsg(x))
                } finally {
                  setBusy(false)
                }
              }}
            />
          </label>
          {value && (
            <button
              type="button"
              className="ml-3 text-xs text-text-muted hover:text-danger"
              onClick={() => onChange(null)}
            >
              Hapus
            </button>
          )}
        </span>
      </div>
      {(err || hint) && (
        <p className={cn('mt-1 text-xs', err ? 'text-danger' : 'text-text-muted')}>{err || hint}</p>
      )}
    </div>
  )
}

export default function KontenBeranda() {
  const qc = useQueryClient()
  const toast = useToast()
  const banners = useQuery({
    queryKey: ['admin', 'banners'],
    queryFn: async () =>
      (await db().from('banners').select('*').order('sort_order').order('id')).data as Banner[],
  })
  const prods = useQuery({
    queryKey: ['admin', 'products-best'],
    queryFn: async () =>
      (
        await db()
          .from('products')
          .select('id,name,base_price,is_featured,sort_order,price_type')
          .eq('price_type', 'fixed')
          .order('sort_order')
      ).data as Lite[],
  })
  const [hero, setHero] = useState<Partial<Banner>>(blank('beranda_hero'))
  const [others, setOthers] = useState<Record<'katalog_hero' | 'rakit_hero', Partial<Banner>>>({
    katalog_hero: blank('katalog_hero'),
    rakit_hero: blank('rakit_hero'),
  })
  const [tags, setTags] = useState<Tag[]>(DEFAULT_HERO.tags)
  const [best, setBest] = useState<number[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!banners.data) return
    const pick = (p: Place) => banners.data.find((b) => b.placement === p)
    const h = pick('beranda_hero')
    setHero(h ?? blank('beranda_hero'))
    setTags(
      [0, 1, 2].map(
        (i) => h?.tags?.[i] ?? (h ? { label: '', product_id: null } : DEFAULT_HERO.tags[i]),
      ),
    )
    setOthers({
      katalog_hero: pick('katalog_hero') ?? blank('katalog_hero'),
      rakit_hero: pick('rakit_hero') ?? blank('rakit_hero'),
    })
  }, [banners.data])
  useEffect(() => {
    if (prods.data)
      setBest(
        prods.data
          .filter((p) => p.is_featured)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((p) => p.id),
      )
  }, [prods.data])

  const byId = new Map((prods.data ?? []).map((p) => [p.id, p]))
  const bestRows = best.map((id) => byId.get(id)).filter(Boolean) as Lite[]
  const setH = <K extends keyof Banner>(k: K, v: Banner[K] | null) =>
    setHero((h) => ({ ...h, [k]: v }))
  const upsert = async (b: Partial<Banner>) => {
    const { id, ...rest } = b
    const q = id
      ? db().from('banners').update(rest).eq('id', id)
      : db().from('banners').insert(rest)
    const { error: dbError } = await q
    if (dbError) throw new Error(dbError.message)
  }

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      await upsert({
        ...hero,
        tags: tags
          .filter((t) => t.label.trim())
          .map((t) => ({ label: t.label.trim(), product_id: t.product_id })),
      })
      for (const o of Object.values(others)) if (o.id || o.image_desktop) await upsert(o)
      const was = (prods.data ?? []).filter((p) => p.is_featured).map((p) => p.id)
      const off = was.filter((id) => !best.includes(id))
      if (off.length) await db().from('products').update({ is_featured: false }).in('id', off)
      await Promise.all(
        best.map((id, i) =>
          db()
            .from('products')
            .update({ is_featured: true, sort_order: i + 1 })
            .eq('id', id),
        ),
      )
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
      toast.show('Konten Beranda tersimpan')
    } catch (e) {
      setError(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  if (banners.isLoading || prods.isLoading)
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    )
  const card = cn(aCard, 'p-6')
  const tagParts = (t: string) => t.match(/^(.*?)\s+((?:mulai\s+)?Rp[\d.]+)$/i)
  const firstTag = tags.find((t) => t.label.trim())

  return (
    <div className="max-w-[1100px]">
      <HeaderAction>
        <button type="button" className={aBtn} disabled={busy} onClick={save}>
          {busy ? 'Menyimpan…' : 'Simpan perubahan'}
        </button>
      </HeaderAction>
      {error && (
        <p className="mb-4 rounded-xl border border-danger/30 bg-danger/5 px-4 py-2.5 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_440px]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className={card}>
            <h2 className="mb-4 text-base font-bold text-text">Hero</h2>
            <div className="flex flex-col gap-4">
              <PhotoField
                label="Foto buket tanpa latar"
                value={hero.image_desktop}
                onChange={(v) => setH('image_desktop', v)}
                hint="Potret ±4:5, minimal 900 px. Tampil di dalam lengkung pink."
              />
              <div>
                <label className="label" htmlFor="ht">
                  Judul
                </label>
                <input
                  id="ht"
                  className="input"
                  value={hero.title ?? ''}
                  placeholder={DEFAULT_HERO.title}
                  onChange={(e) => setH('title', e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="hs">
                  Subjudul
                </label>
                <textarea
                  id="hs"
                  rows={2}
                  className="input"
                  value={hero.subtitle ?? ''}
                  placeholder={DEFAULT_HERO.subtitle}
                  onChange={(e) => setH('subtitle', e.target.value)}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c1">
                    Tombol 1
                  </label>
                  <input
                    id="c1"
                    className="input"
                    value={hero.cta_primary ?? ''}
                    placeholder={DEFAULT_HERO.cta_primary}
                    onChange={(e) => setH('cta_primary', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="c2">
                    Tombol 2
                  </label>
                  <input
                    id="c2"
                    className="input"
                    value={hero.cta_secondary ?? ''}
                    placeholder={DEFAULT_HERO.cta_secondary}
                    onChange={(e) => setH('cta_secondary', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className={card}>
            <h2 className="mb-1 text-base font-bold text-text">Label harga di hero (maks. 3)</h2>
            <p className="mb-4 text-xs text-text-muted">
              Tulis harga di akhir, mis. "Satin 15 tangkai Rp170.000". Pilih produk agar label bisa
              diklik.
            </p>
            <div className="flex flex-col gap-3">
              {tags.map((t, i) => (
                <div key={i} className="grid gap-3 md:grid-cols-2">
                  <input
                    className="input"
                    aria-label={`Label ${i + 1}`}
                    value={t.label}
                    placeholder={DEFAULT_HERO.tags[i].label}
                    onChange={(e) =>
                      setTags((x) =>
                        x.map((y, k) => (k === i ? { ...y, label: e.target.value } : y)),
                      )
                    }
                  />
                  <select
                    className="input"
                    aria-label={`Produk untuk label ${i + 1}`}
                    value={t.product_id ?? ''}
                    onChange={(e) =>
                      setTags((x) =>
                        x.map((y, k) =>
                          k === i
                            ? { ...y, product_id: e.target.value ? Number(e.target.value) : null }
                            : y,
                        ),
                      )
                    }
                  >
                    <option value="">Tanpa tautan produk</option>
                    {prods.data?.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className={card}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-text">
                Best Seller (maks. {MAX_BEST} produk)
              </h2>
              <span className="text-xs text-text-muted">{best.length} dipilih</span>
            </div>
            <div className="-mx-4 lg:-mx-5">
              <SortList
                items={bestRows}
                onReorder={setBest}
                empty="Belum ada produk Best Seller."
                render={(p, handle) => (
                  <>
                    {handle}
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text">
                      {best.indexOf(p.id) + 1}. {p.name}
                    </span>
                    <span className="text-sm font-bold text-primary">{rupiah(p.base_price)}</span>
                    <button
                      type="button"
                      aria-label={`Keluarkan ${p.name}`}
                      onClick={() => setBest((x) => x.filter((y) => y !== p.id))}
                      className="flex size-8 items-center justify-center rounded-full text-text-muted hover:bg-neutral hover:text-danger"
                    >
                      <Icon name="close" className="text-[18px]" />
                    </button>
                  </>
                )}
              />
            </div>
            {best.length < MAX_BEST && (
              <select
                className="mt-3 input"
                value=""
                aria-label="Tambah produk Best Seller"
                onChange={(e) => e.target.value && setBest((x) => [...x, Number(e.target.value)])}
              >
                <option value="">+ Tambah produk…</option>
                {prods.data
                  ?.filter((p) => !best.includes(p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            )}
          </section>

          <section className={card}>
            <h2 className="mb-1 text-base font-bold text-text">Foto header halaman lain</h2>
            <p className="mb-4 text-xs text-text-muted">Kosongkan untuk memakai foto bawaan.</p>
            <div className="grid gap-4 md:grid-cols-2">
              <PhotoField
                label="Katalog"
                value={others.katalog_hero.image_desktop}
                onChange={(v) =>
                  setOthers((o) => ({
                    ...o,
                    katalog_hero: { ...o.katalog_hero, image_desktop: v },
                  }))
                }
                hint="Lebar, minimal 1600 px."
              />
              <PhotoField
                label="Rakit Buket"
                value={others.rakit_hero.image_desktop}
                onChange={(v) =>
                  setOthers((o) => ({ ...o, rakit_hero: { ...o.rakit_hero, image_desktop: v } }))
                }
                hint="Mendatar 3:2."
              />
            </div>
          </section>
        </div>

        {/* pratinjau */}
        <aside className={cn(card, 'xl:sticky xl:top-24')}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-text">Pratinjau Mini Hero</h2>
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
              Live
            </span>
          </div>
          <div className="rounded-2xl border border-border bg-neutral p-5">
            <p className="font-display text-[22px] leading-tight font-extrabold text-text">
              {hero.title || DEFAULT_HERO.title}
            </p>
            <p className="mt-3 text-xs text-text-muted">{hero.subtitle || DEFAULT_HERO.subtitle}</p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-surface">
                {hero.cta_primary || DEFAULT_HERO.cta_primary}
              </span>
              <span className="rounded-full bg-secondary-deep px-3 py-1.5 text-[11px] font-semibold text-surface">
                {hero.cta_secondary || DEFAULT_HERO.cta_secondary}
              </span>
            </div>
            <div className="relative mt-4 flex h-[150px] items-end justify-center overflow-hidden rounded-xl bg-secondary-soft">
              <span className="flex h-[132px] w-[110px] items-end justify-center overflow-hidden rounded-t-full bg-secondary">
                <img
                  src={hero.image_desktop || '/demo/hero-beranda.webp'}
                  alt=""
                  className="h-[124px] w-[102px] rounded-t-full object-cover"
                />
              </span>
              {firstTag && (
                <span className="absolute bottom-2 left-2 rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-text shadow">
                  {tagParts(firstTag.label) ? (
                    <>
                      {tagParts(firstTag.label)![1]}{' '}
                      <b className="text-primary">{tagParts(firstTag.label)![2]}</b>
                    </>
                  ) : (
                    firstTag.label
                  )}
                </span>
              )}
            </div>
          </div>
        </aside>
      </div>
      {toast.node}
    </div>
  )
}
