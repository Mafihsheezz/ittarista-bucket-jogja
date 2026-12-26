import { useEffect, useState } from 'react'
import { db, errMsg, useAdminSession } from '@/lib/admin'
import { aCard } from '@/components/admin/SimpleCrud'
import { useToast } from '@/components/admin/kit'
import { cn } from '@/lib/format'

export default function Akun() {
  const { session } = useAdminSession()
  const curEmail = session?.user.email ?? ''
  const curName = (session?.user.user_metadata?.name as string | undefined) ?? 'Admin Ittarista'
  const [name, setName] = useState(curName)
  const [email, setEmail] = useState(curEmail)
  const [oldPw, setOldPw] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  useEffect(() => {
    setName(curName)
    setEmail(curEmail)
  }, [curName, curEmail])

  const save = async () => {
    setError('')
    const wantPw = !!(oldPw || pw || pw2)
    if (wantPw) {
      if (!oldPw) {
        setError('Isi password lama untuk mengganti password.')
        return
      }
      if (pw.length < 8) {
        setError('Password baru minimal 8 karakter.')
        return
      }
      if (pw !== pw2) {
        setError('Ulangi password tidak sama.')
        return
      }
    }
    setBusy(true)
    try {
      const notes: string[] = []
      if (wantPw) {
        const check = await db().auth.signInWithPassword({ email: curEmail, password: oldPw })
        if (check.error) throw new Error('Password lama salah.')
      }
      const patch: { data?: { name: string }; email?: string; password?: string } = {}
      if (name.trim() && name.trim() !== curName) patch.data = { name: name.trim() }
      if (email.trim() && email.trim() !== curEmail) {
        patch.email = email.trim()
        notes.push('cek email baru untuk konfirmasi')
      }
      if (wantPw) patch.password = pw
      if (!Object.keys(patch).length) {
        toast.show('Tidak ada perubahan')
        return
      }
      const { error: dbError } = await db().auth.updateUser(patch)
      if (dbError) throw new Error(dbError.message)
      setOldPw('')
      setPw('')
      setPw2('')
      toast.show(`Akun tersimpan${notes.length ? ` — ${notes.join(', ')}` : ''}`)
    } catch (e) {
      setError(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const card = cn(aCard, 'p-6')
  return (
    <div className="max-w-[610px]">
      <div className="flex flex-col gap-5">
        <section className={card}>
          <h2 className="mb-4 text-base font-bold text-text">Profil</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="label" htmlFor="nm">
                Nama
              </label>
              <input
                id="nm"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div>
              <label className="label" htmlFor="em">
                Email
              </label>
              <input
                id="em"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>
        </section>
        <section className={card}>
          <h2 className="mb-4 text-base font-bold text-text">Ganti password</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="label" htmlFor="op">
                Password lama
              </label>
              <input
                id="op"
                type="password"
                className="input"
                value={oldPw}
                onChange={(e) => setOldPw(e.target.value)}
                autoComplete="current-password"
                placeholder="Masukkan password lama"
              />
            </div>
            <div>
              <label className="label" htmlFor="np">
                Password baru
              </label>
              <input
                id="np"
                type="password"
                className="input"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
              />
            </div>
            <div>
              <label className="label" htmlFor="np2">
                Ulangi password
              </label>
              <input
                id="np2"
                type="password"
                className="input"
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                autoComplete="new-password"
                placeholder="Ketik ulang password baru"
              />
            </div>
          </div>
        </section>
        <div className="flex items-center justify-end gap-4">
          {error && <span className="mr-auto text-sm text-danger">{error}</span>}
          <button type="button" className="btn-primary px-6" disabled={busy} onClick={save}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </div>
      {toast.node}
    </div>
  )
}
