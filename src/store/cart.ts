import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartAddon {
  name: string
  price: number
}

export interface CartItem {
  key: string            // unik per kombinasi produk + varian + tambahan + ucapan
  productId: number
  slug: string
  name: string
  image: string | null
  option: string | null  // varian atau pilihan rakit, mis. "15 tangkai, gliter"
  unitPrice: number      // harga 1 buket termasuk tambahan
  qty: number
  addons: CartAddon[]
  cardMessage: string
  note: string
  isRakit: boolean
}

interface CartState {
  items: CartItem[]
  drawerOpen: boolean
  add: (item: Omit<CartItem, 'key' | 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  update: (key: string, patch: Partial<Pick<CartItem, 'cardMessage' | 'note'>>) => void
  clear: () => void
  openDrawer: (open: boolean) => void
}

const keyOf = (i: Omit<CartItem, 'key' | 'qty'>) =>
  [i.productId, i.option ?? '', i.addons.map((a) => a.name).sort().join('+'), i.cardMessage.trim(), i.note.trim()].join('|')

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      drawerOpen: false,
      add: (item, qty = 1) =>
        set((s) => {
          const key = keyOf(item)
          const found = s.items.find((x) => x.key === key)
          const items = found
            ? s.items.map((x) => (x.key === key ? { ...x, qty: Math.min(x.qty + qty, 99) } : x))
            : [...s.items, { ...item, key, qty }]
          return { items, drawerOpen: true }
        }),
      setQty: (key, qty) => set((s) => ({ items: s.items.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(qty, 99)) } : x)) })),
      update: (key, patch) => set((s) => ({ items: s.items.map((x) => (x.key === key ? { ...x, ...patch } : x)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((x) => x.key !== key) })),
      clear: () => set({ items: [] }),
      openDrawer: (open) => set({ drawerOpen: open }),
    }),
    { name: 'ittarista-cart', partialize: (s) => ({ items: s.items }) },
  ),
)

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0)
export const cartTotal = (items: CartItem[]) => items.reduce((n, i) => n + i.qty * i.unitPrice, 0)
