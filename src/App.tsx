import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router'
import PublicLayout from '@/components/layout/PublicLayout'
import { PageLoading } from '@/components/ui'
import Beranda from '@/pages/Beranda'
import Katalog from '@/pages/Katalog'
import DetailProduk from '@/pages/DetailProduk'
import RakitBuket from '@/pages/RakitBuket'
import Keranjang from '@/pages/Keranjang'
import Galeri from '@/pages/Galeri'
import NotFound from '@/pages/NotFound'
import { CaraPemesanan } from '@/pages/CaraPemesanan'
import { Faq } from '@/pages/Faq'
import { Kebijakan } from '@/pages/Kebijakan'
import { Kontak } from '@/pages/Kontak'

// halaman admin dimuat terpisah supaya pengunjung tidak ikut mengunduh kodenya
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'))
const Login = lazy(() => import('@/pages/admin/Login'))
const ResetPassword = lazy(() => import('@/pages/admin/ResetPassword'))
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const ProdukList = lazy(() => import('@/pages/admin/ProdukList'))
const ProdukForm = lazy(() => import('@/pages/admin/ProdukForm'))
const KategoriMomen = lazy(() => import('@/pages/admin/KategoriMomen'))
const Tambahan = lazy(() => import('@/pages/admin/Tambahan'))
const KontenBeranda = lazy(() => import('@/pages/admin/KontenBeranda'))
const GaleriAdmin = lazy(() => import('@/pages/admin/GaleriAdmin'))
const FaqAdmin = lazy(() => import('@/pages/admin/FaqAdmin'))
const Pengaturan = lazy(() => import('@/pages/admin/Pengaturan'))
const Akun = lazy(() => import('@/pages/admin/Akun'))

const L = (el: ReactNode) => <Suspense fallback={<PageLoading />}>{el}</Suspense>

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Beranda /> },
      { path: '/katalog', element: <Katalog /> },
      { path: '/katalog/:kategori', element: <Katalog /> },
      { path: '/cari', element: <Katalog /> },
      { path: '/produk/:slug', element: <DetailProduk /> },
      { path: '/rakit-buket', element: <RakitBuket /> },
      { path: '/request-custom', element: <RakitBuket /> },
      { path: '/keranjang', element: <Keranjang /> },
      { path: '/cara-pemesanan', element: <CaraPemesanan /> },
      { path: '/faq', element: <Faq /> },
      { path: '/galeri', element: <Galeri /> },
      { path: '/kontak', element: <Kontak /> },
      { path: '/kebijakan', element: <Kebijakan /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  { path: '/admin/login', element: L(<Login />) },
  { path: '/admin/reset-password', element: L(<ResetPassword />) },
  {
    path: '/admin',
    element: L(<AdminLayout />),
    children: [
      { index: true, element: L(<Dashboard />) },
      { path: 'produk', element: L(<ProdukList />) },
      { path: 'produk/baru', element: L(<ProdukForm />) },
      { path: 'produk/:id', element: L(<ProdukForm />) },
      { path: 'kategori', element: L(<KategoriMomen />) },
      { path: 'tambahan', element: L(<Tambahan />) },
      { path: 'konten-beranda', element: L(<KontenBeranda />) },
      { path: 'galeri', element: L(<GaleriAdmin />) },
      { path: 'faq', element: L(<FaqAdmin />) },
      { path: 'pengaturan', element: L(<Pengaturan />) },
      { path: 'akun', element: L(<Akun />) },
    ],
  },
])
