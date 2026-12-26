import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/**
 * null saat .env belum diisi → aplikasi jalan dalam "mode demo"
 * memakai data contoh di src/lib/demo.ts, supaya tampilan bisa dicek dulu.
 */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const isDemo = !supabase

export const MEDIA_BUCKET = 'media'

export function publicUrl(path: string) {
  if (!supabase) return path
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
