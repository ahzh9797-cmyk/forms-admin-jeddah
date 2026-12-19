import React, { useEffect, useState } from 'react'
import Form18Unified from './forms/Form18Unified'
import Form18Paper from './forms/Form18Paper'
import Form19 from './forms/Form19'
import Form21 from './forms/Form21'
import FormLeaveBalance from './forms/FormLeaveBalance'
import FormSupervisorFaris from './forms/FormSupervisorFaris'
import FormManagerFaris from './forms/FormManagerFaris'
import ElectronicStatements from './forms/ElectronicStatements'
import ManagerSignatureSetup from './forms/ManagerSignatureSetup'
import AdminGate from './components/AdminGate'
import { LOGIN_REQUIRED } from './lib/auth'
import { supabase } from './lib/supabase'

const FORMS = [
  { id: 'form18', number: '18', title: 'نموذج مساءلة تأخر / انصراف', description: 'تعبئة المساءلة إلكترونيًا مع توقيع الموظف واستدعاء توقيع المدير، ثم الطباعة', icon: 'clock', component: Form18Paper },
  { id: 'form19', number: '19', title: 'نموذج حسم ساعات التأخر', description: 'حساب وتوثيق حسم ساعات التأخر الشهرية', icon: 'hourglass', component: Form19 },
  { id: 'form21', number: '21', title: 'قرار حسم غياب', description: 'إصدار قرار رسمي لحسم أيام الغياب', icon: 'gavel', component: Form21 },
  { id: 'leave', number: null, title: 'نموذج ترصيد الإجازات', description: 'عرض رصيد الإجازات المتبقي للموظف', icon: 'calendar', component: FormLeaveBalance },
  { id: 'supervisor-faris', number: null, title: 'تصحيح مشرف في فارس', description: 'طلب تصحيح بيانات موظف في نظام فارس (مشرف)', icon: 'userEdit', component: FormSupervisorFaris },
  { id: 'manager-faris', number: null, title: 'تصحيح مدير في فارس', description: 'طلب تصحيح بيانات موظف في نظام فارس (مدير)', icon: 'shield', component: FormManagerFaris },
  // مخفية مؤقتًا: جداولها غير موجودة في قاعدة النماذج بعد (انظر supabase/PHASE3_DEPLOY.md)
  { id: 'electronic-statements', number: null, title: 'إدارة الإفادات الإلكترونية', description: 'إنشاء روابط الإفادات ومتابعة الردود والتوقيع الحي', icon: 'signature', component: ElectronicStatements , hidden: true },
  // تسجيل التوقيع يتطلب حسابًا إداريًا، فلا يظهر إلا عند تفعيل تسجيل الدخول
  { id: 'manager-signature', number: null, title: 'توقيع المدير المعتمد', description: 'تسجيل توقيع مدير المدرسة مرة واحدة ليُستدعى بالرقم السري في النماذج', icon: 'pen', component: ManagerSignatureSetup, requiresLogin: true },
]

// أيقونات خطية موحدة لكل نموذج (بديل عن الألوان المتعددة)
const ICON_PATHS = {
  clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  hourglass: 'M7 3h10M7 21h10M8 3c0 4 4 5 4 9s-4 5-4 9M16 3c0 4-4 5-4 9s4 5 4 9',
  gavel: 'M14 4l6 6M11 7l6 6M12.5 5.5l-6 6 4 4 6-6M8.5 13.5L3 19l2 2 5.5-5.5M13 21h8',
  calendar: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM8 13h3M8 16h6',
  userEdit: 'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21v-1a6 6 0 016-6h2M15.5 20.5L21 15l-2-2-5.5 5.5-.5 2.5 2.5-.5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
  pen: 'M15 4l5 5L9 20H4v-5L15 4zM13 6l5 5',
  signature: 'M3 17c3-6 5-9 7-9s-1 8 1 8 3-4 4-4 1 3 3 3h3M3 21h18',
}
const FormIcon = ({ name, className = 'w-6 h-6' }) => (
  <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[name]} /></svg>
)

// أيقونة سهم الرجوع: في الواجهة العربية يشير الرجوع إلى اليمين
const BackIcon = () => (
  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" /></svg>
)
// أيقونة التقدم (فتح): تشير إلى اليسار في اتجاه القراءة العربي
const ForwardIcon = () => (
  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 6l-6 6 6 6" /></svg>
)

const VISIBLE_FORMS = FORMS.filter(form => !form.hidden && (!form.requiresLogin || LOGIN_REQUIRED))

// روابط حقيقية لكل نموذج (#/f/<id>) ليعمل التحديث وزر الرجوع في المتصفح
const formFromHash = () => {
  const hash = window.location.hash
  if (hash.startsWith('#/form18/')) return 'form18'
  if (hash.startsWith('#/statement/')) return 'electronic-statements'
  const id = hash.startsWith('#/f/') ? decodeURIComponent(hash.slice(4)) : null
  return VISIBLE_FORMS.some(form => form.id === id) ? id : null
}

export default function App() {
  const publicStatementRoute = window.location.hash.startsWith('#/statement/')
  const publicForm18Route = window.location.hash.startsWith('#/form18/')
  const publicRoute = publicStatementRoute || publicForm18Route
  const [activeForm, setActiveFormState] = useState(formFromHash)
  const current = activeForm ? FORMS.find(form => form.id === activeForm) : null
  // روابط الموظفين العامة لنموذج 18 الموحّد تبقى على النسخة الموحّدة
  const ActiveComponent = publicForm18Route ? Form18Unified : current?.component

  useEffect(() => {
    const onHash = () => { setActiveFormState(formFromHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.title = current ? `${current.title} | نظام النماذج الرسمية` : 'نظام النماذج الرسمية | إدارة التعليم بمحافظة جدة'
  }, [current])

  const setActiveForm = id => {
    if (publicRoute) return
    window.location.hash = id ? `#/f/${encodeURIComponent(id)}` : '#/'
  }

  return (
    <div className="min-h-screen bg-surface" dir="rtl">
      <header className="no-print bg-brand text-white border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-xl p-1 shrink-0">
              <img src="/ministry-logo.png" alt="شعار وزارة التعليم" width="40" height="40" className="w-10 h-10 object-contain" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-base sm:text-lg leading-6">إدارة التعليم بمحافظة جدة</div>
              <div className="text-white/75 text-xs">نظام النماذج الرسمية</div>
            </div>
          </div>
          {activeForm && !publicRoute && <button type="button" onClick={() => setActiveForm(null)} className="shrink-0 inline-flex items-center gap-1.5 min-h-11 bg-white text-brand px-4 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-brand-soft transition-colors"><BackIcon /><span className="hidden sm:inline">العودة للرئيسية</span><span className="sm:hidden">الرئيسية</span></button>}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {publicRoute ? ActiveComponent && <ActiveComponent /> : <AdminGate>{session => (<>
        {!activeForm ? (
          <>
            <section className="mb-6">
              <h1 className="text-2xl font-bold text-ink mb-1">النماذج الرسمية</h1>
              <p className="text-ink-soft text-sm leading-6">اختر النموذج لتعبئته إلكترونيًا، وتوقيعه، وطباعته بالصيغة الرسمية.</p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {VISIBLE_FORMS.map(form => (
                <button type="button" key={form.id} onClick={() => setActiveForm(form.id)} className="text-right bg-white border border-line hover:border-brand rounded-2xl p-5 shadow-sm hover:shadow-md transition-[border-color,box-shadow] duration-200 group flex gap-4 items-start">
                  <div className="bg-brand-soft text-brand rounded-xl p-2.5 shrink-0 group-hover:bg-brand group-hover:text-white transition-colors"><FormIcon name={form.icon} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h2 className="font-bold text-ink text-base">{form.title}</h2>
                      {form.number && <span className="text-xs font-bold text-brand bg-brand-soft px-2 py-0.5 rounded-md">نموذج {form.number}</span>}
                    </div>
                    <p className="text-ink-soft text-sm leading-6">{form.description}</p>
                    <div className="mt-2 text-sm font-bold text-brand flex items-center gap-1"><span>{form.id === 'electronic-statements' ? 'فتح الإدارة' : 'فتح النموذج'}</span><ForwardIcon /></div>
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-8 text-center text-xs text-ink-soft">تُجلب بيانات الموظفين تلقائيًا عند البحث برقم الهوية.</p>
            {session && <div className="mt-2 text-center text-xs text-ink-soft">{session.user.email} · <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost text-xs min-h-11">تسجيل الخروج</button></div>}
          </>
        ) : (
          <div>
            {!publicRoute && <nav aria-label="مسار التنقل" className="no-print mb-4 flex items-center gap-2 text-sm"><button type="button" onClick={() => setActiveForm(null)} className="inline-flex items-center min-h-11 text-brand hover:text-brand-mid font-bold hover:underline underline-offset-4">الرئيسية</button><span className="text-gray-500" aria-hidden="true">/</span><span className="text-gray-700 font-bold" aria-current="page">{current?.title}</span></nav>}
            {ActiveComponent && <ActiveComponent />}
          </div>
        )}
        </>)}</AdminGate>}
      </main>
    </div>
  )
}
