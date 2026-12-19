import React, { useEffect, useId, useState } from 'react'
import Icon from './Icon'
import { supabase } from '../lib/supabase'

// بوابة مدير نظام النماذج: دخول بالرقم السري فقط (مثل بوابة المدير في منظومة المساءلات).
// قفل 5 دقائق بعد 5 محاولات خاطئة، والجلسة ساعتان، وتُحفظ في الجلسة الحالية للمتصفح فقط.
const STORAGE_KEY = 'forms-portal-session'

const toLatinDigits = value => value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
const arabicOnly = (error, fallback) => (/[\u0600-\u06FF]/.test(error?.message || '') ? error.message : fallback)

export default function AdminGate({ children }) {
  const [portal, setPortal] = useState(undefined) // undefined: جارٍ التحقق، null: غير مسجّل

  useEffect(() => {
    const token = sessionStorage.getItem(STORAGE_KEY)
    if (!token) { setPortal(null); return }
    supabase.rpc('form_portal_check', { p_token: token }).then(({ data, error }) => {
      if (error || !data) { sessionStorage.removeItem(STORAGE_KEY); setPortal(null) } else setPortal({ token, name: data.name })
    })
  }, [])

  const logout = async () => {
    if (portal?.token) await supabase.rpc('form_portal_logout', { p_token: portal.token })
    sessionStorage.removeItem(STORAGE_KEY)
    setPortal(null)
  }

  const expired = () => { sessionStorage.removeItem(STORAGE_KEY); setPortal(null) }

  if (portal === undefined) return <p role="status" className="py-16 text-center text-ink-soft">جارٍ التحقق من الدخول...</p>
  if (!portal) return <PinLogin onLogin={next => { sessionStorage.setItem(STORAGE_KEY, next.token); setPortal(next) }} />

  return (
    <>
      <div className="no-print mb-3 flex flex-wrap items-center justify-end gap-x-2 text-sm text-ink-soft">
        <span className="me-auto inline-flex items-center gap-2 bg-brand-soft text-brand rounded-lg px-3 py-1.5"><Icon name="shield" className="w-4 h-4" />بوابة المدير: <b className="text-ink">{portal.name}</b></span>
        <ChangePin token={portal.token} onExpired={expired} />
        <button type="button" onClick={logout} className="btn-ghost"><Icon name="logout" className="w-4 h-4" />تسجيل الخروج</button>
      </div>
      {children({ token: portal.token, onExpired: expired })}
    </>
  )
}

function PinLogin({ onLogin }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pinId = useId()

  const submit = async event => {
    event.preventDefault()
    const clean = toLatinDigits(pin.trim())
    if (!clean) return setError('أدخل الرقم السري')
    setBusy(true); setError('')
    const { data, error: rpcError } = await supabase.rpc('form_portal_login', { p_pin: clean })
    setBusy(false); setPin('')
    if (rpcError) return setError(arabicOnly(rpcError, 'تعذر الاتصال بالخادم. حاول مرة أخرى.'))
    if (!data?.token) return setError('الرقم السري غير صحيح.')
    onLogin({ token: data.token, name: data.name })
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-10 bg-white border border-line rounded-2xl p-6 shadow-sm space-y-4">
      <div>
        <div className="mb-3 inline-flex bg-brand-soft text-brand rounded-xl p-2.5"><Icon name="lock" className="w-6 h-6" /></div>
        <h1 className="text-xl font-bold text-ink">بوابة المدير</h1>
        <p className="text-sm text-ink-soft mt-1">تسجيل توقيعات مدراء المدارس متاح لمدير النظام فقط. ادخل بالرقم السري.</p>
      </div>
      <label htmlFor={pinId} className="block text-sm font-bold">الرقم السري
        <input id={pinId} type="password" inputMode="numeric" autoComplete="current-password" dir="ltr" className="input mt-1 text-center tracking-widest"
          value={pin} onChange={e => setPin(e.target.value)} aria-invalid={error ? 'true' : undefined} />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn-primary btn-block" disabled={busy}><Icon name="lock" />{busy ? 'جارٍ الدخول...' : 'دخول'}</button>
      <p className="text-xs text-ink-soft">بعد 5 محاولات خاطئة يُقفل الدخول 5 دقائق.</p>
    </form>
  )
}

function ChangePin({ token, onExpired }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ old: '', next: '', confirm: '' })
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async event => {
    event.preventDefault()
    const next = toLatinDigits(form.next.trim())
    if (!/^\d{6,}$/.test(next)) return setMessage({ ok: false, text: 'الرقم السري الجديد 6 أرقام على الأقل.' })
    if (next !== toLatinDigits(form.confirm.trim())) return setMessage({ ok: false, text: 'تأكيد الرقم السري غير مطابق.' })
    setBusy(true)
    const { error } = await supabase.rpc('form_portal_change_pin', { p_token: token, p_old_pin: toLatinDigits(form.old.trim()), p_new_pin: next })
    setBusy(false)
    if (error) {
      if (/انتهت الجلسة/.test(error.message || '')) return onExpired()
      return setMessage({ ok: false, text: arabicOnly(error, 'تعذر تغيير الرقم السري.') })
    }
    setForm({ old: '', next: '', confirm: '' })
    setMessage({ ok: true, text: 'تم تغيير الرقم السري.' })
  }

  if (!open) return <button type="button" onClick={() => { setOpen(true); setMessage(null) }} className="btn-ghost"><Icon name="key" className="w-4 h-4" />تغيير الرقم السري</button>

  const input = (key, label, autoComplete) => (
    <label className="block text-sm font-bold">{label}
      <input type="password" inputMode="numeric" dir="ltr" autoComplete={autoComplete} className="input mt-1" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>
  )

  return (
    <form onSubmit={submit} className="basis-full bg-white border border-line rounded-2xl p-4 my-2 space-y-3 text-ink">
      <div className="grid gap-3 sm:grid-cols-3">
        {input('old', 'الرقم السري الحالي', 'current-password')}
        {input('next', 'الرقم السري الجديد', 'new-password')}
        {input('confirm', 'تأكيد الرقم الجديد', 'new-password')}
      </div>
      {message && <p role={message.ok ? 'status' : 'alert'} className={`text-sm ${message.ok ? 'text-brand font-bold' : 'text-red-700'}`}>{message.text}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>حفظ</button>
        <button type="button" onClick={() => setOpen(false)} className="btn-neutral">إغلاق</button>
      </div>
    </form>
  )
}
