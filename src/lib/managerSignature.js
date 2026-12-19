import { supabase } from './supabase'

/** خطأ يعني أن دالة الاستدعاء لم تُنشأ بعد في قاعدة البيانات */
const isMissingFunction = error =>
  error?.code === 'PGRST202' || /could not find the function/i.test(error?.message || '')

/**
 * يستدعي توقيع المدير المعتمد بالرقم السري.
 * تعتمد على الدالة get_form_manager_signature (supabase/manager_signatures.sql).
 */
// يقبل الأرقام العربية والهندية من لوحة مفاتيح الجوال
export const toLatinDigits = value => String(value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))

export async function recallManagerSignature(pin) {
  const { data, error } = await supabase.rpc('get_form_manager_signature', { p_pin: toLatinDigits(pin) })
  if (error) {
    if (isMissingFunction(error)) {
      throw new Error('خدمة استدعاء التوقيع غير مفعّلة بعد في قاعدة البيانات. يلزم تطبيق ملف manager_signatures.sql.')
    }
    if (/المحاولات/.test(error.message || '')) throw new Error(error.message)
    throw new Error('تعذر الاتصال بالخادم. حاول مرة أخرى.')
  }
  const row = Array.isArray(data) ? data[0] : data
  if (!row?.signature) throw new Error('الرقم السري غير صحيح أو لا يوجد توقيع معتمد مرتبط به.')
  const src = row.signature.startsWith('data:') ? row.signature : `data:image/png;base64,${row.signature}`
  return { src, managerName: row.manager_name || '' }
}
