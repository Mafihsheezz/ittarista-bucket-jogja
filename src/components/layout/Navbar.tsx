import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useSettings } from '@/lib/api'
import { cn } from '@/lib/format'
import { generalMessage, waLink } from '@/lib/wa'
import { useCart } from '@/store/cart'
import { Icon } from '@/components/ui'

const MAIN_NAV = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/katalog', label: 'Katalog' },
  { to: '/rakit-buket', label: 'Rakit Buket' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/kontak', label: 'Kontak' },
]

const MOBILE_NAV = [
  { to: '/', label: 'Beranda' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/rakit-buket', label: 'Rakit Buket' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/kontak', label: 'Kontak & Lokasi' },
  { to: '/cara-pemesanan', label: 'Cara Pemesanan' },
  { to: '/faq', label: 'FAQ' },
  { to: '/kebijakan', label: 'Kebijakan Pemesanan' },
]

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/logo.png"
      alt="Ittarista Bucket Jogja"
      className={cn('object-cover object-center', className)}
    />
  )
}

export function Navbar() {
  const [menu, setMenu] = useState(false)
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const items = useCart((s) => s.items)
  const openDrawer = useCart((s) => s.openDrawer)
  const { data: s } = useSettings()
  const nav = useNavigate()
  const loc = useLocation()
  useEffect(() => {
    setMenu(false)
    setSearching(false)
  }, [loc.pathname, loc.search])
  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menu])
  const count = items.length
  const qty = items.reduce((n, i) => n + i.qty, 0)
  const cartBtn = (
    <button
      type="button"
      onClick={() => openDrawer(true)}
      aria-label={`Keranjang belanja, ${count} item`}
      className="relative inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft"
    >
      <Icon name="shopping_bag" className="text-[22px]" />
      {count > 0 && (
        <span
          key={qty}
          className="absolute top-1 right-1 flex h-4 min-w-4 animate-bump items-center justify-center rounded-full bg-secondary-deep px-xs font-label text-label leading-none text-surface"
        >
          {count}
        </span>
      )}
    </button>
  )
  const searchBtn = (
    <button
      type="button"
      onClick={() => setSearching((v) => !v)}
      aria-label="Cari buket"
      aria-expanded={searching}
      className="inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft"
    >
      <Icon name="search" className="text-[22px]" />
    </button>
  )

  return (
    <header className="sticky top-0 z-30 animate-slide-down border-b border-border bg-neutral/95 backdrop-blur-sm">
      {/* desktop */}
      <div className="mx-auto hidden h-20 max-w-[1328px] items-center justify-between gap-lg px-lg lg:flex">
        <Link
          to="/"
          aria-label="Beranda Ittarista Bucket Jogja"
          className="flex shrink-0 items-center rounded-sm"
        >
          <Logo className="h-12 w-32" />
        </Link>
        <nav aria-label="Menu utama" className="flex items-center gap-lg">
          {MAIN_NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'border-b-2 py-xs font-body text-body-sm font-semibold transition-colors',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-text hover:text-primary',
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-sm">
          {searchBtn}
          {cartBtn}
          <a
            href={waLink(s?.wa_number, generalMessage)}
            target="_blank"
            rel="noreferrer"
            className="press ml-xs inline-flex items-center justify-center gap-xs rounded-full bg-secondary-deep px-md py-sm font-body text-body-sm font-semibold text-surface transition-[opacity,transform] hover:opacity-90"
          >
            <Icon name="chat" className="text-[18px]" />
            <span>Chat WhatsApp</span>
          </a>
        </div>
      </div>

      {/* mobile */}
      <div className="flex h-14 items-center justify-between gap-sm px-md lg:hidden">
        <Link
          to="/"
          aria-label="Beranda Ittarista Bucket Jogja"
          className="flex items-center rounded-sm"
        >
          <Logo className="h-10 w-28" />
        </Link>
        <div className="flex items-center gap-xs">
          {searchBtn}
          {cartBtn}
          <button
            type="button"
            onClick={() => setMenu(true)}
            aria-label="Buka menu"
            aria-expanded={menu}
            className="inline-flex size-10 items-center justify-center rounded-full text-primary"
          >
            <Icon name="menu" className="text-[22px]" />
          </button>
        </div>
      </div>

      {searching && (
        <form
          className="mx-auto max-w-[1200px] animate-slide-down px-md pb-md lg:px-lg"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (q.trim()) nav(`/cari?q=${encodeURIComponent(q.trim())}`)
          }}
        >
          <label className="relative block">
            <span className="sr-only">Kata kunci pencarian</span>
            <Icon
              name="search"
              className="pointer-events-none absolute top-1/2 left-md -translate-y-1/2 text-[20px] text-text-muted"
            />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari buket, mis. satin pink, boneka wisuda…"
              className="w-full rounded-full border border-border bg-surface py-2.5 pr-md pl-11 font-body text-body-sm focus:border-primary focus:ring-0"
            />
          </label>
        </form>
      )}

      {menu && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 animate-fade-in bg-text/40"
            onClick={() => setMenu(false)}
          />
          <div className="absolute inset-x-0 top-0 animate-slide-down rounded-b-xl bg-surface px-[20px] pt-[18px] pb-lg shadow-[0_12px_32px_rgba(45,49,66,0.18)]">
            <div className="mb-sm flex items-center justify-between pl-3">
              <span className="font-body text-[18px] font-bold text-[#233551]">Menu</span>
              <button
                type="button"
                onClick={() => setMenu(false)}
                aria-label="Tutup menu"
                className="inline-flex size-11 items-center justify-center rounded-full bg-[#EDF2F9] text-[#233551]"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>
            <nav aria-label="Menu utama" className="flex flex-col gap-1">
              {MOBILE_NAV.map((n, i) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  style={{ animationDelay: `${0.05 + i * 0.03}s` }}
                  className={({ isActive }) =>
                    cn(
                      'flex h-[46px] animate-fade-up items-center rounded-md px-3 font-body text-[15px] font-medium',
                      isActive ? 'bg-primary-soft text-primary' : 'bg-[#F7F8FB] text-[#233551]',
                    )
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
