import { useMemo, useState } from 'react'
import { useFaqs } from '@/lib/api'
import { cn } from '@/lib/format'
import { Icon, LinesSkeleton, Seo } from '@/components/ui'
import { BlueCta, PinkHeader, useWa } from './info/InfoBlocks'

export function Faq() {
  const { data, isLoading } = useFaqs()
  const { wa } = useWa()
  const [topic, setTopic] = useState('Semua')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const topics = useMemo(
    () => ['Semua', ...new Set((data ?? []).map((f) => f.category).filter(Boolean))],
    [data],
  )
  const list = (data ?? []).filter(
    (f) =>
      (topic === 'Semua' || f.category === topic) &&
      (!q.trim() || `${f.question} ${f.answer}`.toLowerCase().includes(q.trim().toLowerCase())),
  )
  const openId = open ?? list[0]?.id ?? null
  return (
    <>
      <Seo
        title="FAQ"
        description="Jawaban untuk pertanyaan yang sering ditanyakan: same-day, ongkir, pembayaran, custom, dan lainnya."
      />
      <PinkHeader crumb="FAQ" title="Pertanyaan yang Sering Ditanyakan" narrow>
        <label className="relative mt-sm max-w-[520px]">
          <span className="sr-only">Cari pertanyaan</span>
          <Icon
            name="search"
            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[20px] text-text-muted"
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari pertanyaan…"
            className="w-full rounded-full border border-border bg-surface py-2.5 pr-md pl-10 font-body text-body-sm text-text focus:border-primary focus:ring-0"
          />
        </label>
      </PinkHeader>
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-lg px-md py-xl lg:gap-xl lg:px-lg lg:py-2xl">
        <div className="no-scrollbar -mx-md flex gap-sm overflow-x-auto px-md lg:mx-0 lg:flex-wrap lg:px-0">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopic(t)
                setOpen(null)
              }}
              aria-pressed={topic === t}
              className={cn(
                'shrink-0 rounded-full px-md py-xs font-body text-body-sm',
                topic === t
                  ? 'border-2 border-secondary bg-secondary-soft font-bold text-secondary-deep'
                  : 'border border-border bg-surface font-semibold text-text',
              )}
            >
              {t}
            </button>
          ))}
        </div>
        {isLoading ? (
          <LinesSkeleton rows={6} />
        ) : !list.length ? (
          <p className="py-xl text-center font-body text-body-sm text-text-muted">
            Belum ada pertanyaan yang cocok. Tanyakan langsung ke admin lewat WhatsApp.
          </p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {list.map((f) => {
              const on = f.id === openId
              return (
                <div
                  key={f.id}
                  className={cn(
                    'border-l-4 px-md transition-[padding,background-color,border-color] duration-300',
                    on ? 'border-secondary bg-secondary-soft/35 py-lg' : 'border-transparent py-md',
                  )}
                >
                  <h2>
                    <button
                      type="button"
                      aria-expanded={on}
                      onClick={() => setOpen(on ? -1 : f.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-md text-left font-body text-body-sm text-text lg:text-body-md',
                        on ? 'font-bold' : 'font-semibold',
                      )}
                    >
                      <span>{f.question}</span>
                      <Icon
                        name="expand_more"
                        className={cn(
                          'shrink-0 text-[20px] transition-transform duration-300',
                          on ? 'rotate-180 text-secondary-deep' : 'text-text-muted',
                        )}
                      />
                    </button>
                  </h2>
                  <div className="expand-wrap" data-open={on} inert={!on}>
                    <div>
                      <p className="pt-sm font-body text-body-sm text-text">{f.answer}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <BlueCta
        narrow
        title="Pertanyaanmu belum terjawab?"
        sub="Chat langsung dengan admin kami, dengan senang hati akan membantu."
      >
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-xs rounded-full bg-secondary-deep px-lg py-3 font-body text-body-sm font-bold text-surface"
        >
          Tanya via WhatsApp
        </a>
      </BlueCta>
    </>
  )
}
