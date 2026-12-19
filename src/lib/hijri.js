// أدوات التاريخ الهجري (تقويم أم القرى) بأرقام غربية موحدة مع منظومة المساءلات

const yearFmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { year: 'numeric' })

/** رقم السنة الهجرية لتاريخ ميلادي، مثل 1448 */
export function hijriYearOf(date) {
  const part = yearFmt.formatToParts(date).find(p => p.type === 'year')
  return part ? part.value.replace(/\D/g, '') : ''
}

/**
 * العام الدراسي الهجري الحالي: يبدأ العام الدراسي في أغسطس،
 * فيُنسب إلى السنة الهجرية الموافقة لمنتصف أغسطس من بداية العام الدراسي.
 */
export function currentAcademicYear(now = new Date()) {
  const startYear = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1
  return hijriYearOf(new Date(startYear, 7, 15))
}

/** الشهر الهجري الحالي مع السنة، مثل «رجب 1448» — يُستخدم مثالًا في الحقول */
export function currentHijriMonthLabel(now = new Date()) {
  return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { month: 'long', year: 'numeric' })
    .format(now)
    .replace(/\s*هـ$/, '')
}
