/** Hook data untuk halaman publik (TanStack Query + Supabase, dengan fallback mode demo). */
import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'
import * as demo from './demo'
import type {
  Addon,
  Banner,
  BuilderKind,
  BuilderOption,
  Category,
  Faq,
  GalleryItem,
  Occasion,
  Product,
  StoreSettings,
} from './types'

const PRODUCT_SELECT =
  '*, category:categories(id,name,slug), images:product_images(*), variants:product_variants(*), occasions:product_occasions(occasion_id)'

function sortChildren(p: Product): Product {
  p.images?.sort((a, b) => a.sort_order - b.sort_order)
  p.variants?.sort((a, b) => a.sort_order - b.sort_order)
  return p
}

async function must<T>(
  q: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data as T
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<StoreSettings> =>
      supabase
        ? must(supabase.from('store_settings').select('*').eq('id', 1).single())
        : demo.demoSettings,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Category[]> =>
      supabase
        ? must(supabase.from('categories').select('*').eq('is_visible', true).order('sort_order'))
        : demo.demoCategories,
  })
}

export function useOccasions() {
  return useQuery({
    queryKey: ['occasions'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Occasion[]> =>
      supabase
        ? must(supabase.from('occasions').select('*').order('sort_order'))
        : demo.demoOccasions,
  })
}

export type ProductSort = 'terbaru' | 'termurah' | 'termahal' | 'populer'
export interface ProductFilter {
  category?: string
  q?: string
  occasion?: number
  readyOnly?: boolean
  featured?: boolean
  sort?: ProductSort
  limit?: number
  excludeId?: number
}

/** Produk katalog biasa (bukan produk builder). */
export function useProducts(f: ProductFilter = {}) {
  return useQuery({
    queryKey: ['products', f],
    queryFn: async (): Promise<Product[]> => {
      let rows: Product[]
      if (supabase) {
        let q = supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('price_type', 'fixed')
          .neq('status', 'hidden')
        if (f.featured) q = q.eq('is_featured', true)
        if (f.readyOnly) q = q.eq('status', 'ready')
        if (f.q) q = q.ilike('name', `%${f.q}%`)
        if (f.excludeId) q = q.neq('id', f.excludeId)
        rows = (await must(q.order('sort_order').limit(f.limit ?? 200))) as Product[]
      } else {
        rows = demo.demoProducts.filter(
          (p) =>
            (!f.featured || p.is_featured) &&
            (!f.readyOnly || p.status === 'ready') &&
            (!f.q || p.name.toLowerCase().includes(f.q.toLowerCase())) &&
            p.id !== f.excludeId,
        )
      }
      if (f.category) rows = rows.filter((p) => p.category?.slug === f.category)
      if (f.occasion)
        rows = rows.filter((p) => p.occasions?.some((o) => o.occasion_id === f.occasion))
      const sorted = [...rows].map(sortChildren)
      if (f.sort === 'termurah') sorted.sort((a, b) => a.base_price - b.base_price)
      if (f.sort === 'termahal') sorted.sort((a, b) => b.base_price - a.base_price)
      if (f.sort === 'terbaru')
        sorted.sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '') || b.id - a.id)
      if (f.sort === 'populer')
        sorted.sort((a, b) => Number(b.label === 'best_seller') - Number(a.label === 'best_seller'))
      return f.limit ? sorted.slice(0, f.limit) : sorted
    },
  })
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', slug],
    enabled: !!slug,
    queryFn: async (): Promise<Product | null> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('slug', slug!)
          .maybeSingle()
        if (error) throw new Error(error.message)
        return data ? sortChildren(data as Product) : null
      }
      return (
        [...demo.demoProducts, ...demo.demoBuilderProducts].find((p) => p.slug === slug) ?? null
      )
    },
  })
}

/** Tambahan yang berlaku untuk produk ini (lewat kategori atau langsung ke produk). */
export function useAddonsFor(product: Pick<Product, 'id' | 'category_id'> | null | undefined) {
  return useQuery({
    queryKey: ['addons-for', product?.id],
    enabled: !!product,
    queryFn: async (): Promise<Addon[]> => {
      const [addons, links] = supabase
        ? await Promise.all([
            must(supabase.from('addons').select('*').eq('is_active', true).order('sort_order')),
            must(supabase.from('addon_links').select('*')),
          ])
        : [demo.demoAddons, demo.demoAddonLinks]
      const ok = new Set(
        (links as { addon_id: number; category_id: number | null; product_id: number | null }[])
          .filter(
            (l) =>
              l.product_id === product!.id ||
              (l.category_id !== null && l.category_id === product!.category_id),
          )
          .map((l) => l.addon_id),
      )
      return (addons as Addon[]).filter((a) => ok.has(a.id))
    },
  })
}

export function useBuilder(kind: BuilderKind) {
  return useQuery({
    queryKey: ['builder', kind],
    queryFn: async (): Promise<{ product: Product; options: BuilderOption[] } | null> => {
      if (supabase) {
        const { data: product, error } = await supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('price_type', 'builder')
          .eq('builder_kind', kind)
          .neq('status', 'hidden')
          .limit(1)
          .maybeSingle()
        if (error) throw new Error(error.message)
        if (!product) return null
        const options = await must(
          supabase
            .from('builder_options')
            .select('*')
            .eq('product_id', product.id)
            .order('sort_order'),
        )
        return { product: sortChildren(product as Product), options: options as BuilderOption[] }
      }
      const product = demo.demoBuilderProducts.find((p) => p.builder_kind === kind)!
      return {
        product,
        options: demo.demoBuilderOptions.filter((o) => o.product_id === product.id),
      }
    },
  })
}

export function useBanners(placement: Banner['placement']) {
  return useQuery({
    queryKey: ['banners', placement],
    queryFn: async (): Promise<Banner[]> =>
      supabase
        ? must(supabase.from('banners').select('*').eq('placement', placement).order('sort_order'))
        : [],
  })
}

export function useGallery() {
  return useQuery({
    queryKey: ['gallery'],
    queryFn: async (): Promise<GalleryItem[]> =>
      supabase
        ? must(
            supabase
              .from('gallery_items')
              .select('*')
              .order('sort_order')
              .order('created_at', { ascending: false }),
          )
        : demo.demoGallery,
  })
}

export function useFaqs(onlyHome = false) {
  return useQuery({
    queryKey: ['faqs', onlyHome],
    queryFn: async (): Promise<Faq[]> => {
      if (supabase) {
        let q = supabase.from('faqs').select('*').order('sort_order')
        if (onlyHome) q = q.eq('show_on_home', true).limit(5)
        return must(q)
      }
      return demo.demoFaqs
        .filter((f) => !onlyHome || f.show_on_home)
        .slice(0, onlyHome ? 5 : undefined)
    },
  })
}
