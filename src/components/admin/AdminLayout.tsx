import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { useAdminSession, db } from '@/lib/admin'
import { isDemo } from '@/lib/supabase'
import { cn } from '@/lib/format'
import { Icon, PageLoading, Seo } from '@/components/ui'
import { HeaderSlot } from './kit'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/produk', label: 'Produk', icon: 'inventory_2' },
  { to: '/admin/kategori', label: 'Kategori & Momen', icon: 'category' },
  { to: '/admin/tambahan', label: 'Tambahan', icon: 'add_circle' },
  { to: '/admin/konten-beranda', label: 'Konten Beranda', icon: 'web' },
  { to: '/admin/galeri', label: 'Galeri', icon: 'photo_library' },
  { to: '/admin/faq', label: 'FAQ', icon: 'help' },
  { to: '/admin/pengaturan', label: 'Pengaturan Toko', icon: 'storefront' },
  { to: '/admin/akun', label: 'Akun', icon: 'person' },
]

function titleFor(path: string) {
  if (path === '/admin/produk/baru' || /^\/admin\/produk\/\d+/.test(path))
    return 'Tambah / Edit Produk'
  const hit = [...NAV]
    .sort((a, b) => b.to.length - a.to.length)
    .find((n) => (n.end ? path === n.to : path.startsWith(n.to)))
  return hit?.label ?? 'Admin'
}

function Notice({
  title,
  children,
  action,
}: {
  title: string
  children: React.ReactNode
  action: React.ReactNode
}) {
  return (
    <div className="grid min-h-dvh place-items-center bg-neutral p-lg text-center">
      <div className="max-w-[448px] rounded-2xl border border-border bg-surface p-xl">
        <img src="/logo.png" alt="Ittarista" className="mx-auto mb-md h-10 w-28 object-cover" />
        <h1 className="font-h3 text-h3 text-text">{title}</h1>
        <p className="mt-sm font-body text-body-sm text-text-muted">{children}</p>
        <div className="mt-lg">{action}</div>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const { session, isAdmin, loading } = useAdminSession()
  const [open, setOpen] = useState(false)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [actions, setActions] = useState(0)
  const mark = useCallback((d: 1 | -1) => setActions((n) => n + d), [])
  const slotCtx = useMemo(() => ({ el: slot, mark }), [slot, mark])
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  const outline =
    'inline-flex items-center justify-center gap-2 rounded-full border border-primary px-lg py-2.5 font-body text-body-sm font-semibold text-primary hover:bg-primary-soft'
  if (isDemo) {
    return (
      <Notice
        title="Dashboard admin butuh Supabase"
        action={
          <Link to="/" className={outline}>
            Kembali ke website
          </Link>
        }
      >
        Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_KEY</code> di file{' '}
        <code>.env</code>, lalu jalankan ulang <code>npm run dev</code>. Langkahnya ada di README.
      </Notice>
    )
  }
  if (loading) return <PageLoading />
  if (!session) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  if (!isAdmin) {
    return (
      <Notice
        title="Akun ini bukan admin"
        action={
          <button type="button" className={outline} onClick={() => db().auth.signOut()}>
            Keluar
          </button>
        }
      >
        Tambahkan user ini ke tabel <code>admins</code> di Supabase (lihat README), lalu masuk lagi.
      </Notice>
    )
  }
  const email = session.user.email ?? ''
  const name = (session.user.user_metadata?.name as string | undefined) || 'Admin Ittarista'
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const side = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/admin" className="mb-4 flex items-center gap-3 border-b border-border px-2 pb-6">
          <img
            src="/logo.png"
            alt=""
            className="size-10 rounded-xl border border-border object-cover"
          />
          <span>
            <span className="block text-sm leading-tight font-bold text-primary">Ittarista</span>
            <span className="block text-xs text-text-muted">Admin Panel</span>
          </span>
        </Link>
        <nav aria-label="Menu admin" className="flex flex-col gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition',
                  isActive
                    ? 'bg-primary-soft font-semibold text-primary'
                    : 'font-medium text-text-muted hover:bg-neutral hover:text-text',
                )
              }
            >
              <Icon name={n.icon} className="text-xl" />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-2.5 border-t border-border pt-5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-primary px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary-soft"
        >
          <Icon name="open_in_new" className="text-lg" />
          <span>Lihat Website</span>
        </a>
        <button
          type="button"
          onClick={() => db().auth.signOut()}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-text-muted transition hover:bg-neutral hover:text-danger"
        >
          <Icon name="logout" className="text-lg" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-neutral lg:flex">
      <Seo title={`Admin ${titleFor(loc.pathname)}`} noindex />
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 border-r border-border bg-surface lg:block">
        {side}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="group sticky top-0 z-30 flex items-center justify-between gap-md border-b border-border bg-surface px-md py-3 lg:px-8 lg:py-4">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              aria-label="Buka menu"
              onClick={() => setOpen(true)}
              className="flex size-10 items-center justify-center rounded-full text-primary hover:bg-primary-soft lg:hidden"
            >
              <Icon name="menu" />
            </button>
            {loc.pathname !== '/admin' && loc.pathname.split('/').length > 3 && (
              <Link
                to={loc.pathname.replace(/\/[^/]+$/, '')}
                aria-label="Kembali"
                className="hidden size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral lg:flex"
              >
                <Icon name="arrow_back" className="text-[22px]" />
              </Link>
            )}
            <h1 className="text-lg font-bold tracking-tight text-text lg:text-xl">
              {titleFor(loc.pathname)}
            </h1>
          </div>
          <div ref={setSlot} className="hdr-act flex items-center gap-2.5 empty:hidden" />
          <div className={cn('flex items-center gap-3', actions > 0 && 'hidden')}>
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight font-semibold text-text">{name}</p>
              <p className="text-xs text-text-muted">{email}</p>
            </div>
            <span
              className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary"
              aria-hidden="true"
            >
              {initials}
            </span>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-md lg:p-8">
          <div className="mx-auto w-full max-w-[1100px] lg:mx-0">
            <HeaderSlot.Provider value={slotCtx}>
              <Outlet />
            </HeaderSlot.Provider>
          </div>
        </main>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu admin"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-text/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute top-0 left-0 h-full w-[280px] bg-surface">
            <button
              type="button"
              aria-label="Tutup"
              className="absolute top-4 right-3 flex size-9 items-center justify-center rounded-full text-text-muted hover:bg-neutral"
              onClick={() => setOpen(false)}
            >
              <Icon name="close" />
            </button>
            {side}
          </aside>
        </div>
      )}
    </div>
  )
}
