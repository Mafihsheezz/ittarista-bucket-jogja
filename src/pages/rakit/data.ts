import type { Finish } from '@/lib/types'

export type Jenis = 'satin' | 'skripsi' | 'custom'

export const FINISH_LABEL: Record<Finish, string> = {
  non_gliter: 'Non Gliter',
  gliter: 'Gliter',
  skripsi_klien_gliter: 'Kertas dari kamu + gliter',
  skripsi_klien_non_gliter: 'Kertas dari kamu, non gliter',
  skripsi_full_non_gliter: 'Full kertas skripsi',
}

export const JENIS: { id: Jenis; name: string; sub: string; img: string }[] = [
  { id: 'satin', name: 'Buket Satin', sub: 'Mulai Rp35.000', img: '/demo/jenis-satin.webp' },
  { id: 'skripsi', name: 'Buket Skripsi', sub: 'Mulai Rp45.000', img: '/demo/jenis-skripsi.webp' },
  {
    id: 'custom',
    name: 'Custom lainnya',
    sub: 'Harga via WhatsApp',
    img: '/demo/jenis-custom.webp',
  },
]

export const DEFAULT_SLOTS = ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–20.00']
