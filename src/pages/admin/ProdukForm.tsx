import { type FocusEvent, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db, ensureOk, errMsg, friendlyDbError, removeFiles, uploadImage } from '@/lib/admin'
import { slugify } from '@/lib/format'
import type {
  Addon,
  BuilderOption,
  Category,
  Finish,
  Occasion,
  Product,
  ProductImage,
  ProductVariant,
} from '@/lib/types'
import { ConfirmButton, aCard } from '@/components/admin/SimpleCrud'
import { Icon, PageLoading, Spinner } from '@/components/ui'
import { cn, rupiah } from '@/lib/format'
import { STATUS_OPTIONS } from './produk/status'

const EMPTY: Partial<Product> = {
  name: '',
  slug: '',
  code: '',
  description: '',
  price_type: 'fixed',
  builder_kind: null,
  base_price: 0,
  compare_price: null,
  status: 'ready',
  preorder_days: null,
  label: null,
  is_featured: false,
  sort_order: 0,
  category_id: null,
}
const FINISHES: { value: Finish; label: string }[] = [
  { value: 'non_gliter', label: 'Non gliter' },
  { value: 'gliter', label: 'Gliter' },
  { value: 'skripsi_klien_gliter', label: 'Skripsi: kertas klien + gliter' },
  { value: 'skripsi_klien_non_gliter', label: 'Skripsi: kertas klien, non gliter' },
  { value: 'skripsi_full_non_gliter', label: 'Skripsi: full kertas, non gliter' },
]
type VariantDraft = Pick<ProductVariant, 'name' | 'price'>
type OptionDraft = Pick<BuilderOption, 'stems' | 'finish' | 'price'>

/** Angka di kolom langsung terpilih, jadi ketikan baru menggantinya (tidak tersambung ke angka lama). */
const selectOnFocus = (e: FocusEvent<HTMLInputElement>) => e.target.select()

/** Batas wajar harga satu buket. Jauh di bawah batas angka database (±2,1 miliar). */
const MAX_PRICE = 100_000_000

/** Pesan salah isian, atau null kalau semua aman. Dicek sebelum apa pun ditulis ke database. */
function validateProduct(p: Partial<Product>, variants: VariantDraft[], options: OptionDraft[]) {
  if (!p.name?.trim()) return 'Nama produk wajib diisi.'
  const prices = [
    p.base_price ?? 0,
    p.compare_price ?? 0,
    ...variants.map((v) => v.price),
    ...(p.price_type === 'builder' ? options.map((o) => o.price) : []),
  ]
  if (prices.some((n) => !Number.isInteger(n) || n < 0))
    return 'Harga harus angka bulat dan tidak boleh minus.'
  if (prices.some((n) => n > MAX_PRICE))
    return `Harga maksimal ${rupiah(MAX_PRICE)}. Cek lagi harga produk dan varian.`
  return null
}

export default function ProdukForm() {
  const { id } = useParams()
  const pid = id ? Number(id) : null
  const nav = useNavigate()
  const qc = useQueryClient()
  const [p, setP] = useState<Partial<Product>>(EMPTY)
  const [variants, setVariants] = useState<VariantDraft[]>([])
  const [options, setOptions] = useState<OptionDraft[]>([])
  const [occIds, setOccIds] = useState<number[]>([])
  const [images, setImages] = useState<ProductImage[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [addonIds, setAddonIds] = useState<number[]>([])
  // id produk yang sudah dibuat di sesi ini: kalau langkah setelahnya gagal,
  // Simpan berikutnya meng-update produk itu, bukan membuat produk baru lagi
  const createdId = useRef<number | null>(null)

  const cats = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () =>
      (await db().from('categories').select('*').order('sort_order')).data as Category[],
  })
  const occs = useQuery({
    queryKey: ['admin', 'occasions'],
    queryFn: async () =>
      (await db().from('occasions').select('*').order('sort_order')).data as Occasion[],
  })
  const addons = useQuery({
    queryKey: ['admin', 'addons'],
    queryFn: async () =>
      (await db().from('addons').select('*').order('sort_order')).data as Addon[],
  })
  const links = useQuery({
    queryKey: ['admin', 'addon-links', pid],
    enabled: !!pid,
    queryFn: async () =>
      (await db().from('addon_links').select('addon_id').eq('product_id', pid!)).data as {
        addon_id: number
      }[],
  })
  useEffect(() => {
    if (links.data) setAddonIds(links.data.map((l) => l.addon_id))
  }, [links.data])
  const prod = useQuery({
    queryKey: ['admin', 'product', pid],
    enabled: !!pid,
    queryFn: async () => {
      const { data, error } = await db()
        .from('products')
        .select(
          '*, images:product_images(*), variants:product_variants(*), occasions:product_occasions(occasion_id)',
        )
        .eq('id', pid!)
        .single()
      if (error) throw new Error(error.message)
      const opts = (
        await db().from('builder_options').select('*').eq('product_id', pid!).order('sort_order')
      ).data as BuilderOption[]
      return { product: data as Product, options: opts }
    },
  })
  useEffect(() => {
    if (!prod.data) return
    const { product, options: o } = prod.data
    const { images: im, variants: v, occasions: oc, ...rest } = product
    setP(rest)
    setImages([...(im ?? [])].sort((a, b) => a.sort_order - b.sort_order))
    setVariants(
      [...(v ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(({ name, price }) => ({ name, price })),
    )
    setOccIds((oc ?? []).map((x) => x.occasion_id))
    setOptions(o.map(({ stems, finish, price }) => ({ stems, finish, price })))
  }, [prod.data])

  if (pid && prod.isLoading) return <PageLoading />
  const set = <K extends keyof Product>(k: K, v: Product[K] | null) =>
    setP((x) => ({ ...x, [k]: v }))
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin'] })
    qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'admin' })
  }

  const save = async () => {
    setMsg(null)
    const invalid = validateProduct(p, variants, options)
    if (invalid) {
      setMsg({ ok: false, text: invalid })
      return
    }
    setBusy(true)
    try {
      const {
        id: _i,
        created_at: _c,
        category: _cat,
        images: _im,
        variants: _v,
        occasions: _o,
        ...row
      } = p as Product
      void _i
      void _c
      void _cat
      void _im
      void _v
      void _o
      const payload = {
        ...row,
        slug: row.slug?.trim() || slugify(row.name),
        code: row.code?.trim() || null,
        builder_kind: row.price_type === 'builder' ? (row.builder_kind ?? 'satin') : null,
        preorder_days: row.status === 'preorder' ? row.preorder_days : null,
      }
      let productId = pid ?? createdId.current
      if (productId) {
        ensureOk(await db().from('products').update(payload).eq('id', productId))
      } else {
        const { data } = ensureOk(await db().from('products').insert(payload).select('id').single())
        productId = data!.id as number
        createdId.current = productId
      }
      // varian, momen, opsi rakit, tambahan: ganti seluruhnya
      const namedVariants = variants.filter((v) => v.name.trim())
      ensureOk(await db().from('product_variants').delete().eq('product_id', productId))
      if (namedVariants.length)
        ensureOk(
          await db()
            .from('product_variants')
            .insert(namedVariants.map((v, i) => ({ ...v, product_id: productId, sort_order: i }))),
        )
      ensureOk(await db().from('product_occasions').delete().eq('product_id', productId))
      if (occIds.length)
        ensureOk(
          await db()
            .from('product_occasions')
            .insert(occIds.map((o) => ({ product_id: productId, occasion_id: o }))),
        )
      if (payload.price_type === 'builder') {
        ensureOk(await db().from('builder_options').delete().eq('product_id', productId))
        if (options.length)
          ensureOk(
            await db()
              .from('builder_options')
              .insert(
                options.map((o, i) => ({
                  ...o,
                  product_id: productId,
                  sort_order: i,
                  label: `${o.stems} tangkai, ${FINISHES.find((f) => f.value === o.finish)?.label.toLowerCase()}`,
                })),
              ),
          )
      }
      ensureOk(await db().from('addon_links').delete().eq('product_id', productId))
      if (addonIds.length)
        ensureOk(
          await db()
            .from('addon_links')
            .insert(
              addonIds.map((a) => ({ addon_id: a, product_id: productId, category_id: null })),
            ),
        )
      invalidate()
      if (!pid) nav(`/admin/produk/${productId}`, { replace: true })
      setMsg({
        ok: true,
        text: pid ? 'Perubahan tersimpan.' : 'Produk dibuat. Sekarang tambahkan fotonya.',
      })
    } catch (e) {
      setMsg({ ok: false, text: friendlyDbError(e) })
    } finally {
      setBusy(false)
    }
  }

  const addImages = async (files: FileList) => {
    if (!pid) return
    setUploading(true)
    setMsg(null)
    try {
      let order = images.length
      for (const f of Array.from(files)) {
        const { url, path } = await uploadImage(f, `produk/${pid}`)
        const { data, error } = await db()
          .from('product_images')
          .insert({ product_id: pid, url, path, alt: p.name, sort_order: order++ })
          .select('*')
          .single()
        if (error) throw new Error(error.message)
        setImages((x) => [...x, data as ProductImage])
      }
      invalidate()
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) })
    } finally {
      setUploading(false)
    }
  }
  const moveImage = async (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= images.length) return
    const next = [...images]
    ;[next[i], next[j]] = [next[j], next[i]]
    setImages(next)
    await Promise.all(
      next.map((im, k) => db().from('product_images').update({ sort_order: k }).eq('id', im.id)),
    )
    invalidate()
  }
  const deleteImage = async (im: ProductImage) => {
    await db().from('product_images').delete().eq('id', im.id)
    await removeFiles([im.path])
    setImages((x) => x.filter((y) => y.id !== im.id))
    invalidate()
  }

  const removeProduct = async () => {
    if (!pid) return
    try {
      await removeFiles(images.map((i) => i.path))
      const { error } = await db().from('products').delete().eq('id', pid)
      if (error) throw new Error(error.message)
      invalidate()
      nav('/admin/produk', { replace: true })
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) })
    }
  }
  const isBuilder = p.price_type === 'builder'
  const card = cn(aCard, 'p-6')
  const h2 = 'mb-4 text-base font-bold text-text'
  return (
    <div className="pb-24">
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_400px]">
        {/* kolom kiri */}
        <div className="flex min-w-0 flex-col gap-6">
          <section className={card}>
            <h2 className={h2}>Informasi produk</h2>
            <div className="grid gap-4 md:grid-cols-[1fr_180px]">
              <div>
                <label className="label" htmlFor="nm">
                  Nama produk <span className="text-danger">*</span>
                </label>
                <input
                  id="nm"
                  className={cn(
                    'input',
                    msg && !msg.ok && !p.name?.trim() && 'border-secondary-deep',
                  )}
                  value={p.name ?? ''}
                  placeholder="Contoh: Buket Satin Pink 15 Tangkai"
                  onChange={(e) => set('name', e.target.value)}
                />
                {msg && !msg.ok && !p.name?.trim() && (
                  <p className="mt-1 text-xs text-secondary-deep">Wajib diisi</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="cd">
                  Kode
                </label>
                <input
                  id="cd"
                  className="input"
                  value={p.code ?? ''}
                  placeholder="SAT-01"
                  onChange={(e) => set('code', e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="ct">
                  Kategori
                </label>
                <select
                  id="ct"
                  className="input"
                  value={p.category_id ?? ''}
                  onChange={(e) =>
                    set('category_id', e.target.value ? Number(e.target.value) : null)
                  }
                >
                  <option value="">—</option>
                  {cats.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.is_visible ? '' : ' (tersembunyi)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="lb">
                  Label
                </label>
                <select
                  id="lb"
                  className="input"
                  value={p.label ?? ''}
                  onChange={(e) => set('label', (e.target.value || null) as Product['label'])}
                >
                  <option value="">—</option>
                  <option value="best_seller">Best Seller</option>
                  <option value="new">Baru</option>
                  <option value="promo">Promo</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <span className="label">Momen</span>
                <div className="flex flex-wrap gap-2">
                  {occs.data?.map((o) => {
                    const on = occIds.includes(o.id)
                    return (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setOccIds((x) => (on ? x.filter((y) => y !== o.id) : [...x, o.id]))
                        }
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-semibold',
                          on
                            ? 'border-2 border-secondary-deep bg-secondary-soft text-secondary-deep'
                            : 'border border-border text-text',
                        )}
                      >
                        {o.name}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="label" htmlFor="ds">
                  Deskripsi
                </label>
                <textarea
                  id="ds"
                  rows={4}
                  className="input"
                  value={p.description ?? ''}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Baris pertama jadi ringkasan. Baris berikutnya tampil sebagai poin di Detail produk."
                />
              </div>
              <div>
                <label className="label" htmlFor="st">
                  Status
                </label>
                <select
                  id="st"
                  className="input"
                  value={p.status}
                  onChange={(e) => set('status', e.target.value as Product['status'])}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="pd">
                  Estimasi hari pre-order
                </label>
                <input
                  id="pd"
                  type="number"
                  onFocus={selectOnFocus}
                  min={1}
                  className="input disabled:opacity-50"
                  disabled={p.status !== 'preorder'}
                  value={p.preorder_days ?? ''}
                  onChange={(e) => set('preorder_days', Number(e.target.value))}
                />
              </div>
              <div>
                <label className="label" htmlFor="sl">
                  Slug (alamat)
                </label>
                <input
                  id="sl"
                  className="input"
                  value={p.slug ?? ''}
                  placeholder={slugify(p.name ?? '')}
                  onChange={(e) => set('slug', e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="so">
                  Urutan
                </label>
                <input
                  id="so"
                  type="number"
                  onFocus={selectOnFocus}
                  className="input"
                  value={p.sort_order ?? 0}
                  onChange={(e) => set('sort_order', Number(e.target.value))}
                />
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-text md:col-span-2">
                Tampilkan di Best Seller
                <input
                  type="checkbox"
                  role="switch"
                  className="peer sr-only"
                  checked={!!p.is_featured}
                  onChange={(e) => set('is_featured', e.target.checked)}
                />
                <span
                  className="relative h-6 w-11 shrink-0 rounded-full bg-border transition peer-checked:bg-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface after:shadow after:transition peer-checked:after:translate-x-5"
                  aria-hidden="true"
                />
              </label>
            </div>
          </section>

          <section className={card}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-text">Harga</h2>
              <div className="grid grid-cols-2 rounded-full border border-border p-1 text-xs font-semibold">
                {(['fixed', 'builder'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={p.price_type === t}
                    onClick={() => set('price_type', t)}
                    className={cn(
                      'rounded-full px-3 py-1.5',
                      p.price_type === t ? 'bg-primary-soft text-primary' : 'text-text-muted',
                    )}
                  >
                    {t === 'fixed' ? 'Harga tetap' : 'Rakit buket'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="bp">
                  {isBuilder ? 'Harga mulai (Rp)' : 'Harga (Rp)'}{' '}
                  <span className="text-danger">*</span>
                </label>
                <input
                  id="bp"
                  type="number"
                  onFocus={selectOnFocus}
                  min={0}
                  className="input"
                  value={p.base_price ?? 0}
                  onChange={(e) => set('base_price', Number(e.target.value))}
                />
              </div>
              {isBuilder ? (
                <div>
                  <label className="label" htmlFor="bk">
                    Jenis rakit
                  </label>
                  <select
                    id="bk"
                    className="input"
                    value={p.builder_kind ?? 'satin'}
                    onChange={(e) => set('builder_kind', e.target.value as Product['builder_kind'])}
                  >
                    <option value="satin">Satin</option>
                    <option value="skripsi">Skripsi</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="label" htmlFor="cp">
                    Harga coret (opsional)
                  </label>
                  <input
                    id="cp"
                    type="number"
                    onFocus={selectOnFocus}
                    min={0}
                    className="input"
                    value={p.compare_price ?? ''}
                    onChange={(e) =>
                      set('compare_price', e.target.value ? Number(e.target.value) : null)
                    }
                  />
                </div>
              )}
            </div>

            {!isBuilder ? (
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text">Varian</h3>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                    onClick={() =>
                      setVariants((x) => [...x, { name: '', price: p.base_price ?? 0 }])
                    }
                  >
                    <Icon name="add" className="text-[16px]" />
                    Tambah varian
                  </button>
                </div>
                <div className="overflow-hidden rounded-xl border border-border">
                  <div className="grid grid-cols-[1fr_160px_40px] gap-3 border-b border-border bg-neutral px-3 py-2 text-[11px] font-semibold text-text-muted">
                    <span>Nama varian</span>
                    <span>Harga</span>
                    <span />
                  </div>
                  {!variants.length && (
                    <p className="px-3 py-3 text-xs text-text-muted">
                      Tanpa varian. Contoh: Non Gliter Rp140.000, Gliter Rp170.000.
                    </p>
                  )}
                  {variants.map((v, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-[1fr_160px_40px] items-center gap-3 px-3 py-2"
                    >
                      <input
                        className="input py-2"
                        placeholder="Nama varian"
                        value={v.name}
                        onChange={(e) =>
                          setVariants((x) =>
                            x.map((y, k) => (k === i ? { ...y, name: e.target.value } : y)),
                          )
                        }
                        aria-label="Nama varian"
                      />
                      <input
                        className="input py-2"
                        type="number"
                        onFocus={selectOnFocus}
                        placeholder="Harga"
                        value={v.price}
                        onChange={(e) =>
                          setVariants((x) =>
                            x.map((y, k) =>
                              k === i ? { ...y, price: Number(e.target.value) } : y,
                            ),
                          )
                        }
                        aria-label="Harga varian"
                      />
                      <button
                        type="button"
                        aria-label="Hapus varian"
                        className="text-text-muted hover:text-danger"
                        onClick={() => setVariants((x) => x.filter((_, k) => k !== i))}
                      >
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text">Tabel harga rakit</h3>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                    onClick={() =>
                      setOptions((x) => [
                        ...x,
                        {
                          stems: 3,
                          finish:
                            p.builder_kind === 'skripsi' ? 'skripsi_full_non_gliter' : 'non_gliter',
                          price: 0,
                        },
                      ])
                    }
                  >
                    <Icon name="add" className="text-[16px]" />
                    Tambah baris
                  </button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border">
                  <div className="grid min-w-[520px] grid-cols-[100px_1fr_140px_40px] gap-3 border-b border-border bg-neutral px-3 py-2 text-[11px] font-semibold text-text-muted">
                    <span>Tangkai</span>
                    <span>Finishing</span>
                    <span>Harga</span>
                    <span />
                  </div>
                  {options.map((o, i) => (
                    <div
                      key={i}
                      className="grid min-w-[520px] grid-cols-[100px_1fr_140px_40px] items-center gap-3 px-3 py-2"
                    >
                      <input
                        className="input py-2"
                        type="number"
                        onFocus={selectOnFocus}
                        min={1}
                        value={o.stems}
                        onChange={(e) =>
                          setOptions((x) =>
                            x.map((y, k) =>
                              k === i ? { ...y, stems: Number(e.target.value) } : y,
                            ),
                          )
                        }
                        aria-label="Jumlah tangkai"
                      />
                      <select
                        className="input py-2"
                        value={o.finish}
                        onChange={(e) =>
                          setOptions((x) =>
                            x.map((y, k) =>
                              k === i ? { ...y, finish: e.target.value as Finish } : y,
                            ),
                          )
                        }
                        aria-label="Finishing"
                      >
                        {FINISHES.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <input
                        className="input py-2"
                        type="number"
                        onFocus={selectOnFocus}
                        min={0}
                        value={o.price}
                        onChange={(e) =>
                          setOptions((x) =>
                            x.map((y, k) =>
                              k === i ? { ...y, price: Number(e.target.value) } : y,
                            ),
                          )
                        }
                        aria-label="Harga"
                      />
                      <button
                        type="button"
                        aria-label="Hapus baris"
                        className="text-text-muted hover:text-danger"
                        onClick={() => setOptions((x) => x.filter((_, k) => k !== i))}
                      >
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* kolom kanan */}
        <div className="flex flex-col gap-6">
          <section className={card}>
            <h2 className={h2}>Foto produk</h2>
            {!pid ? (
              <p className="rounded-xl border border-dashed border-border bg-neutral p-5 text-center text-sm text-text-muted">
                Simpan produk dulu, lalu foto bisa ditambahkan.
              </p>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-neutral p-5 text-center text-xs text-text-muted hover:border-primary">
                {uploading ? (
                  <Spinner className="size-6" />
                ) : (
                  <Icon name="cloud_upload" className="text-[28px] text-primary" />
                )}
                Seret foto ke sini atau pilih file (JPG/PNG/WebP, maks. 3 MB)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => e.target.files && addImages(e.target.files)}
                />
              </label>
            )}
            {!!images.length && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {images.map((im, i) => (
                  <div
                    key={im.id}
                    className="group relative overflow-hidden rounded-xl border border-border"
                  >
                    <img src={im.url} alt="" className="aspect-[187/128] w-full object-cover" />
                    {i === 0 && (
                      <span className="absolute top-2 left-2 rounded-md bg-surface/95 px-2 py-0.5 text-[10px] font-bold text-primary">
                        Foto utama
                      </span>
                    )}
                    <div className="absolute top-1.5 right-1.5 flex gap-1">
                      {i > 0 && (
                        <button
                          type="button"
                          aria-label="Jadikan lebih awal"
                          onClick={() => moveImage(i, -1)}
                          className="flex size-7 items-center justify-center rounded-md bg-surface/95 text-text-muted hover:text-primary"
                        >
                          <Icon name="chevron_left" className="text-[16px]" />
                        </button>
                      )}
                      {i < images.length - 1 && (
                        <button
                          type="button"
                          aria-label="Jadikan lebih akhir"
                          onClick={() => moveImage(i, 1)}
                          className="flex size-7 items-center justify-center rounded-md bg-surface/95 text-text-muted hover:text-primary"
                        >
                          <Icon name="chevron_right" className="text-[16px]" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Hapus foto"
                        onClick={() => deleteImage(im)}
                        className="flex size-7 items-center justify-center rounded-md bg-surface/95 text-text-muted hover:text-danger"
                      >
                        <Icon name="delete" className="text-[16px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {!!addons.data?.length && (
            <section className={card}>
              <h2 className="mb-1 text-base font-bold text-text">Tambahan</h2>
              <p className="mb-3 text-xs text-text-muted">
                Tambahan khusus produk ini. Tambahan per kategori diatur di menu Tambahan.
              </p>
              <ul className="flex flex-col gap-2.5">
                {addons.data.map((a) => (
                  <li key={a.id}>
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-text">
                      <input
                        type="checkbox"
                        className="size-4 rounded border-border text-primary focus:ring-0"
                        checked={addonIds.includes(a.id)}
                        onChange={(e) =>
                          setAddonIds((x) =>
                            e.target.checked ? [...x, a.id] : x.filter((y) => y !== a.id),
                          )
                        }
                      />
                      <span className="flex-1">
                        {a.name}
                        {!a.is_active && <span className="text-text-muted"> (nonaktif)</span>}
                      </span>
                      <span className="font-semibold text-primary">{rupiah(a.price)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* bilah simpan */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur lg:left-[260px]">
        <div className="flex flex-wrap items-center gap-4 px-md py-3 lg:px-8">
          {pid && p.slug && (
            <a
              href={isBuilder ? '/rakit-buket' : `/produk/${p.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Lihat di website
            </a>
          )}
          {pid && (
            <ConfirmButton
              asText
              label="Hapus produk"
              question="Hapus produk & fotonya?"
              onConfirm={removeProduct}
            />
          )}
          {msg && (
            <span className={cn('text-sm', msg.ok ? 'text-success' : 'text-danger')}>
              {msg.text}
            </span>
          )}
          <div className="ml-auto flex gap-3">
            <Link to="/admin/produk" className="btn-outline">
              Batal
            </Link>
            <button type="button" className="btn-primary px-6" disabled={busy} onClick={save}>
              {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
