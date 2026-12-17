
/* ---------------------------------------------------------------------
   2. UI texts (buttons, labels)
   --------------------------------------------------------------------- */
const UI = {
  search: ['Search a word… (press /)', 'ابحث عن كلمة… (اضغط /)'],
  copy: ['Copy', 'نسخ'], copied: ['Copied!', 'تم النسخ!'],
  prev: ['Previous', 'السابق'], next: ['Next', 'التالي'],
  show: ['Show answer', 'إظهار الإجابة'], hide: ['Hide answer', 'إخفاء الإجابة'],
  correct: ['Correct!', 'إجابة صحيحة!'], wrong: ['Not quite.', 'ليست صحيحة.'], correctIs: ['Correct answer:', 'الإجابة الصحيحة:'],
  score: ['Score', 'النتيجة'], reset: ['Reset', 'إعادة'],
  noResults: ['No results. Try another word (e.g. BOM, DELAF, graph).', 'لا توجد نتائج. جرّب كلمة أخرى (مثل BOM أو DELAF أو graph).'],
  original: ['Original', 'الأصلي'], corrected: ['Corrected', 'المصحَّح'], changed: ['What changed and why', 'ما الذي تغيّر ولماذا'],
  progress: ['Progress', 'التقدم'], lessons: ['Lessons', 'الدروس'], lessonsDone: ['lessons opened', 'دروس تمت زيارتها'],
  langBtn: ['عربي', 'English'], dark: ['Dark mode', 'الوضع الليلي'], light: ['Light mode', 'الوضع النهاري'],
  onThisPage: ['On this page', 'في هذه الصفحة'],
  footer: ['Extraction d\'information · USTHB · L3 ACAD — a personal study site, based on the course slides of the teacher. Python code was tested on real files; UNITEX graphs are explained but must be built in the UNITEX program.',
           'استخراج المعلومات · USTHB · L3 ACAD — موقع مراجعة شخصي مبني على شرائح الأستاذ. شيفرات Python جُرّبت على ملفات حقيقية؛ أما رسوم UNITEX فمشروحة لكن يجب بناؤها داخل برنامج UNITEX.'],
  kinds: { mcq: ['Multiple choice', 'اختيار من متعدد'], tf: ['True / False', 'صحيح / خطأ'], out: ['Predict the output', 'توقّع المخرجات'], err: ['Find the error', 'اكتشف الخطأ'] },
  notes: { info: ['Good to know', 'معلومة مفيدة'], tip: ['Tip', 'نصيحة'], warn: ['Attention', 'انتبه'], danger: ['Danger', 'خطر'] },
  ref: { purpose: ['Purpose', 'الغرض'], params: ['Parameters', 'المعاملات'], ret: ['Return value', 'القيمة المُرجَعة'], ex: ['Example', 'مثال'], mist: ['Common mistakes', 'أخطاء شائعة'], sys: ['', ''], lib: ['', ''], none: ['none', 'لا يوجد'] }
};

const LESSONS = [];
