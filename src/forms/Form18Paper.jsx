import Icon from '../components/Icon'
import React, { useState } from 'react'
import EmployeeSearch from '../components/EmployeeSearch'
import ElectronicSignatures, { SignatureMark } from '../components/ElectronicSignatures'
import { hijriYearOf } from '../lib/hijri'

// نموذج 18 الورقي (مطابق للنموذج الرسمي) — يُعبّأ ويُوقَّع إلكترونيًا ويُطبع، ولا يحتاج جداول في قاعدة البيانات.
// النسخة الموحّدة (Form18Unified) تبقى في الكود حتى تُجهَّز جداولها وتسجيل الدخول.

const SIGNATURE_ROLES = [
  { key: 'director', label: 'مدير الإدارة', mode: 'recall' },
  { key: 'employee', label: 'الموظف (رد الموظف)', mode: 'live' },
]

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس']

const hijriDate = iso =>
  iso ? new Date(iso).toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }) : ''

export default function Form18Paper() {
  const [sigs, setSigs] = useState({})
  const [formData, setFormData] = useState({
    form_number: '',
    form_date: '',
    emp_name: '',
    emp_specialty: '',
    emp_level: '',
    emp_job_number: '',
    emp_work: '',
    violation_day: '',
    violation_date_day: '',
    violation_date_month: '',
    violation_date_year: hijriYearOf(new Date()),
    chk_late: false,
    chk_absent: false,
    chk_early: false,
    chk_location: false,
    late_time: '',
    absent_from: '',
    absent_to: '',
    early_time: '',
    director_name: '',
    emp_response: '',
  })

  const set = (field, value) => setFormData(prev => ({ ...prev, [field]: value }))

  const handleEmployeeFound = emp => {
    if (!emp) return
    setFormData(prev => ({
      ...prev,
      emp_name: emp.full_name || emp.name || '',
      emp_specialty: emp.specialty || emp.specialization || '',
      emp_level: emp.grade || emp.level || '',
      emp_job_number: emp.job_number || emp.id_number || '',
      emp_work: emp.school || emp.work_place || emp.job_title || '',
    }))
  }

  const field = (key, label, props = {}) => (
    <label className="block text-sm">
      <span className="block font-bold text-ink mb-1">{label}</span>
      <input className="input" value={formData[key]} onChange={e => set(key, e.target.value)} {...props} />
    </label>
  )

  const timeInput = (key, label) => (
    <input type="time" aria-label={label} className="input !w-auto !min-h-11 inline-block" value={formData[key]} onChange={e => set(key, e.target.value)} />
  )

  const directorName = formData.director_name || sigs.director?.name

  return (
    <div dir="rtl">
      {/* لوحة التعبئة (لا تُطبع) */}
      <div className="no-print bg-white border border-line rounded-2xl p-4 sm:p-5 mb-6 space-y-5">
        <EmployeeSearch onEmployeeFound={handleEmployeeFound} label="ابحث عن الموظف برقم الهوية الوطنية (يملأ البيانات تلقائيًا)" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {field('form_number', 'رقم النموذج', { placeholder: 'مثال: 1025', inputMode: 'numeric' })}
          {field('form_date', 'تاريخ النموذج', { type: 'date' })}
          <label className="block text-sm">
            <span className="block font-bold text-ink mb-1">يوم المخالفة</span>
            <select className="input" value={formData.violation_day} onChange={e => set('violation_day', e.target.value)}>
              <option value="">اختر اليوم</option>
              {DAYS.map(day => <option key={day}>{day}</option>)}
            </select>
          </label>
          <fieldset className="text-sm">
            <legend className="font-bold text-ink mb-1">تاريخ المخالفة (هجري)</legend>
            <div className="flex gap-2" dir="ltr">
              <input className="input text-center" aria-label="السنة" value={formData.violation_date_year} onChange={e => set('violation_date_year', e.target.value)} maxLength={4} inputMode="numeric" />
              <input className="input text-center" aria-label="الشهر" value={formData.violation_date_month} onChange={e => set('violation_date_month', e.target.value)} placeholder="شهر" maxLength={2} inputMode="numeric" />
              <input className="input text-center" aria-label="اليوم" value={formData.violation_date_day} onChange={e => set('violation_date_day', e.target.value)} placeholder="يوم" maxLength={2} inputMode="numeric" />
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {field('emp_name', 'الاسم')}
          {field('emp_specialty', 'التخصص')}
          {field('emp_level', 'المستوى / المرتبة')}
          {field('emp_job_number', 'رقم الوظيفة')}
          {field('emp_work', 'العمل الحالي')}
        </div>

        <fieldset className="border border-line rounded-xl p-3 sm:p-4">
          <legend className="text-sm font-bold text-ink px-1">نوع المخالفة (واحدة أو أكثر)</legend>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <label className="inline-flex items-center gap-2 min-h-11 cursor-pointer text-sm">
                <input type="checkbox" className="w-5 h-5 accent-brand" checked={formData.chk_late} onChange={e => set('chk_late', e.target.checked)} />
                تأخر من بداية الدوام — وقت الحضور:
              </label>
              {timeInput('late_time', 'وقت الحضور')}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <label className="inline-flex items-center gap-2 min-h-11 cursor-pointer text-sm">
                <input type="checkbox" className="w-5 h-5 accent-brand" checked={formData.chk_absent} onChange={e => set('chk_absent', e.target.checked)} />
                عدم تواجد أثناء الدوام — من:
              </label>
              {timeInput('absent_from', 'من الساعة')}
              <span className="text-sm">إلى:</span>
              {timeInput('absent_to', 'إلى الساعة')}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <label className="inline-flex items-center gap-2 min-h-11 cursor-pointer text-sm">
                <input type="checkbox" className="w-5 h-5 accent-brand" checked={formData.chk_early} onChange={e => set('chk_early', e.target.checked)} />
                انصراف مبكر — وقت الانصراف:
              </label>
              {timeInput('early_time', 'وقت الانصراف')}
            </div>
            <label className="inline-flex items-center gap-2 min-h-11 cursor-pointer text-sm">
              <input type="checkbox" className="w-5 h-5 accent-brand" checked={formData.chk_location} onChange={e => set('chk_location', e.target.checked)} />
              الحضور أو الانصراف من موقع آخر
            </label>
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {field('director_name', 'اسم مدير الإدارة', { placeholder: 'يُملأ تلقائيًا عند استدعاء التوقيع' })}
        </div>

        <label className="block text-sm">
          <span className="block font-bold text-ink mb-1">رد الموظف (أسباب ذلك)</span>
          <textarea rows={4} className="input leading-7" value={formData.emp_response} onChange={e => set('emp_response', e.target.value)} placeholder="يكتب الموظف رده هنا، أو يُترك فارغًا للكتابة بخط اليد بعد الطباعة" />
        </label>

      </div>

      <ElectronicSignatures roles={SIGNATURE_ROLES} value={sigs} onChange={setSigs} />

      <div className="no-print flex justify-end mb-6">
        <button type="button" onClick={() => window.print()} className="btn-primary px-8"><Icon name="print" />طباعة النموذج</button>
      </div>

      <p className="no-print sm:hidden flex items-center gap-1.5 text-xs text-ink-soft mb-2"><Icon name="swipe" className="w-4 h-4" />معاينة النموذج الرسمي: اسحب أفقيًا لعرضه كاملًا.</p>

      {/* النموذج المطبوع — مطابق للنموذج الورقي الرسمي */}
      <div className="form-scroll">
        <div className="form-page bg-white mx-auto text-black" style={styles.container}>
          <div style={styles.header}>
            <p style={{ margin: '2px 0', fontWeight: 700, fontSize: 14 }}>المملكة العربية السعودية</p>
            <p style={{ margin: '2px 0', fontWeight: 700, fontSize: 12 }}>وزارة التعليم - الإدارة العامة للتعليم بمنطقة جدة</p>
            <p style={{ margin: '2px 0', fontWeight: 700, fontSize: 11 }}>إدارة الموارد البشرية - وحدة متابعة دوام الموظفين</p>
            <p style={{ margin: '6px 0 2px', fontSize: 11 }}><strong>نموذج رقم (18) | رمز النموذج: (و.م.ع.ن - 02-02)</strong></p>
          </div>

          <table style={styles.table}>
            <tbody>
              <tr>
                <th style={styles.th}>الرقم:</th>
                <td style={styles.td}>{formData.form_number}</td>
                <th style={styles.th}>التاريخ:</th>
                <td style={styles.td}>{hijriDate(formData.form_date)}</td>
              </tr>
            </tbody>
          </table>

          <div style={styles.section}>
            <p style={{ margin: '0 0 4px', fontWeight: 700 }}>بيانات الموظف:</p>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>العمل الحالي</th>
                  <th style={styles.th}>رقم الوظيفة</th>
                  <th style={styles.th}>المستوى / المرتبة</th>
                  <th style={styles.th}>التخصص</th>
                  <th style={styles.th}>الاسم</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={styles.td}>{formData.emp_work}</td>
                  <td style={styles.td}>{formData.emp_job_number}</td>
                  <td style={styles.td}>{formData.emp_level}</td>
                  <td style={styles.td}>{formData.emp_specialty}</td>
                  <td style={{ ...styles.td, fontWeight: 700 }}>{formData.emp_name}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={styles.section}>
            <p style={{ margin: '0 0 6px' }}>
              المكرم الموظف / <span style={styles.dotted}>{formData.emp_name || '.'.repeat(24)}</span> وفقه الله، السلام عليكم ورحمة الله وبركاته، وبعد:
            </p>
            <p style={{ margin: '0 0 10px' }}>
              إنه في يوم <span style={styles.dotted}>{formData.violation_day || '.'.repeat(10)}</span> الموافق{' '}
              <span style={styles.dotted}>{formData.violation_date_day || '..'}</span> / <span style={styles.dotted}>{formData.violation_date_month || '..'}</span> / {formData.violation_date_year}هـ اتضح ما يلي:
            </p>
            <div style={styles.checkRow}><Box checked={formData.chk_late} /><span>تأخركم من بداية الدوام وحضوركم الساعة <span style={styles.timeBox}>{formData.chk_late ? (formData.late_time || ':') : ':'}</span></span></div>
            <div style={styles.checkRow}><Box checked={formData.chk_absent} /><span>عدم تواجدكم أثناء الدوام من الساعة <span style={styles.timeBox}>{formData.chk_absent ? (formData.absent_from || ':') : ':'}</span> الى الساعة <span style={styles.timeBox}>{formData.chk_absent ? (formData.absent_to || ':') : ':'}</span></span></div>
            <div style={styles.checkRow}><Box checked={formData.chk_early} /><span>انصرافكم مبكراً قبل نهاية الدوام من الساعة <span style={styles.timeBox}>{formData.chk_early ? (formData.early_time || ':') : ':'}</span></span></div>
            <div style={styles.checkRow}><Box checked={formData.chk_location} /><span>الحضور أو الانصراف من موقع آخر.</span></div>
          </div>

          <div style={styles.signRow}>
            <span>مدير الإدارة: <span style={styles.dotted}>{directorName || '.'.repeat(14)}</span></span>
            <span style={styles.signSlot}>التوقيع: {sigs.director ? <SignatureMark entry={sigs.director} label="توقيع مدير الإدارة" height={38} /> : <span style={styles.dotted}>{'.'.repeat(14)}</span>}</span>
            <span>التاريخ: <span style={styles.dotted}>{sigs.director ? `${sigs.director.date}هـ` : '.'.repeat(12)}</span></span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '18px 0 12px' }} />

          <div style={styles.section}>
            <p style={{ margin: '0 0 8px', fontWeight: 700 }}>رد الموظف:</p>
            {formData.emp_response.trim() ? (
              <p style={{ margin: '0 0 14px', lineHeight: 2, whiteSpace: 'pre-wrap' }}>أفيدكم أن أسباب ذلك ما يلي: {formData.emp_response}</p>
            ) : (
              <>
                <p style={{ margin: '0 0 14px', lineHeight: 2.2 }}>أفيدكم أن أسباب ذلك ما يلي: <span style={{ borderBottom: '1px solid #555', paddingLeft: 280, display: 'inline-block', verticalAlign: 'bottom' }} /></p>
                <div style={{ borderBottom: '1px solid #aaa', marginBottom: 14, height: 28 }} />
                <div style={{ borderBottom: '1px solid #aaa', marginBottom: 14, height: 28 }} />
              </>
            )}
            <div style={{ ...styles.signRow, marginTop: 10, fontSize: 11 }}>
              <span>الاسم: <span style={styles.dotted}>{formData.emp_name || '.'.repeat(16)}</span></span>
              <span style={styles.signSlot}>التوقيع: {sigs.employee ? <SignatureMark entry={sigs.employee} label="توقيع الموظف" height={38} /> : <span style={styles.dotted}>{'.'.repeat(14)}</span>}</span>
              <span>التاريخ: <span style={styles.dotted}>{sigs.employee ? `${sigs.employee.date}هـ` : '.'.repeat(12)}</span></span>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 9, color: '#555', borderTop: '1px solid #ddd', paddingTop: 6 }}>
            نموذج رقم (18) — إدارة التعليم بمحافظة جدة — يُحفظ نسخة في ملف الموظف
          </div>
        </div>
      </div>
    </div>
  )
}

function Box({ checked }) {
  return (
    <span style={{ display: 'inline-block', width: 14, height: 14, border: '1.5px solid #000', borderRadius: 2, marginLeft: 6, flexShrink: 0, background: '#fff', position: 'relative', verticalAlign: 'middle' }}>
      {checked && (
        <svg viewBox="0 0 12 12" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: 12, height: 12 }}>
          <polyline points="2,6 5,9 10,3" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )
}

const styles = {
  container: {
    width: '210mm',
    maxWidth: '100%',
    border: '1px solid #000',
    padding: 20,
    fontFamily: "'Tajawal', 'IBM Plex Sans Arabic', Arial, sans-serif",
    lineHeight: 1.5,
    direction: 'rtl',
    fontSize: 12,
    boxSizing: 'border-box',
  },
  header: { textAlign: 'center', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse', margin: '8px 0' },
  th: { border: '1px solid #000', padding: '6px 8px', textAlign: 'center', background: '#E9F3ED', fontWeight: 700, fontSize: 11 },
  td: { border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontSize: 11, minWidth: 60, height: 26 },
  section: { marginTop: 16, fontSize: 12 },
  checkRow: { display: 'flex', alignItems: 'center', margin: '7px 0', fontSize: 12 },
  signRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginTop: 20, fontSize: 12, flexWrap: 'wrap' },
  signSlot: { display: 'inline-flex', alignItems: 'flex-end', gap: 4 },
  dotted: { borderBottom: '1px solid #555', paddingLeft: 4, paddingRight: 2, display: 'inline-block', minWidth: 60, verticalAlign: 'bottom' },
  timeBox: { border: '1px solid #555', borderRadius: 2, padding: '0 6px', minWidth: 50, display: 'inline-block', textAlign: 'center', fontSize: 11 },
}
