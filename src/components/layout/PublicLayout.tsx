import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { CartDrawer } from './CartDrawer'
import { AddedToast } from './AddedToast'
import { DemoNote } from './DemoNote'
import { FloatingButtons } from './FloatingButtons'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { useReveal } from '@/hooks/useReveal'

export default function PublicLayout() {
  const loc = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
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
