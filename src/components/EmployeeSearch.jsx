import React, { useId, useState } from 'react'
import Icon from './Icon'
import { fetchEmployeeByIdNumber } from '../lib/supabase'

export default function EmployeeSearch({ onEmployeeFound, label = 'هوية الموظف' }) {
  const [idNumber, setIdNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manual, setManual] = useState({ full_name: '', job_title: '', mobile: '' })
  const [manualError, setManualError] = useState('')
  const inputId = useId()
  const errorId = `${inputId}-error`

  const handleSearch = async () => {
    if (!idNumber.trim()) {
      setError('يرجى إدخال رقم الهوية الوطنية')
      return
    }
    setLoading(true)
    setError('')
    setNotFound(false)
    setManualOpen(false)
    try {
      const employee = await fetchEmployeeByIdNumber(idNumber.trim())
      if (employee) {
        onEmployeeFound(employee)
        setError('')
      } else {
        setError('لم يُعثر على موظف بهذا الرقم. تأكد من الرقم أو أدخل بياناته يدويًا.')
        setNotFound(true)
        onEmployeeFound(null)
      }
    } catch (err) {
      setError('حدث خطأ أثناء البحث. تحقق من الاتصال.')
    } finally {
      setLoading(false)
    }
  }

  // بيانات يدوية بنفس أسماء الحقول التي تقرؤها النماذج
  const applyManual = () => {
    const id = idNumber.trim()
    if (!manual.full_name.trim() || !manual.job_title.trim()) {
      setManualError('الاسم والوظيفة مطلوبان')
      return
    }
    if (!/^\d{10}$/.test(id)) {
      setManualError('رقم الهوية يجب أن يكون 10 أرقام')
      return
    }
    setManualError('')
    const name = manual.full_name.trim()
    const job = manual.job_title.trim()
    onEmployeeFound({
      full_name: name, name, id_number: id, job_title: job, position: job,
      mobile: manual.mobile.trim(), phone: manual.mobile.trim(), manual_entry: true,
    })
    setError('')
    setNotFound(false)
    setManualOpen(false)
  }

  return (
    <div className="no-print bg-brand-soft border border-line rounded-xl p-4 mb-6">
      <label htmlFor={inputId} className="block text-sm font-bold text-brand mb-2">
        {label}
      </label>
      <div className="flex gap-3 items-center">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          value={idNumber}
          onChange={(e) => setIdNumber(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="أدخل رقم الهوية الوطنية..."
          className="flex-1 min-w-0 min-h-11 border border-line rounded-lg px-4 py-2 text-right focus:outline-none focus:ring-2 focus:ring-brand text-sm"
          maxLength={10}
          dir="ltr"
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={loading}
          className="btn-primary shrink-0 px-6"
        >
          <Icon name="search" />{loading ? 'جاري البحث...' : 'بحث'}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-red-700 text-sm">{error}</p>
      )}
      {notFound && !manualOpen && (
        <button type="button" onClick={() => setManualOpen(true)} className="btn-ghost mt-1 -ms-3"><Icon name="userPlus" />إدخال بيانات الموظف يدويًا</button>
      )}
      {manualOpen && (
        <fieldset className="mt-3 border-t border-line pt-3">
          <legend className="text-sm font-bold text-ink mb-2">إدخال يدوي (لا يُحفظ في قاعدة الموظفين)</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm"><span className="block font-bold mb-1">الاسم الكامل</span>
              <input className="input" value={manual.full_name} onChange={e => setManual({ ...manual, full_name: e.target.value })} autoComplete="name" /></label>
            <label className="block text-sm"><span className="block font-bold mb-1">الوظيفة</span>
              <input className="input" value={manual.job_title} onChange={e => setManual({ ...manual, job_title: e.target.value })} /></label>
            <label className="block text-sm"><span className="block font-bold mb-1">الجوال (اختياري)</span>
              <input className="input" value={manual.mobile} onChange={e => setManual({ ...manual, mobile: e.target.value })} inputMode="tel" dir="ltr" /></label>
          </div>
          {manualError && <p role="alert" className="mt-2 text-red-700 text-sm">{manualError}</p>}
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={applyManual} className="btn-primary"><Icon name="check" />اعتماد البيانات</button>
            <button type="button" onClick={() => setManualOpen(false)} className="btn-neutral">إلغاء</button>
          </div>
        </fieldset>
      )}
    </div>
  )
}
