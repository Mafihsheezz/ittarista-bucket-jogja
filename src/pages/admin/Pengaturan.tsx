import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { db, errMsg } from '@/lib/admin'
import { useSettings } from '@/lib/api'
import type { StoreSettings } from '@/lib/types'
import { aCard } from '@/components/admin/SimpleCrud'
import { Toggle, useToast } from '@/components/admin/kit'
import { Icon, PageLoading } from '@/components/ui'
import { cn } from '@/lib/format'

const toLocal = (wa: string) =>
  wa ? '0' + wa.replace(/^62/, '').replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3') : ''

export default function Pengaturan() {
  const { data, isLoading } = useSettings()
  const [s, setS] = useState<StoreSettings | null>(null)
  const [wa, setWa] = useState('')
  const [newSlot, setNewSlot] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const qc = useQueryClient()
  useEffect(() => {
    if (data) {
      setS(data)
      setWa(toLocal(data.wa_number))
    }
  }, [data])
  if (isLoading || !s) return <PageLoading />
  const set = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setS({ ...s, [k]: v })

  const save = async () => {
    setError('')
    const num = wa.replace(/[^0-9]/g, '').replace(/^0/, '62')
    if (!/^62\d{8,13}$/.test(num)) {
      setError('Nomor WhatsApp tidak valid. Contoh: 0856-9169-6572')
      return
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d/.test(s.cutoff_time)) {
      setError('Jam cut-off ditulis seperti 14.00')
      return
    }
    setBusy(true)
    const { id: _id, ...rest } = { ...s, wa_number: num }
    void _id
    const { error: dbError } = await db().from('store_settings').update(rest).eq('id', 1)
    setBusy(false)
    if (dbError) setError(errMsg(dbError.message))
    else {
      toast.show('Pengaturan tersimpan')
      qc.invalidateQueries({ queryKey: ['settings'] })
      qc.invalidateQueries({ queryKey: ['admin', 'settings'] })
    }
  }
  const addSlot = () => {
    const v = (newSlot ?? '').trim().replace(/-/g, '–')
    if (v && !s.delivery_slots.includes(v)) set('delivery_slots', [...s.delivery_slots, v])
    setNewSlot(null)
  }

  const card = cn(aCard, 'p-6')
  const field = (
    id: keyof StoreSettings | 'wa',
    label: string,
    value: string,
    onChange: (v: string) => void,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </div>
  )

  return (
    <div className="max-w-[840px] pb-24">
      <div className="flex flex-col gap-5">
        <section className={card}>
          <h2 className="mb-4 text-base font-bold text-text">Kontak</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {field('wa', 'Nomor WhatsApp', wa, setWa, {
              inputMode: 'tel',
              placeholder: '0856-9169-6572',
            })}
            {field('instagram_url', 'Link Instagram', s.instagram_url ?? '', (v) =>
              set('instagram_url', v),
            )}
            <div className="md:col-span-2">
              {field('address', 'Alamat', s.address ?? '', (v) => set('address', v))}
            </div>
            <div className="md:col-span-2">
              {field('maps_url', 'Link Google Maps', s.maps_url ?? '', (v) => set('maps_url', v))}
            </div>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-base font-bold text-text">Operasional</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {field('open_hours', 'Jam layanan', s.open_hours, (v) => set('open_hours', v))}
            {field(
              'cutoff_time',
              'Jam cut-off same-day',
              s.cutoff_time.slice(0, 5).replace(':', '.'),
              (v) => set('cutoff_time', v.replace('.', ':')),
              { inputMode: 'numeric', placeholder: '14.00' },
            )}
            <div>
              <label className="label" htmlFor="rad">
                Radius antar
              </label>
              <div className="relative">
                <input
                  id="rad"
                  type="number"
                  min={1}
                  className="input pr-12"
                  value={s.service_radius_km}
                  onChange={(e) => set('service_radius_km', Number(e.target.value))}
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-text-muted">
                  km
                </span>
              </div>
            </div>
          </div>
          <span className="mt-4 label">Slot jam kirim</span>
          <div className="flex flex-wrap items-center gap-2">
            {s.delivery_slots.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-1 pr-1.5 pl-3 text-xs font-semibold text-primary"
              >
                {t}
                <button
                  type="button"
                  aria-label={`Hapus slot ${t}`}
                  onClick={() =>
                    set(
                      'delivery_slots',
                      s.delivery_slots.filter((x) => x !== t),
                    )
                  }
                  className="flex size-4 items-center justify-center rounded-full hover:bg-primary/15"
                >
                  <Icon name="close" className="text-[12px]" />
                </button>
              </span>
            ))}
            {newSlot === null ? (
              <button
                type="button"
                onClick={() => setNewSlot('')}
                className="rounded-full border border-dashed border-border px-3 py-1 text-xs font-semibold text-text-muted hover:border-primary hover:text-primary"
              >
                + Tambah slot
              </button>
            ) : (
              <input
                autoFocus
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                onBlur={addSlot}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSlot()
                  }
                  if (e.key === 'Escape') setNewSlot(null)
                }}
                placeholder="20.00–21.00"
                aria-label="Slot baru"
                className="w-32 rounded-full border border-primary px-3 py-1 text-xs focus:ring-0"
              />
            )}
          </div>
        </section>

        <section className={cn(card, 'flex items-center justify-between gap-4')}>
          <div>
            <h2 className="text-base font-bold text-text">Pengiriman</h2>
            <p className="text-sm text-text-muted">
              Izinkan ambil sendiri di lokasi toko (Kanggotan, Pleret)
            </p>
          </div>
          <Toggle
            checked={s.allow_pickup}
            onChange={(v) => set('allow_pickup', v)}
            label="Izinkan ambil sendiri"
          />
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur lg:left-[260px]">
        <div className="flex items-center justify-end gap-4 px-md py-3 lg:px-8">
          {error && <span className="mr-auto text-sm text-danger">{error}</span>}
          <button type="button" className="btn-primary px-6" disabled={busy} onClick={save}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </div>
      {toast.node}
    </div>
  )
}
