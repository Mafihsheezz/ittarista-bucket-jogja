export type ProductStatus = 'ready' | 'preorder' | 'soldout' | 'hidden'
export type ProductLabel = 'best_seller' | 'new' | 'promo'
export type BuilderKind = 'satin' | 'skripsi'
export type Finish =
  | 'gliter'
  | 'non_gliter'
  | 'skripsi_klien_gliter'
  | 'skripsi_klien_non_gliter'
  | 'skripsi_full_non_gliter'

export interface Category {
  id: number
  name: string
  slug: string
  cover_url: string | null
  seo_description: string | null
  sort_order: number
  is_visible: boolean
}

export interface Occasion {
  id: number
  name: string
  slug: string
  sort_order: number
}

export interface ProductImage {
  id: number
  product_id: number
  url: string
  path: string | null
  alt: string | null
  sort_order: number
}

export interface ProductVariant {
  id: number
  product_id: number
  name: string
  price: number
  image_id: number | null
  sort_order: number
}

export interface Product {
  id: number
  code: string | null
  name: string
  slug: string
  category_id: number | null
  description: string | null
  price_type: 'fixed' | 'builder'
  builder_kind: BuilderKind | null
  base_price: number
  compare_price: number | null
  status: ProductStatus
  preorder_days: number | null
  label: ProductLabel | null
  is_featured: boolean
  sort_order: number
  created_at?: string
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null
  images?: ProductImage[]
  variants?: ProductVariant[]
  occasions?: { occasion_id: number }[]
}

export interface BuilderOption {
  id: number
  product_id: number
  label: string
  stems: number
  finish: Finish
  price: number
  sort_order: number
}

export interface Addon {
  id: number
  name: string
  price: number
  image_url: string | null
  is_active: boolean
  sort_order: number
}

export interface AddonLink {
  id: number
  addon_id: number
  category_id: number | null
  product_id: number | null
}

export interface Banner {
  id: number
  placement: 'beranda_hero' | 'rakit_hero' | 'katalog_hero'
  title: string | null
  subtitle: string | null
  image_desktop: string | null
  image_mobile: string | null
  link: string | null
  cta_primary?: string | null
  cta_secondary?: string | null
  tags?: { label: string; product_id: number | null }[]
  starts_at: string | null
  ends_at: string | null
  is_active: boolean
  sort_order: number
}

export interface GalleryItem {
  id: number
  image_url: string
  path: string | null
  occasion_id: number | null
  caption: string | null
  is_visible: boolean
  sort_order: number
}

export interface Faq {
  id: number
  question: string
  answer: string
  category: string
  show_on_home: boolean
  is_visible: boolean
  sort_order: number
}

export interface StoreSettings {
  id: number
  wa_number: string
  open_hours: string
  cutoff_time: string
  delivery_slots: string[]
  service_radius_km: number
  queue_full: boolean
  allow_pickup: boolean
  instagram_url: string | null
  address: string | null
  maps_url: string | null
  maps_embed_url: string | null
}
