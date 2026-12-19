import React, { useState } from 'react'
import Icon from '../components/Icon'
import { supabase } from '../lib/supabase'
import SignaturePad from '../components/SignaturePad'
import AdminGate from '../components/AdminGate'
import { toLatinDigits } from '../lib/managerSignature'

/** تسجيل توقيع مدير المدرسة المعتمد مرة واحدة، ليُستدعى لاحقًا بالرقم السري في النماذج */
export default function ManagerSignatureSetup() {
  return <AdminGate>{portal => <SetupForm portal={portal} />}</AdminGate>
}

function SetupForm({ portal }) {
  const [form, setForm] = useState({ name: '', school: '', pin: '', pin2: '' })
  const [signature, setSignature] = useState('')
  const [padKey, setPadKey] = useState(0) // يُعاد إنشاء لوحة التوقيع فارغة بعد كل حفظ
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const save = async event => {
    event.preventDefault()
    if (!form.name.trim() || !signature) return setMessage({ ok: false, text: 'اسم المدير والتوقيع مطلوبان.' })
    const pin = toLatinDigits(form.pin.trim())
    if (!/^\d{6,}$/.test(pin)) return setMessage({ ok: false, text: 'الرقم السري 6 أرقام على الأقل.' })
    if (pin !== toLatinDigits(form.pin2.trim())) return setMessage({ ok: false, text: 'تأكيد الرقم السري غير مطابق.' })
    setBusy(true); setMessage(null)
    const { error } = await supabase.rpc('form_portal_set_signature', {
      p_token: portal.token, p_manager_name: form.name.trim(), p_school: form.school.trim(), p_pin: pin, p_signature: signature,
    })
    setBusy(false)
    if (error) {
      if (/انتهت الجلسة/.test(error.message || '')) return portal.onExpired()
      return setMessage({ ok: false, text: /[\u0600-\u06FF]/.test(error.message || '') ? error.message : 'تعذر حفظ التوقيع. حاول مرة أخرى.' })
    }
    setForm({ name: '', school: '', pin: '', pin2: '' })
    setSignature('')
    setPadKey(key => key + 1)
    setMessage({ ok: true, text: 'تم حفظ التوقيع المعتمد. يُستدعى الآن في النماذج بالرقم السري.' })
  }

  const field = (key, label, props = {}) => (
    <label className="block text-sm font-bold">{label}
      <input className="input mt-1" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <form onSubmit={save} className="max-w-2xl bg-white border border-line rounded-2xl p-5 space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-ink"><Icon name="pen" className="w-6 h-6 text-brand" />توقيع المدير المعتمد</h1>
        <p className="text-sm text-ink-soft mt-1">يُسجَّل مرة واحدة لكل مدير. عند اعتماد أي نموذج يُدخل المدير رقمه السري فيُستدعى توقيعه، ولا يرسمه من جديد.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {field('name', 'اسم مدير المدرسة', { autoComplete: 'name' })}
        {field('school', 'المدرسة')}
        {field('pin', 'الرقم السري', { type: 'password', inputMode: 'numeric', autoComplete: 'new-password', dir: 'ltr' })}
        {field('pin2', 'تأكيد الرقم السري', { type: 'password', inputMode: 'numeric', autoComplete: 'new-password', dir: 'ltr' })}
      </div>
      <div>
        <div className="text-sm font-bold mb-1">التوقيع</div>
        <SignaturePad key={padKey} onChange={setSignature} height={170} />
      </div>
      {message && <p role={message.ok ? 'status' : 'alert'} className={`text-sm ${message.ok ? 'text-brand font-bold' : 'text-red-700'}`}>{message.text}</p>}
      <button type="submit" className="btn-primary" disabled={busy}><Icon name="check" />{busy ? 'جارٍ الحفظ...' : 'حفظ التوقيع المعتمد'}</button>
    </form>
  )
}
