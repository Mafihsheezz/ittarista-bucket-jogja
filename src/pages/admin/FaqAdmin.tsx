import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/admin'
import type { Faq } from '@/lib/types'
import { aBtn, aCard } from '@/components/admin/SimpleCrud'
import {
  HeaderAction,
  Pill,
  SortList,
  Toggle,
  pillTone,
  saveOrder,
  useRowEditor,
} from '@/components/admin/kit'
import { Icon, Spinner } from '@/components/ui'

type R = Record<string, unknown> & { id: number }

export default function FaqAdmin() {
  const qc = useQueryClient()
  const faqs = useQuery({
    queryKey: ['admin', 'faqs'],
    queryFn: async () =>
      (await db().from('faqs').select('*').order('sort_order').order('id')).data as Faq[],
  })
  const refresh = () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  const groups = [...new Set((faqs.data ?? []).map((f) => f.category))]
  const ed = useRowEditor({
    table: 'faqs',
    title: 'FAQ',
    rows: (faqs.data ?? []) as unknown as R[],
    fields: [
      { key: 'question', label: 'Pertanyaan', type: 'text', required: true },
      { key: 'answer', label: 'Jawaban', type: 'textarea', required: true },
      {
        key: 'category',
        label: 'Kelompok',
        type: 'text',
        required: true,
        help: groups.length
          ? `Yang sudah ada: ${groups.join(', ')}`
          : 'Mis. Pengiriman, Same-day, Custom, Pembayaran.',
      },
      { key: 'show_on_home', label: 'Tampil di Beranda (maks. 5)', type: 'bool' },
      { key: 'is_visible', label: 'Tampil di website', type: 'bool' },
    ],
    validate: (r, all) =>
      r.show_on_home && all.filter((x) => x.show_on_home && x.id !== r.id).length >= 5
        ? 'Sudah ada 5 FAQ di Beranda. Matikan salah satu dulu.'
        : null,
  })
  const setVisible = async (f: Faq, v: boolean) => {
    await db().from('faqs').update({ is_visible: v }).eq('id', f.id)
    refresh()
  }

  return (
    <div className="max-w-[960px]">
      <HeaderAction>
        <button
          type="button"
          className={aBtn}
          onClick={() =>
            ed.open({ id: 0, category: 'Umum', is_visible: true, show_on_home: false })
          }
        >
          <Icon name="add" className="text-[18px]" />
          Tambah FAQ
        </button>
      </HeaderAction>
      <div className={aCard}>
        {faqs.isLoading ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : (
          <SortList
            items={faqs.data ?? []}
            onReorder={async (ids) => {
              await saveOrder('faqs', ids)
              refresh()
            }}
            empty="Belum ada FAQ."
            render={(f, handle) => (
              <>
                {handle}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span
                    className={
                      f.is_visible
                        ? 'text-sm font-bold text-text'
                        : 'text-sm font-bold text-text-muted'
                    }
                  >
                    {f.question}
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <Pill tone={pillTone(f.category)}>{f.category}</Pill>
                    {f.show_on_home && (
                      <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                        <Icon name="home" className="text-[14px]" />
                        Beranda
                      </span>
                    )}
                  </span>
                </span>
                <Toggle
                  checked={f.is_visible}
                  onChange={(v) => setVisible(f, v)}
                  label="Tampilkan FAQ"
                />
                <button
                  type="button"
                  aria-label="Ubah FAQ"
                  className="flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral hover:text-primary"
                  onClick={() => ed.open(f as unknown as R)}
                >
                  <Icon name="edit" className="text-[18px]" />
                </button>
              </>
            )}
          />
        )}
      </div>
      <p className="mt-3 text-xs text-text-muted">
        Pakai panah atau seret baris untuk mengubah urutan. Ikon rumah menandai FAQ yang tampil di
        Beranda.
      </p>
      {ed.modal}
    </div>
  )
}
