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
import Icon from './components/Icon'

const FORMS = [
  { id: 'form18', number: '18', title: 'نموذج مساءلة تأخر / انصراف', description: 'تعبئة المساءلة إلكترونيًا مع توقيع الموظف واستدعاء توقيع المدير، ثم الطباعة', icon: 'clock', component: Form18Paper },
  { id: 'form19', number: '19', title: 'نموذج حسم ساعات التأخر', description: 'حساب وتوثيق حسم ساعات التأخر الشهرية', icon: 'hourglass', component: Form19 },
  { id: 'form21', number: '21', title: 'قرار حسم غياب', description: 'إصدار قرار رسمي لحسم أيام الغياب', icon: 'gavel', component: Form21 },
  { id: 'leave', number: null, title: 'نموذج ترصيد الإجازات', description: 'عرض رصيد الإجازات المتبقي للموظف', icon: 'calendar', component: FormLeaveBalance },
  { id: 'supervisor-faris', number: null, title: 'تصحيح مشرف في فارس', description: 'طلب تصحيح بيانات موظف في نظام فارس (مشرف)', icon: 'userEdit', component: FormSupervisorFaris },
  { id: 'manager-faris', number: null, title: 'تصحيح مدير في فارس', description: 'طلب تصحيح بيانات موظف في نظام فارس (مدير)', icon: 'shield', component: FormManagerFaris },
  // مخفية مؤقتًا: جداولها غير موجودة في قاعدة النماذج بعد (انظر supabase/PHASE3_DEPLOY.md)
  { id: 'electronic-statements', number: null, title: 'إدارة الإفادات الإلكترونية', description: 'إنشاء روابط الإفادات ومتابعة الردود والتوقيع الحي', icon: 'signature', component: ElectronicStatements , hidden: true },
  // الصفحة الوحيدة التي تتطلب الدخول، ولمدراء نظام النماذج فقط
  { id: 'manager-signature', number: null, title: 'توقيع المدير المعتمد', description: 'تسجيل توقيع مدير المدرسة مرة واحدة ليُستدعى بالرقم السري في النماذج', icon: 'pen', component: ManagerSignatureSetup, section: 'settings' },
]

const FormIcon = ({ name }) => <Icon name={name} className="w-6 h-6" />
const BackIcon = () => <Icon name="chevronStart" className="w-4 h-4" strokeWidth={2.2} />
const ForwardIcon = () => <Icon name="chevronEnd" className="w-4 h-4" strokeWidth={2.2} />

const VISIBLE_FORMS = FORMS.filter(form => !form.hidden)
const FORM_CARDS = VISIBLE_FORMS.filter(form => form.section !== 'settings')
const SETTINGS_CARDS = VISIBLE_FORMS.filter(form => form.section === 'settings')

// روابط حقيقية لكل نموذج (#/f/<id>) ليعمل التحديث وزر الرجوع في المتصفح
const formFromHash = () => {
  const hash = window.location.hash
  if (hash.startsWith('#/form18/')) return 'form18'
  if (hash.startsWith('#/statement/')) return 'electronic-statements'
  const id = hash.startsWith('#/f/') ? decodeURIComponent(hash.slice(4)) : null
  return VISIBLE_FORMS.some(form => form.id === id) ? id : null
}

function FormCard({ form, onOpen, locked = false }) {
  return (
    <button type="button" onClick={() => onOpen(form.id)} className="text-right bg-white border border-line hover:border-brand rounded-2xl p-5 shadow-sm hover:shadow-md transition-[border-color,box-shadow] duration-200 group flex gap-4 items-start">
      <div className="bg-brand-soft text-brand rounded-xl p-2.5 shrink-0 group-hover:bg-brand group-hover:text-white transition-colors"><FormIcon name={form.icon} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold text-ink text-base">{form.title}</h3>
          {form.number && <span className="text-xs font-bold text-brand bg-brand-soft px-2 py-0.5 rounded-md tabular-nums">نموذج {form.number}</span>}
          {locked && <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-soft bg-surface border border-line px-2 py-0.5 rounded-md"><Icon name="lock" className="w-3.5 h-3.5" />بالرقم السري</span>}
        </div>
        <p className="text-ink-soft text-sm leading-6">{form.description}</p>
        <div className="mt-2 text-sm font-bold text-brand flex items-center gap-1"><span>{locked ? 'فتح الصفحة' : 'فتح النموذج'}</span><ForwardIcon /></div>
      </div>
    </button>
  )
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
              <div className="font-bold text-sm sm:text-lg leading-6 truncate">إدارة التعليم بمحافظة جدة</div>
              <div className="text-white/75 text-xs">نظام النماذج الرسمية</div>
            </div>
          </div>
          {activeForm && !publicRoute && <button type="button" onClick={() => setActiveForm(null)} className="shrink-0 inline-flex items-center gap-1.5 min-h-11 bg-white text-brand px-4 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-brand-soft transition-colors"><BackIcon /><span className="hidden sm:inline">العودة للرئيسية</span><span className="sm:hidden">الرئيسية</span></button>}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {publicRoute ? ActiveComponent && <ActiveComponent /> : (<>
        {!activeForm ? (
          <>
            <section className="mb-6">
              <h1 className="text-2xl font-bold text-ink mb-1">النماذج الرسمية</h1>
              <p className="text-ink-soft text-sm leading-6">اختر النموذج لتعبئته إلكترونيًا، وتوقيعه، وطباعته بالصيغة الرسمية.</p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FORM_CARDS.map(form => <FormCard key={form.id} form={form} onOpen={setActiveForm} />)}
            </div>

            <section aria-labelledby="settings-title" className="mt-10 pt-6 border-t border-line">
              <h2 id="settings-title" className="flex items-center gap-2 text-base font-bold text-ink mb-3"><Icon name="settings" className="w-5 h-5 text-brand" />الإعدادات</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SETTINGS_CARDS.map(form => <FormCard key={form.id} form={form} onOpen={setActiveForm} locked />)}
              </div>
            </section>
            <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs text-ink-soft"><Icon name="search" className="w-4 h-4" />تُجلب بيانات الموظفين تلقائيًا عند البحث برقم الهوية.</p>
          </>
        ) : (
          <div>
            {!publicRoute && <nav aria-label="مسار التنقل" className="no-print mb-4 flex items-center gap-2 text-sm"><button type="button" onClick={() => setActiveForm(null)} className="inline-flex items-center min-h-11 text-brand hover:text-brand-mid font-bold hover:underline underline-offset-4">الرئيسية</button><span className="text-gray-500" aria-hidden="true">/</span><span className="text-gray-700 font-bold" aria-current="page">{current?.title}</span></nav>}
            {ActiveComponent && <ActiveComponent />}
          </div>
        )}
        </>)}
      </main>
    </div>
  )
}
