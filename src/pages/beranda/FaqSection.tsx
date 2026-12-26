import { Link } from 'react-router'
import { useFaqs } from '@/lib/api'
import { Accordion, LinesSkeleton, Skeleton } from '@/components/ui'
import { cn } from '@/lib/format'
import { wrap } from './layout'

export function FaqSection() {
  const { data, isLoading } = useFaqs(true)
  if (isLoading)
    return (
      <section aria-label="Memuat FAQ" className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}>
        <Skeleton className="h-8 w-52" />
        <LinesSkeleton rows={5} />
      </section>
    )
  if (!data?.length) return null
  return (
    <section
      aria-labelledby="faq-heading"
      data-reveal
      className={cn(wrap, 'flex flex-col gap-md lg:gap-lg')}
    >
      <div className="flex items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h2 id="faq-heading" className="font-h2 text-[24px] font-bold text-text lg:text-h2">
            Pertanyaan umum
          </h2>
          <p className="hidden font-body text-body-md text-text-muted lg:block">
            Jawaban singkat untuk pertanyaan yang paling sering masuk ke WhatsApp.
          </p>
        </div>
        <Link
          to="/faq"
          className="shrink-0 font-body text-body-sm font-semibold text-primary hover:underline"
        >
          Lihat semua<span className="hidden lg:inline"> FAQ</span>
        </Link>
      </div>
      <Accordion items={data.slice(0, 5).map((f) => ({ q: f.question, a: f.answer }))} />
    </section>
  )
}
