import React from 'react'
import { currentAcademicYear } from '../lib/hijri'

export default function FormHeader({ formNumber, formTitle, year = currentAcademicYear() }) {
  return (
    <div className="text-center mb-4 border-b-2 border-gray-800 pb-3">
      {/* Kingdom Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-right text-xs leading-5">
          <div className="font-bold">المملكة العربية السعودية</div>
          <div>وزارة التعليم</div>
          <div>إدارة التعليم بمحافظة جدة</div>
        </div>

        {/* الشعار الرسمي لوزارة التعليم */}
        <img src="/ministry-logo.png" alt="شعار وزارة التعليم" width="64" height="64" className="w-16 h-16 object-contain" />

        <div className="text-left text-xs leading-5">
          {formNumber && (
            <>
              <div>رقم النموذج: <span className="font-bold">{formNumber}</span></div>
              <div>العام الدراسي: {year}هـ</div>
            </>
          )}
        </div>
      </div>

      {/* Form Title */}
      <div className="bg-brand text-white py-2 px-4 rounded mt-2">
        <h1 className="text-base font-bold tracking-wide">{formTitle}</h1>
      </div>
    </div>
  )
}
