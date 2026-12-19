import React, { useEffect, useId, useState } from 'react'
import { supabase } from '../lib/supabase'
import { LOGIN_REQUIRED } from '../lib/auth'

/** يحجب صفحات الإدارة حتى تسجيل الدخول (عند تفعيل VITE_REQUIRE_LOGIN) */
export default function AdminGate({ children }) {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!LOGIN_REQUIRED) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!LOGIN_REQUIRED) return children(null)
  if (session === undefined) return <p role="status" className="py-16 text-center text-ink-soft">جارٍ التحقق من الدخول...</p>
  if (!session) return <LoginForm />
  return children(session)
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const emailId = useId()
  const passId = useId()

  const submit = async event => {
    event.preventDefault()
    setBusy(true); setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (authError) setError('البريد أو كلمة المرور غير صحيحة.')
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-10 bg-white border border-line rounded-2xl p-6 shadow-sm space-y-4">
      <div>
        <h1 className="text-xl font-bold text-ink">دخول الإدارة</h1>
        <p className="text-sm text-ink-soft mt-1">لوحة النماذج متاحة للمستخدمين المخوّلين فقط.</p>
      </div>
      <label htmlFor={emailId} className="block text-sm font-bold">البريد الإلكتروني
        <input id={emailId} type="email" required autoComplete="username" dir="ltr" className="input mt-1" value={email} onChange={e => setEmail(e.target.value)} />
      </label>
      <label htmlFor={passId} className="block text-sm font-bold">كلمة المرور
        <input id={passId} type="password" required autoComplete="current-password" dir="ltr" className="input mt-1" value={password} onChange={e => setPassword(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn-primary btn-block" disabled={busy}>{busy ? 'جارٍ الدخول...' : 'دخول'}</button>
    </form>
  )
}
