import { type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/format'

export type Crumb = { to?: string; label: string }

export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('font-body text-body-sm text-text-muted', className)}
    >
      <ol className="flex flex-wrap items-center gap-x-sm gap-y-1">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-sm">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.to ? (
              <Link to={c.to} className="hover:text-primary">
                {c.label}
              </Link>
            ) : (
              <span className="font-semibold text-text" aria-current="page">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Judul halaman sederhana (dipakai halaman info). */
export function PageHeader({
  crumbs,
  title,
  subtitle,
  children,
}: {
  crumbs?: { to?: string; label: string }[]
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-md pt-lg lg:px-lg lg:pt-xl">
      {crumbs && <Breadcrumb items={crumbs} className="mb-sm" />}
      <h1 className="font-h1 text-h1-mobile text-text lg:text-h1">{title}</h1>
      {subtitle && (
        <p className="mt-xs font-body text-body-sm text-text-muted lg:text-body-md">{subtitle}</p>
      )}
      {children}
    </section>
  )
}
