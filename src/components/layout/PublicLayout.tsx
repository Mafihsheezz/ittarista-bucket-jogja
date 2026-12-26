import { useEffect, useRef, useState } from 'react'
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
  const qty = items.reduce((n, i) => n + i.qty, 0)
  const cartBtn = (
    <button type="button" onClick={() => openDrawer(true)} aria-label={`Keranjang belanja, ${count} item`} className="relative inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft">
      <Icon name="shopping_bag" className="text-[22px]" />
      {count > 0 && <span key={qty} className="absolute right-1 top-1 flex animate-bump h-4 min-w-4 items-center justify-center rounded-full bg-secondary-deep px-xs font-label text-label leading-none text-surface">{count}</span>}
    </button>
  )
  const searchBtn = (
    <button type="button" onClick={() => setSearching((v) => !v)} aria-label="Cari buket" aria-expanded={searching} className="inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-soft">
      <Icon name="search" className="text-[22px]" />
    </button>
  )

  return (
    <header className="sticky top-0 z-30 animate-slide-down border-b border-border bg-neutral/95 backdrop-blur-sm">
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
          <a href={waLink(s?.wa_number, generalMessage)} target="_blank" rel="noreferrer" className="press ml-xs inline-flex items-center justify-center gap-xs rounded-full bg-secondary-deep px-md py-sm font-body text-body-sm font-semibold text-surface transition-[opacity,transform] hover:opacity-90">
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
        <form className="mx-auto max-w-[1200px] animate-slide-down px-md pb-md lg:px-lg" role="search"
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
          <button type="button" aria-label="Tutup menu" className="absolute inset-0 animate-fade-in bg-text/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-x-0 top-0 animate-slide-down rounded-b-xl bg-surface px-[20px] pb-lg pt-[18px] shadow-[0_12px_32px_rgba(45,49,66,0.18)]">
            <div className="mb-sm flex items-center justify-between pl-3">
              <span className="font-body text-[18px] font-bold text-[#233551]">Menu</span>
              <button type="button" onClick={() => setMenu(false)} aria-label="Tutup menu" className="inline-flex size-11 items-center justify-center rounded-full bg-[#EDF2F9] text-[#233551]">
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>
            <nav aria-label="Menu utama" className="flex flex-col gap-1">
              {MOBILE_NAV.map((n, i) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/'} style={{ animationDelay: `${0.05 + i * 0.03}s` }}
                  className={({ isActive }) => cn('flex h-[46px] animate-fade-up items-center rounded-md px-3 font-body text-[15px] font-medium', isActive ? 'bg-primary-soft text-primary' : 'bg-[#F7F8FB] text-[#233551]')}>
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
      <div className="hidden py-2xl md:block">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-lg px-lg lg:gap-xl lg:px-xl">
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
        <div className="mx-auto mt-lg max-w-[1248px] border-t border-surface/20 px-lg pt-lg lg:px-[56px]">
          <p className="font-label text-label text-surface/90">© {new Date().getFullYear()} Ittarista Bucket Jogja</p>
        </div>
      </div>

      {/* mobile */}
      <div className="flex flex-col gap-lg px-md pb-[88px] pt-xl md:hidden">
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
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Kembali ke atas" className="press flex size-10 animate-scale-in items-center justify-center rounded-full border border-border bg-surface text-primary shadow-[0_4px_16px_rgba(63,95,143,0.16)]">
          <Icon name="arrow_upward" className="text-[20px]" />
        </button>
      )}
      <a href={waLink(s?.wa_number, generalMessage)} target="_blank" rel="noreferrer" aria-label="Chat admin via WhatsApp" className="press relative flex size-[52px] items-center justify-center rounded-full bg-whatsapp text-surface shadow-[0_4px_16px_rgba(63,95,143,0.22)] lg:size-14">
        <span className="absolute inset-0 animate-ping-soft rounded-full bg-whatsapp" aria-hidden="true" />
        <WhatsAppIcon className="relative size-6 lg:size-7" />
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

/** notifikasi kecil saat produk ditambah dari kartu */
function AddedToast() {
  const last = useCart((s) => s.lastAdded)
  const openDrawer = useCart((s) => s.openDrawer)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!last) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 3200)
    return () => clearTimeout(t)
  }, [last])
  if (!show || !last) return null
  return (
    <div key={last.at} role="status" className="fixed inset-x-4 top-[68px] z-50 mx-auto flex max-w-[380px] animate-slide-down items-center gap-sm rounded-lg border border-border bg-surface p-2 pr-3 shadow-[0_12px_32px_rgba(45,49,66,0.16)] lg:left-auto lg:right-6 lg:top-[92px] lg:mx-0">
      {last.image ? <img src={last.image} alt="" className="size-11 shrink-0 rounded-md object-cover" /> : <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary-soft text-secondary-deep"><Icon name="check" className="text-[20px]" /></span>}
      <div className="min-w-0 flex-1">
        <p className="font-body text-[12px] text-success">Masuk keranjang</p>
        <p className="truncate font-body text-body-sm font-semibold text-text">{last.name}</p>
      </div>
      <button type="button" onClick={() => { setShow(false); openDrawer(true) }} className="press shrink-0 rounded-full bg-primary px-3 py-1.5 font-body text-[12px] font-semibold text-surface">Lihat</button>
    </div>
  )
}

/**
 * Animasi muncul saat digulir, dua arah.
 * - Masuk layar (gulir ke bawah atau ke atas) -> tambah .is-in, elemen memudar masuk.
 * - Sudah jauh keluar layar -> .is-in dilepas, jadi animasi diputar lagi saat kembali.
 * - Arah gulir disimpan di <html data-scroll>, supaya saat naik elemen masuk dari atas.
 * Dua observer dengan batas berbeda agar elemen tidak berkedip di tepi layar.
 */
function useReveal(dep: string) {
  const enter = useRef<IntersectionObserver | null>(null)
  const leave = useRef<IntersectionObserver | null>(null)
  useEffect(() => {
    const els = () => document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-watch])')
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const all = () => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'))
      all(); const mo = new MutationObserver(all); mo.observe(document.body, { childList: true, subtree: true })
      return () => mo.disconnect()
    }
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) > 4) { document.documentElement.dataset.scroll = y > lastY ? 'down' : 'up'; lastY = y }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    enter.current = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) e.target.classList.add('is-in')
    }, { rootMargin: '-6% 0px -8% 0px', threshold: 0.05 })
    leave.current = new IntersectionObserver((es) => {
      for (const e of es) if (!e.isIntersecting) e.target.classList.remove('is-in')
    }, { rootMargin: '140px 0px 140px 0px', threshold: 0 })
    const watch = () => els().forEach((el) => { el.dataset.watch = ''; enter.current?.observe(el); leave.current?.observe(el) })
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect(); enter.current?.disconnect(); leave.current?.disconnect()
      window.removeEventListener('scroll', onScroll)
      document.querySelectorAll('[data-watch]').forEach((el) => el.removeAttribute('data-watch'))
    }
  }, [dep])
}

export default function PublicLayout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  useReveal(loc.pathname)
  return (
    <div id="top" className="flex min-h-dvh flex-col bg-neutral">
      <Navbar />
      {/* key: tiap ganti halaman, konten memudar masuk */}
      <main key={loc.pathname.split('/')[1]} className="flex flex-1 animate-fade-in flex-col">
        <Outlet />
      </main>
      <Footer />
      <FloatingButtons />
      <CartDrawer />
      <AddedToast />
      <DemoNote />
    </div>
  )
}
