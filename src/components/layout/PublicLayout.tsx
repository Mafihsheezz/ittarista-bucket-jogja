import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useSettings } from '@/lib/api'
import { cn } from '@/lib/format'
import { generalMessage, waLink } from '@/lib/wa'
import { useCart } from '@/store/cart'
import { Icon, WhatsAppIcon } from '@/components/ui'
import { CartDrawer } from './CartDrawer'
import { isDemo } from '@/lib/supabase'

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

export const formatWa = (n?: string) => (n ? '0' + n.replace(/^62/, '').replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3') : '0856-9169-6572')

function Logo({ className }: { className?: string }) {
  return <img src="/logo.png" alt="Ittarista Bucket Jogja" className={cn('object-cover object-center', className)} />
}

function Navbar() {
  const [menu, setMenu] = useState(false)
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const items = useCart((s) => s.items)
  const openDrawer = useCart((s) => s.openDrawer)
  const { data: s } = useSettings()
  const nav = useNavigate()
  const loc = useLocation()
  useEffect(() => { setMenu(false); setSearching(false) }, [loc.pathname, loc.search])
  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menu])
  const count = items.length
  const cartBtn = (
    <button type="button" onClick={() => openDrawer(true)} aria-label={`Keranjang belanja, ${count} item`} className="relative inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft">
      <Icon name="shopping_bag" className="text-[22px]" />
      {count > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary-deep px-xs font-label text-label leading-none text-surface">{count}</span>}
    </button>
  )
  const searchBtn = (
    <button type="button" onClick={() => setSearching((v) => !v)} aria-label="Cari buket" aria-expanded={searching} className="inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft">
      <Icon name="search" className="text-[22px]" />
    </button>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-neutral/95 backdrop-blur-sm">
      {/* desktop */}
      <div className="mx-auto hidden h-20 max-w-[1328px] items-center justify-between gap-lg px-lg lg:flex">
        <Link to="/" aria-label="Beranda Ittarista Bucket Jogja" className="flex shrink-0 items-center rounded-sm"><Logo className="h-12 w-32" /></Link>
        <nav aria-label="Menu utama" className="flex items-center gap-lg">
          {MAIN_NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cn('border-b-2 py-xs font-body text-body-sm font-semibold transition-colors', isActive ? 'border-primary text-primary' : 'border-transparent text-text hover:text-primary')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-sm">
          {searchBtn}
          {cartBtn}
          <a href={waLink(s?.wa_number, generalMessage)} target="_blank" rel="noreferrer" className="ml-xs inline-flex items-center justify-center gap-xs rounded-full bg-secondary px-md py-sm font-body text-body-sm font-semibold text-surface transition-opacity hover:opacity-90">
            <Icon name="chat" className="text-[18px]" />
            <span>Chat WhatsApp</span>
          </a>
        </div>
      </div>

      {/* mobile */}
      <div className="flex h-14 items-center justify-between gap-sm px-md lg:hidden">
        <Link to="/" aria-label="Beranda Ittarista Bucket Jogja" className="flex items-center rounded-sm"><Logo className="h-10 w-28" /></Link>
        <div className="flex items-center gap-xs">
          {searchBtn}
          {cartBtn}
          <button type="button" onClick={() => setMenu(true)} aria-label="Buka menu" aria-expanded={menu} className="inline-flex size-10 items-center justify-center rounded-full text-primary">
            <Icon name="menu" className="text-[22px]" />
          </button>
        </div>
      </div>

      {searching && (
        <form className="mx-auto max-w-[1200px] px-md pb-md lg:px-lg" role="search"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) nav(`/cari?q=${encodeURIComponent(q.trim())}`) }}>
          <label className="relative block">
            <span className="sr-only">Kata kunci pencarian</span>
            <Icon name="search" className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-[20px] text-text-muted" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari buket, mis. satin pink, boneka wisuda…"
              className="w-full rounded-full border border-border bg-surface py-2.5 pl-11 pr-md font-body text-body-sm focus:border-primary focus:ring-0" />
          </label>
        </form>
      )}

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Tutup menu" className="absolute inset-0 bg-text/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-x-0 top-0 rounded-b-xl bg-surface px-[20px] pb-lg pt-[18px] shadow-[0_12px_32px_rgba(45,49,66,0.18)]">
            <div className="mb-sm flex items-center justify-between pl-3">
              <span className="font-body text-[18px] font-bold text-[#233551]">Menu</span>
              <button type="button" onClick={() => setMenu(false)} aria-label="Tutup menu" className="inline-flex size-11 items-center justify-center rounded-full bg-[#EDF2F9] text-[#233551]">
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>
            <nav aria-label="Menu utama" className="flex flex-col gap-1">
              {MOBILE_NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/'}
                  className={({ isActive }) => cn('flex h-[46px] items-center rounded-md px-3 font-body text-[15px] font-medium', isActive ? 'bg-primary-soft text-primary' : 'bg-[#F7F8FB] text-[#233551]')}>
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

function Footer() {
  const { data: s } = useSettings()
  const ig = s?.instagram_url ?? 'https://www.instagram.com/ittaaristabucketjogja/'
  const wa = waLink(s?.wa_number, generalMessage)
  const link = 'font-body text-body-sm text-surface/90 hover:underline'
  return (
    <footer className="mt-auto bg-primary text-surface">
      {/* desktop */}
      <div className="hidden py-2xl lg:block">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-xl px-xl">
          <div className="col-span-4 flex flex-col gap-md">
            <span className="inline-flex w-fit rounded-md bg-surface px-sm py-xs"><Logo className="h-10 w-28" /></span>
            <p className="font-body text-body-sm text-surface/90">Kanggotan, Pleret, Bantul, Yogyakarta</p>
            <div className="flex flex-col gap-xs pt-xs">
              <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-xs font-body text-body-sm font-semibold text-surface hover:underline">
                <Icon name="chat" className="text-[18px]" /><span>{formatWa(s?.wa_number)}</span>
              </a>
              <a href={ig} target="_blank" rel="noreferrer" className="inline-flex items-center gap-xs font-body text-body-sm font-semibold text-surface hover:underline">
                <Icon name="photo_camera" className="text-[18px]" /><span>@ittaaristabucketjogja</span>
              </a>
            </div>
          </div>
          <div className="col-span-4 flex flex-col gap-sm">
            <h3 className="font-body text-body-sm font-semibold text-surface">Belanja</h3>
            <Link to="/katalog" className={link}>Katalog</Link>
            <Link to="/rakit-buket" className={link}>Rakit Buket</Link>
            <Link to="/cara-pemesanan" className={link}>Cara Pemesanan</Link>
            <Link to="/faq" className={link}>FAQ</Link>
          </div>
          <div className="col-span-4 flex flex-col gap-sm">
            <h3 className="font-body text-body-sm font-semibold text-surface">Informasi</h3>
            <Link to="/galeri" className={link}>Galeri</Link>
            <Link to="/kontak" className={link}>Kontak & Lokasi</Link>
            <Link to="/kebijakan" className={link}>Kebijakan Pemesanan</Link>
          </div>
        </div>
        <div className="mx-auto mt-lg max-w-[1248px] border-t border-surface/20 px-[56px] pt-lg">
          <p className="font-label text-label text-surface/90">© {new Date().getFullYear()} Ittarista Bucket Jogja</p>
        </div>
      </div>

      {/* mobile */}
      <div className="flex flex-col gap-lg px-md pb-[88px] pt-xl lg:hidden">
        <div className="flex flex-col gap-sm">
          <span className="inline-flex w-fit rounded-md bg-surface px-sm py-xs"><Logo className="h-9 w-24" /></span>
          <p className="font-body text-body-sm text-surface/90">Kanggotan, Pleret, Bantul, Yogyakarta</p>
        </div>
        <div className="grid grid-cols-2 gap-sm border-t border-surface/20 pt-md">
          <Link to="/katalog" className={link}>Katalog</Link>
          <Link to="/rakit-buket" className={link}>Rakit Buket</Link>
          <Link to="/cara-pemesanan" className={link}>Cara Pemesanan</Link>
          <Link to="/faq" className={link}>FAQ</Link>
        </div>
        <p className="font-label text-label text-surface/90">© {new Date().getFullYear()} Ittarista Bucket Jogja</p>
      </div>
    </footer>
  )
}

function FloatingButtons() {
  const { data: s } = useSettings()
  const loc = useLocation()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 400)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // di mobile, halaman rakit & detail punya bilah bawah sendiri
  const hasBar = /^\/(rakit-buket|produk\/)/.test(loc.pathname)
  return (
    <div className={cn('fixed bottom-4 right-4 z-40 flex-col items-center gap-3 lg:bottom-6 lg:right-6', hasBar ? 'hidden lg:flex' : 'flex')}>
      {scrolled && (
        <button type="button" onClick={() => window.scrollTo({ top: 0 })} aria-label="Kembali ke atas" className="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-primary shadow-[0_4px_16px_rgba(63,95,143,0.16)]">
          <Icon name="arrow_upward" className="text-[20px]" />
        </button>
      )}
      <a href={waLink(s?.wa_number, generalMessage)} target="_blank" rel="noreferrer" aria-label="Chat admin via WhatsApp" className="flex size-[52px] items-center justify-center rounded-full bg-whatsapp text-surface shadow-[0_4px_16px_rgba(63,95,143,0.22)] lg:size-14">
        <WhatsAppIcon className="size-6 lg:size-7" />
      </a>
    </div>
  )
}

function DemoNote() {
  const [hide, setHide] = useState(false)
  if (!isDemo || hide) return null
  return (
    <div className="fixed bottom-4 left-4 z-40 flex max-w-[260px] items-start gap-sm rounded-md bg-text/90 px-3 py-2 font-body text-[12px] leading-snug text-surface shadow-lg">
      <span>Mode demo: data contoh. Isi file .env Supabase untuk data asli.</span>
      <button type="button" onClick={() => setHide(true)} aria-label="Tutup catatan demo" className="shrink-0"><Icon name="close" className="text-[16px]" /></button>
    </div>
  )
}

export default function PublicLayout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  return (
    <div id="top" className="flex min-h-dvh flex-col bg-neutral">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
      <FloatingButtons />
      <CartDrawer />
      <DemoNote />
    </div>
  )
}
