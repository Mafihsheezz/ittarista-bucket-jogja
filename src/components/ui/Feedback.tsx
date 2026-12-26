import { type ReactNode } from 'react'
import { cn } from '@/lib/format'
import { Icon } from './Icon'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Memuat"
      className={cn(
        'inline-block animate-spin rounded-full border-2 border-primary/25 border-t-primary',
        className ?? 'size-6',
      )}
    />
  )
}

export function PageLoading() {
  return (
    <div className="grid place-items-center py-24">
      <Spinner className="size-8" />
    </div>
  )
}

export function ErrorNote({ error }: { error: unknown }) {
  return (
    <div className="mx-auto max-w-[1200px] px-lg py-16 text-center text-body-sm text-text-muted">
      Data belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.
      <div className="mt-2 text-label">{error instanceof Error ? error.message : ''}</div>
    </div>
  )
}

export function EmptyState({
  icon = 'search_off',
  title,
  text,
  action,
}: {
  icon?: string
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="mx-auto flex max-w-[448px] flex-col items-center px-md py-2xl text-center">
      <span className="mb-md grid size-[72px] place-items-center rounded-full border-2 border-secondary bg-secondary-soft text-secondary-deep">
        <Icon name={icon} className="text-[32px]" />
      </span>
      <h2 className="font-h3 text-h3 text-text">{title}</h2>
      {text && <p className="mt-sm font-body text-body-sm text-text-muted">{text}</p>}
      {action && <div className="mt-lg flex w-full flex-col gap-sm">{action}</div>}
    </div>
  )
}
