// يُفعَّل تسجيل دخول الإدارة بالمتغير VITE_REQUIRE_LOGIN=true عند البناء/النشر.
// القيمة الافتراضية «معطّل» حتى لا يتغير سلوك النسخة المنشورة قبل إنشاء الحسابات.
export const LOGIN_REQUIRED = import.meta.env.VITE_REQUIRE_LOGIN === 'true'
