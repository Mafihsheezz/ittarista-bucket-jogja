import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { useCart } from '@/store/cart'

/** /keranjang membuka drawer keranjang di atas halaman katalog. */
export default function Keranjang() {
  const open = useCart((s) => s.openDrawer)
  useEffect(() => {
    open(true)
  }, [open])
  return <Navigate to="/katalog" replace />
}
