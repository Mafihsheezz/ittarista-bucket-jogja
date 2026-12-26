import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { db, errMsg, useAdminSession } from '@/lib/admin'
import { isDemo } from '@/lib/supabase'
import { cn } from '@/lib/format'
import { Icon, Seo } from '@/components/ui'

/** kerangka dua kolom untuk halaman masuk & reset password */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-neutral lg:grid-cols-[640fr_800fr]">
      <div className="hidden flex-col items-center justify-center bg-secondary-soft px-2xl text-center lg:flex">
        <div className="relative flex h-[360px] w-[290px] items-end justify-center rounded-t-full rounded-b-3xl bg-secondary">
          <img
            src="/demo/hero-beranda.webp"
            alt=""
            className="h-[340px] w-[270px] rounded-t-full rounded-b-3xl object-cover"
          />
        </div>
        <h2 className="mt-xl max-w-[440px] font-display text-[30px] leading-tight font-bold text-text">
          Kelola katalog Ittarista dengan mudah
        </h2>
        <p className="mt-md max-w-[420px] font-body text-body-sm text-text-muted">
          Atur stok produk, update harga, dan pantau status pengiriman toko dari satu dashboard.
        </p>
      </div>
      <div className="flex flex-col items-center justify-center p-md lg:p-2xl">
        {children}
        <Link
          to="/"
          className="mt-lg font-body text-label font-normal text-text-muted hover:text-primary"
        >
          ← Kembali ke website utama
        </Link>
      </div>
    </div>
  )
}

export function AuthCard({
  title,
  sub,
  children,
}: {
  title: string
  sub: string
  children: ReactNode
}) {
  return (
    <div className="w-full max-w-[448px] rounded-2xl border border-border bg-surface p-lg shadow-[0_8px_30px_rgba(45,49,66,0.06)] lg:p-xl">
      <div className="mb-lg flex items-center gap-3">
        <img
          src="/logo.png"
          alt=""
          className="size-10 rounded-full border border-border object-cover"
        />
        <span>
          <span className="block text-sm leading-tight font-bold text-primary">
            Ittarista Bucket Jogja
          </span>
          <span className="block text-xs text-text-muted">Panel Admin Toko</span>
        </span>
      </div>
      <h1 className="font-h2 text-[24px] font-bold text-text">{title}</h1>
      <p className="mt-1 font-body text-body-sm text-text-muted">{sub}</p>
      {children}
    </div>
  )
}

export const authInput = (err?: boolean) =>
  cn(
    'w-full rounded-full border bg-surface px-4 py-2.5 text-sm text-text focus:ring-0',
    err ? 'border-secondary-deep' : 'border-border focus:border-primary',
  )

export default function Login() {
  const { session, isAdmin } = useAdminSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin'
  if (session && isAdmin) return <Navigate to={from} replace />

  const login = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')
    try {
      const { error: dbError } = await db().auth.signInWithPassword({ email, password })
      if (dbError)
        throw new Error(
          dbError.message === 'Invalid login credentials'
            ? 'Email atau password salah'
            : dbError.message,
        )
      nav(from, { replace: true })
    } catch (x) {
      setError(errMsg(x))
    } finally {
      setBusy(false)
    }
  }
  const forgot = async () => {
    if (!email) {
      setError('Isi email dulu, lalu klik Lupa password.')
      return
    }
    setError('')
    const { error: dbError } = await db().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    })
    if (dbError) setError(dbError.message)
    else setInfo('Link reset password sudah dikirim ke email kamu.')
  }

  return (
    <AuthShell>
      <Seo title="Masuk Admin" noindex />
      <AuthCard title="Masuk Admin" sub="Masukkan email dan password akun admin kamu.">
        <form onSubmit={login} className="mt-lg flex flex-col">
          {isDemo && (
            <p className="mb-md rounded-xl bg-secondary-soft p-3 text-sm text-text">
              Mode demo: hubungkan Supabase dulu (lihat README) supaya bisa masuk.
            </p>
          )}
          <label className="mb-1.5 text-sm font-semibold text-text" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={authInput(!!error)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@ittarista.id"
          />
          <div className="mt-md mb-1.5 flex items-baseline justify-between">
            <label className="text-sm font-semibold text-text" htmlFor="pw">
              Password
            </label>
            <button
              type="button"
              onClick={forgot}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Lupa password?
            </button>
          </div>
          <div className="relative">
            <input
              id="pw"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              className={cn(authInput(!!error), 'pr-11')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted hover:text-primary"
            >
              {/* ikon mengikuti keadaan: mata terbuka = password sedang terlihat */}
              <Icon name={show ? 'visibility' : 'visibility_off'} className="text-[20px]" />
            </button>
          </div>
          <button
            type="submit"
            className="mt-lg w-full rounded-full bg-primary py-3 text-sm font-semibold text-surface hover:opacity-90 disabled:opacity-50"
            disabled={busy || isDemo}
          >
            {busy ? 'Memeriksa…' : 'Masuk'}
          </button>
          {error && (
            <p
              role="alert"
              className="mt-md flex items-center gap-2 rounded-xl border border-border px-md py-2.5 text-sm text-danger"
            >
              <Icon name="error" className="text-[18px]" />
              {error}
            </p>
          )}
          {info && (
            <p className="mt-md rounded-xl bg-primary-soft px-md py-2.5 text-sm text-primary">
              {info}
            </p>
          )}
        </form>
      </AuthCard>
    </AuthShell>
  )
}
