import { type ReactNode } from 'react'

export function Step({
  n,
  title,
  right,
  children,
  id,
}: {
  n: number
  title: string
  right?: ReactNode
  children: ReactNode
  id?: string
}) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-border py-lg first:pt-0 lg:py-[28px]">
      <div className="mb-md flex items-center justify-between gap-sm">
        <h2 className="flex items-center gap-sm font-h3 text-body-lg font-bold text-text lg:text-h3 lg:font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-text font-label text-label text-surface lg:size-7">
            {n}
          </span>
          {title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  )
}
