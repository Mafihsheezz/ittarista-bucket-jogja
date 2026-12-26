import { type ReactNode } from 'react'
import { useSettings } from '@/lib/api'
import { cn } from '@/lib/format'
import { generalMessage, waLink } from '@/lib/wa'
import { Breadcrumb } from '@/components/ui'

export function PinkHeader({
  crumb,
  title,
  sub,
  narrow,
  strong,
  children,
}: {
  crumb: string
  title: string
  sub?: string
  narrow?: boolean
  strong?: boolean
  children?: ReactNode
}) {
  return (
    <section
      className={cn(
        'border-b border-border py-lg lg:py-xl',
        strong ? 'bg-secondary-soft lg:bg-[#FF95CD]' : 'bg-secondary-soft',
      )}
    >
      <div
        className={cn(
          'mx-auto flex flex-col gap-xs px-md lg:px-lg',
          narrow ? 'max-w-[900px]' : 'max-w-[1200px]',
        )}
      >
        <Breadcrumb
          items={[{ to: '/', label: 'Beranda' }, { label: crumb }]}
          className={cn('animate-fade-up text-label font-semibold', strong && 'lg:text-text')}
        />
        <h1 className="animate-fade-up font-display text-h1-mobile leading-tight font-extrabold tracking-tight text-text [animation-delay:0.08s] lg:text-[48px]">
          {title}
        </h1>
        {sub && (
          <p className="animate-fade-up font-body text-body-sm text-text [animation-delay:0.16s] lg:text-body-lg">
            {sub}
          </p>
        )}
        {children && (
          <div className="flex animate-fade-up flex-col [animation-delay:0.22s]">{children}</div>
        )}
      </div>
    </section>
  )
}

export function BlueCta({
  title,
  sub,
  narrow,
  children,
}: {
  title: string
  sub: string
  narrow?: boolean
  children: ReactNode
}) {
  return (
    <section className="border-b border-surface/15 bg-primary py-xl text-surface lg:py-2xl">
      <div
        data-reveal
        className={cn(
          'mx-auto flex flex-col gap-md px-md text-center lg:flex-row lg:items-center lg:justify-between lg:gap-lg lg:px-lg lg:text-left',
          narrow ? 'max-w-[900px]' : 'max-w-[1200px]',
        )}
      >
        <div className="flex flex-col gap-xs">
          <h2 className="font-display text-[24px] font-bold text-surface lg:text-h2">{title}</h2>
          <p className="hidden font-body text-body-md text-surface/90 lg:block">{sub}</p>
        </div>
        <div className="grid shrink-0 auto-cols-fr grid-flow-col gap-sm lg:flex lg:items-center lg:gap-md">
          {children}
        </div>
      </div>
    </section>
  )
}

export function useWa() {
  const { data: s } = useSettings()
  return { s, wa: waLink(s?.wa_number, generalMessage) }
}
