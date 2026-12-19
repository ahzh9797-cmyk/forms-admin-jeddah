import React, { useId, useState } from 'react'
import Icon from './Icon'
import SignaturePad from './SignaturePad'
import { recallManagerSignature } from '../lib/managerSignature'

// تاريخ اليوم الهجري (أم القرى) بصيغة 10/7/1448 دون لاحقة «هـ» (تُضاف عند العرض)
const hijriToday = () => {
  const parts = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date())
  const get = type => parts.find(part => part.type === type)?.value.replace(/\D/g, '') || ''
  return `${get('day')}/${get('month')}/${get('year')}`
}

/**
 * لوحة التوقيعات الإلكترونية (لا تُطبع):
 * - mode "live": يوقّع صاحب الدور حيًّا على الشاشة (الموظف، المشرف)
 * - mode "recall": يُستدعى التوقيع المعتمد بالرقم السري (مدير المدرسة)، ولا يُرسم
 * value: { [key]: { src, date, name? } }
 */
export default function ElectronicSignatures({ roles, value, onChange }) {
  const set = (key, entry) => onChange({ ...value, [key]: entry })
  return (
    <section className="no-print bg-white border border-line rounded-2xl p-4 sm:p-5 mb-6" aria-labelledby="esign-title">
      <h2 id="esign-title" className="flex items-center gap-2 text-base font-bold text-ink mb-1"><Icon name="signature" className="w-5 h-5 text-brand" />التوقيعات الإلكترونية</h2>
      <p className="text-sm text-ink-soft mb-4">تظهر التوقيعات في النموذج المطبوع مع تاريخ التوقيع. ما لا يُوقَّع هنا يبقى سطرًا للتوقيع الورقي.</p>
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {roles.map(role => (
          <div key={role.key} className="min-w-0">
            <div className="font-bold text-sm text-ink mb-2">{role.label}</div>
            {role.mode === 'recall'
              ? <RecallSignature entry={value[role.key]} onChange={entry => set(role.key, entry)} />
              : <LiveSignature entry={value[role.key]} onChange={entry => set(role.key, entry)} />}
          </div>
        ))}
      </div>
    </section>
  )
}

function LiveSignature({ entry, onChange }) {
  if (entry?.src) return <SignedPreview entry={entry} onReset={() => onChange(null)} resetLabel="إعادة التوقيع" />
  return <SignaturePad height={150} onChange={src => onChange(src ? { src, date: hijriToday() } : null)} />
}

function RecallSignature({ entry, onChange }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pinId = useId()

  if (entry?.src) return <SignedPreview entry={entry} onReset={() => { setPin(''); onChange(null) }} resetLabel="تغيير" />

  const recall = async event => {
    event.preventDefault()
    if (!pin.trim()) { setError('أدخل الرقم السري للتوقيع'); return }
    setBusy(true); setError('')
    try {
      const { src, managerName } = await recallManagerSignature(pin.trim())
      onChange({ src, name: managerName, date: hijriToday() })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false); setPin('')
    }
  }

  return (
    <form onSubmit={recall}>
      <label htmlFor={pinId} className="block text-sm font-bold mb-1">الرقم السري للتوقيع</label>
      <div className="flex gap-2">
        <input id={pinId} type="password" inputMode="numeric" autoComplete="off" className="input flex-1 min-w-0" dir="ltr"
          value={pin} onChange={e => setPin(e.target.value)} aria-invalid={error ? 'true' : undefined} />
        <button type="submit" className="btn-primary shrink-0" disabled={busy}><Icon name="key" />{busy ? 'جارٍ الاستدعاء...' : 'استدعاء التوقيع'}</button>
      </div>
      <p className="text-xs text-ink-soft mt-2">يُستدعى التوقيع المعتمد المحفوظ بالرقم السري، ولا يُرسم في هذه الشاشة.</p>
      {error && <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
    </form>
  )
}

function SignedPreview({ entry, onReset, resetLabel }) {
  return (
    <div>
      <div className="bg-surface border border-line rounded-lg p-2 flex items-center justify-center h-[110px]">
        <img src={entry.src} alt="التوقيع" className="max-h-full max-w-full object-contain" />
      </div>
      <div className="flex items-center justify-between gap-2 mt-1">
        <span className="text-xs text-brand font-bold">تم التوقيع {entry.name ? `(${entry.name}) ` : ''}بتاريخ {entry.date}هـ</span>
        <button type="button" onClick={onReset} className="btn-ghost -me-3">{resetLabel}</button>
      </div>
    </div>
  )
}

/** التوقيع داخل النموذج المطبوع: صورة إن وُجدت، وإلا سطر للتوقيع الورقي */
export function SignatureMark({ entry, label = 'التوقيع', height = 44 }) {
  if (!entry?.src) return null
  return <img src={entry.src} alt={label} style={{ height, maxWidth: '100%', objectFit: 'contain', margin: '0 auto', display: 'block' }} />
}
