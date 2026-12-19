import React, { useEffect, useId, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * يحجب الصفحة حتى يدخل مدير من قائمة مدراء نظام النماذج (form_admins).
 * قاعدة البيانات مشتركة مع منصة الدليل، فلا يكفي مجرد امتلاك حساب.
 */
export default function AdminGate({ children }) {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setIsAdmin(undefined); return }
    let active = true
    setIsAdmin(undefined)
    supabase.rpc('is_form_admin').then(({ data, error }) => { if (active) setIsAdmin(!error && data === true) })
    return () => { active = false }
  }, [session])

  if (session === undefined || (session && isAdmin === undefined)) {
    return <p role="status" className="py-16 text-center text-ink-soft">جارٍ التحقق من الدخول...</p>
  }
  if (!session) return <LoginForm />
  if (!isAdmin) {
    return (
      <div role="alert" className="max-w-sm mx-auto mt-10 bg-white border border-line rounded-2xl p-6 shadow-sm space-y-3 text-center">
        <h1 className="text-lg font-bold text-ink">الحساب غير مخوّل</h1>
        <p className="text-sm text-ink-soft">هذه الصفحة لمدراء نظام النماذج فقط. الحساب {session.user.email} غير مضاف إلى قائمة المدراء.</p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="btn-secondary">تسجيل الخروج</button>
      </div>
    )
  }
  return (
    <>
      <div className="no-print mb-3 flex items-center justify-end gap-2 text-xs text-ink-soft">
        <span>{session.user.email}</span>
        <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost text-xs">تسجيل الخروج</button>
      </div>
      {children}
    </>
  )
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
        <p className="text-sm text-ink-soft mt-1">تسجيل توقيعات المدراء متاح لمدراء نظام النماذج فقط.</p>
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
