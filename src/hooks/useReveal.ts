import { useEffect, useRef } from 'react'

/**
 * Animasi muncul saat digulir, dua arah.
 * - Masuk layar (gulir ke bawah atau ke atas) -> tambah .is-in, elemen memudar masuk.
 * - Sudah jauh keluar layar -> .is-in dilepas, jadi animasi diputar lagi saat kembali.
 * - Arah gulir disimpan di <html data-scroll>, supaya saat naik elemen masuk dari atas.
 * Dua observer dengan batas berbeda agar elemen tidak berkedip di tepi layar.
 */
export function useReveal(dep: string) {
  const enter = useRef<IntersectionObserver | null>(null)
  const leave = useRef<IntersectionObserver | null>(null)
  useEffect(() => {
    const els = () => document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-watch])')
    if (
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const all = () =>
        document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'))
      all()
      const mo = new MutationObserver(all)
      mo.observe(document.body, { childList: true, subtree: true })
      return () => mo.disconnect()
    }
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) > 4) {
        document.documentElement.dataset.scroll = y > lastY ? 'down' : 'up'
        lastY = y
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    enter.current = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) e.target.classList.add('is-in')
      },
      { rootMargin: '-6% 0px -8% 0px', threshold: 0.05 },
    )
    leave.current = new IntersectionObserver(
      (es) => {
        for (const e of es) if (!e.isIntersecting) e.target.classList.remove('is-in')
      },
      { rootMargin: '140px 0px 140px 0px', threshold: 0 },
    )
    const watch = () =>
      els().forEach((el) => {
        el.dataset.watch = ''
        enter.current?.observe(el)
        leave.current?.observe(el)
      })
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      enter.current?.disconnect()
      leave.current?.disconnect()
      window.removeEventListener('scroll', onScroll)
      document.querySelectorAll('[data-watch]').forEach((el) => el.removeAttribute('data-watch'))
    }
  }, [dep])
}
