import Icon from '../components/Icon'
import React, { useState } from 'react'
import FormHeader from '../components/FormHeader'
import EmployeeSearch from '../components/EmployeeSearch'
import ElectronicSignatures, { SignatureMark } from '../components/ElectronicSignatures'
import { currentAcademicYear } from '../lib/hijri'

const LEAVE_TYPES = [
  { id: 'annual', label: 'إجازة سنوية', entitlement: 30 },
  { id: 'sick', label: 'إجازة مرضية', entitlement: 60 },
  { id: 'emergency', label: 'إجازة اضطرارية', entitlement: 5 },
  { id: 'hajj', label: 'إجازة الحج', entitlement: 14 },
  { id: 'maternity', label: 'إجازة أمومة', entitlement: 60 },
  { id: 'accompanying', label: 'إجازة مرافقة', entitlement: 30 },
]

const SIGNATURE_ROLES = [{ key: 'employee', label: 'الموظف', mode: 'live' }, { key: 'manager', label: 'مدير المدرسة', mode: 'recall' }]

export default function FormLeaveBalance() {
  const [employee, setEmployee] = useState(null)
  const [sigs, setSigs] = useState({})
  const [year, setYear] = useState(currentAcademicYear)
  const [school, setSchool] = useState('')
  const [leaveData, setLeaveData] = useState(
    LEAVE_TYPES.reduce((acc, t) => ({ ...acc, [t.id]: { used: '', remaining: '', notes: '' } }), {})
  )

  const updateLeave = (id, field, value, entitlement) => {
    setLeaveData(prev => {
      const updated = { ...prev[id], [field]: value }
      if (field === 'used' && value !== '') {
        const used = parseInt(value) || 0
        updated.remaining = Math.max(0, entitlement - used)
      }
      return { ...prev, [id]: updated }
    })
  }

  return (
    <div>
      <EmployeeSearch onEmployeeFound={setEmployee} label="ابحث عن الموظف برقم الهوية الوطنية" />

      <div className="no-print panel mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm font-bold text-gray-700 mb-1">العام الدراسي</span>
          <input className="input text-sm" value={year} onChange={e => setYear(e.target.value)} placeholder={`${currentAcademicYear()}هـ`} />
        </label>
        <label className="block">
          <span className="block text-sm font-bold text-gray-700 mb-1">اسم المدرسة</span>
          <input className="input text-sm" value={school} onChange={e => setSchool(e.target.value)} placeholder="اسم المدرسة..." />
        </label>
      </div>

      <div className="no-print mb-4 flex justify-end">
        <button type="button" onClick={() => window.print()} className="btn-primary px-8"><Icon name="print" />طباعة النموذج</button>
      </div>

      {/* PRINTABLE FORM */}
      <ElectronicSignatures roles={SIGNATURE_ROLES} value={sigs} onChange={setSigs} />

      <p className="no-print sm:hidden flex items-center gap-1.5 text-xs text-ink-soft mb-2"><Icon name="swipe" className="w-4 h-4" />معاينة النموذج الرسمي: اسحب أفقيًا لعرضه كاملًا.</p>
      <div className="form-scroll">
      <div className="form-page official-form bg-white shadow-lg rounded-lg p-8 max-w-4xl mx-auto text-sm" style={{ direction: 'rtl' }}>
        <FormHeader formTitle="نموذج ترصيد الإجازات" year={year} />

        <div className="flex justify-between text-xs mb-4">
          <div>المدرسة: <span className="font-bold">{school || '___________________________'}</span></div>
          <div>العام الدراسي: <span className="font-bold">{year}هـ</span></div>
        </div>

        {/* Employee Data */}
        <div className="border-2 border-gray-700 rounded mb-4">
          <div className="bg-brand text-white text-center py-1 font-bold text-xs">بيانات الموظف</div>
          <table className="form-table text-xs">
            <tbody>
              <tr>
                <td className="font-bold bg-gray-50 w-1/4">الاسم الكامل</td>
                <td>{employee?.full_name || employee?.name || '___________________________'}</td>
                <td className="font-bold bg-gray-50 w-1/4">رقم الهوية</td>
                <td>{employee?.id_number || '_______________'}</td>
              </tr>
              <tr>
                <td className="font-bold bg-gray-50">الوظيفة</td>
                <td>{employee?.job_title || employee?.position || '___________________________'}</td>
                <td className="font-bold bg-gray-50">رقم الملف</td>
                <td>{employee?.file_number || '_______________'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Leave Balance Table */}
        <table className="form-table text-xs mb-6">
          <thead>
            <tr className="bg-brand text-white">
              <th scope="col" className="text-center">م</th>
              <th scope="col">نوع الإجازة</th>
              <th scope="col" className="text-center">الاستحقاق السنوي (يوم)</th>
              <th scope="col" className="text-center">المستخدم (يوم)</th>
              <th scope="col" className="text-center">الرصيد المتبقي (يوم)</th>
              <th scope="col">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {LEAVE_TYPES.map((type, idx) => (
              <tr key={type.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="text-center">{idx + 1}</td>
                <td className="font-bold">{type.label}</td>
                <td className="text-center">{type.entitlement}</td>
                <td className="text-center">
                  <input
                    className="no-print w-16 border border-gray-300 rounded text-center text-xs px-1 py-0.5"
                    type="number"
                    min="0"
                    max={type.entitlement}
                    value={leaveData[type.id].used}
                    onChange={e => updateLeave(type.id, 'used', e.target.value, type.entitlement)}
                    aria-label={`المستخدم بالأيام - ${type.label}`}
                    inputMode="numeric"
                    placeholder="0"
                  />
                  <span className="print-only">{leaveData[type.id].used || '---'}</span>
                </td>
                <td className="text-center font-bold text-brand">
                  {leaveData[type.id].remaining !== '' ? leaveData[type.id].remaining : '---'}
                </td>
                <td>
                  <input
                    className="no-print w-full border border-gray-300 rounded text-xs px-1 py-0.5"
                    value={leaveData[type.id].notes}
                    onChange={e => updateLeave(type.id, 'notes', e.target.value, type.entitlement)}
                    aria-label={`ملاحظات - ${type.label}`}
                  />
                  <span className="print-only">{leaveData[type.id].notes}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Note */}
        <div className="border border-gray-300 rounded p-3 mb-6 bg-yellow-50 text-xs">
          <div className="font-bold text-yellow-800 mb-1">تنبيه:</div>
          <div className="text-yellow-900">يتم احتساب الرصيد المتبقي بناءً على الاستحقاق السنوي مطروحاً منه الإجازات المستخدمة. لا تُنقل الأيام الزائدة عن الاستحقاق.</div>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-3 gap-6 text-center text-xs border-t border-gray-300 pt-4">
          <div>
            <div className="font-bold mb-8">توقيع الموظف</div>
            {sigs.employee ? <SignatureMark entry={sigs.employee} label="توقيع الموظف" /> : <div className="border-b border-gray-500 mb-1">___________________</div>}
            <div>التاريخ: {sigs.employee ? `${sigs.employee.date}هـ` : '___________'}</div>
          </div>
          <div>
            <div className="font-bold mb-8">وكيل المدرسة</div>
            <div className="border-b border-gray-500 mb-1">___________________</div>
            <div>التاريخ: ___________</div>
          </div>
          <div>
            <div className="font-bold mb-4">مدير المدرسة</div>
            <div className="stamp-box mx-auto mb-1" style={{ width: 90, height: 70 }}>
              <span className="text-gray-500 text-xs">الختم الرسمي</span>
            </div>
            {sigs.manager ? <SignatureMark entry={sigs.manager} label="توقيع مدير المدرسة" /> : <div className="border-b border-gray-500">___________________</div>}
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
