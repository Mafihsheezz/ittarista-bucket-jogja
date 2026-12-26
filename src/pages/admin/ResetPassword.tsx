import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { db, errMsg } from '@/lib/admin'
import { Icon, Seo } from '@/components/ui'
import { AuthCard, AuthShell, authInput } from './Login'

/** dibuka dari link email "lupa password" (Supabase sudah membuat sesi pemulihan) */
export default function ResetPassword() {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pw.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }
    if (pw !== pw2) {
      setError('Kedua password tidak sama.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { error: dbError } = await db().auth.updateUser({ password: pw })
      if (dbError) throw new Error(dbError.message)
      nav('/admin', { replace: true })
    } catch (x) {
      setError(errMsg(x))
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthShell>
      <Seo title="Atur Password Baru" noindex />
      <AuthCard
        title="Atur password baru"
        sub="Buat password baru untuk akun admin kamu, minimal 8 karakter."
      >
        <form onSubmit={submit} className="mt-lg flex flex-col">
          <label className="mb-1.5 text-sm font-semibold text-text" htmlFor="pw">
            Password baru
          </label>
          <input
            id="pw"
            type="password"
            autoComplete="new-password"
            className={authInput(!!error)}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          <label className="mt-md mb-1.5 text-sm font-semibold text-text" htmlFor="pw2">
            Ulangi password
          </label>
          <input
            id="pw2"
            type="password"
            autoComplete="new-password"
            className={authInput(!!error)}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
          />
          <button
            type="submit"
            className="mt-lg w-full rounded-full bg-primary py-3 text-sm font-semibold text-surface hover:opacity-90 disabled:opacity-50"
            disabled={busy}
          >
            {busy ? 'Menyimpan…' : 'Simpan password'}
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
        </form>
      </AuthCard>
    </AuthShell>
  )
}
