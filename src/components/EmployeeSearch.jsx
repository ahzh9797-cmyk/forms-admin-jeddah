import React, { useId, useState } from 'react'
import { fetchEmployeeByIdNumber } from '../lib/supabase'

export default function EmployeeSearch({ onEmployeeFound, label = 'هوية الموظف' }) {
  const [idNumber, setIdNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputId = useId()
  const errorId = `${inputId}-error`

  const handleSearch = async () => {
    if (!idNumber.trim()) {
      setError('يرجى إدخال رقم الهوية الوطنية')
      return
    }
    setLoading(true)
    setError('')
    try {
      const employee = await fetchEmployeeByIdNumber(idNumber.trim())
      if (employee) {
        onEmployeeFound(employee)
        setError('')
      } else {
        setError('لم يتم العثور على موظف بهذا الرقم')
        onEmployeeFound(null)
      }
    } catch (err) {
      setError('حدث خطأ أثناء البحث. تحقق من الاتصال.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="no-print bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
      <label htmlFor={inputId} className="block text-sm font-bold text-green-800 mb-2">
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
          className="flex-1 min-w-0 min-h-11 border border-green-300 rounded-lg px-4 py-2 text-right focus:outline-none focus:ring-2 focus:ring-green-600 text-sm"
          maxLength={10}
          dir="ltr"
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={loading}
          className="shrink-0 min-h-11 bg-green-700 hover:bg-green-800 text-white px-6 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-60 disabled:cursor-wait"
        >
          {loading ? 'جاري البحث...' : 'بحث'}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-red-700 text-sm">{error}</p>
      )}
    </div>
  )
}
