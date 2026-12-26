/** Utilitas khusus dashboard admin. */
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MEDIA_BUCKET, supabase } from './supabase'

export function db() {
  if (!supabase)
    throw new Error(
      'Supabase belum dihubungkan. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_KEY di file .env',
    )
  return supabase
}

/** sesi login + status admin (null = masih memeriksa) */
export function useAdminSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  useEffect(() => {
    if (!supabase) {
      setSession(null)
      return
    }
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) {
      setIsAdmin(session === null ? false : null)
      return
    }
    db()
      .rpc('is_admin')
      .then(({ data }) => setIsAdmin(!!data))
  }, [session])
  return {
    session,
    isAdmin,
    loading: session === undefined || (session !== null && isAdmin === null),
  }
}

/** kompres gambar di browser jadi WebP (maks 1600 px) sebelum diunggah */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((res, rej) =>
    canvas.toBlob(
      (b) => (b ? res(b) : rej(new Error('Gagal mengompres gambar'))),
      'image/webp',
      quality,
    ),
  )
}

/** unggah ke bucket "media", kembalikan { path, url } */
export async function uploadImage(file: File, folder: string) {
  const blob = await compressImage(file)
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`
  const { error } = await db()
    .storage.from(MEDIA_BUCKET)
    .upload(path, blob, { contentType: 'image/webp', upsert: false })
  if (error) throw new Error(error.message)
  return { path, url: db().storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl }
}

export async function removeFiles(paths: (string | null | undefined)[]) {
  const p = paths.filter((x): x is string => !!x)
  if (p.length) await db().storage.from(MEDIA_BUCKET).remove(p)
}

type Row = Record<string, unknown> & { id: number }

/** baca + tulis satu tabel sederhana */
export function useTable<T extends Row>(table: string, order: string = 'sort_order') {
  const qc = useQueryClient()
  const key = ['admin', table]
  const list = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await db().from(table).select('*').order(order).order('id')
      if (error) throw new Error(error.message)
      return data as T[]
    },
  })
  const done = () => {
    qc.invalidateQueries({ queryKey: key })
    qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'admin' })
  }
  const save = useMutation({
    mutationFn: async (row: Partial<T>) => {
      const { id, ...rest } = row as Row
      const q = id ? db().from(table).update(rest).eq('id', id) : db().from(table).insert(rest)
      const { error } = await q
      if (error) throw new Error(error.message)
    },
    onSuccess: done,
  })
  const remove = useMutation({
    mutationFn: async (row: T) => {
      const { error } = await db().from(table).delete().eq('id', row.id)
      if (error) throw new Error(error.message)
      await removeFiles([row.path as string | undefined])
    },
    onSuccess: done,
  })
  return { list, save, remove }
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Hentikan proses kalau satu permintaan ke Supabase gagal, supaya langkah berikutnya tidak jalan. */
export function ensureOk<T extends { error: { message: string } | null }>(result: T): T {
  if (result.error) throw new Error(result.error.message)
  return result
}

/** Ubah pesan error database (bahasa Inggris) jadi kalimat yang dimengerti admin. */
export function friendlyDbError(e: unknown) {
  const text = errMsg(e)
  if (text.includes('duplicate')) return 'Slug atau kode sudah dipakai produk lain.'
  if (text.includes('out of range')) return 'Angka terlalu besar. Cek lagi kolom harga.'
  return text
}
