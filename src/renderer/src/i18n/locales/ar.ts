import type { Locale } from './ko'

const ar: Locale = {
  langName: 'العربية',
  toolbar: {
    open: 'فتح',
    folder: 'مجلد',
    save: 'حفظ',
    saveAs: 'حفظ باسم',
    preview: 'معاينة',
    split: 'تقسيم',
    editor: 'محرر',
    noFile: 'افتح ملفاً للبدء',
    lightMode: 'المظهر الفاتح',
    darkMode: 'المظهر الداكن',
    unsavedHint: 'تغييرات غير محفوظة',
    tooltipOpen: 'فتح ملف (Ctrl+O)',
    tooltipFolder: 'فتح مجلد',
    tooltipSave: 'حفظ (Ctrl+S)',
    tooltipSaveAs: 'حفظ باسم (Ctrl+Shift+S)',
    tooltipSidebar: 'تبديل الشريط الجانبي (Ctrl+\\)',
  },
  sidebar: {
    title: 'المستكشف',
    noFiles: 'لا توجد ملفات .md',
    hint: 'افتح مجلداً لاستعراض الملفات',
    openFolder: '📁 فتح مجلد',
    close: 'إغلاق الشريط الجانبي',
  },
  drop: {
    message: 'أسقط الملف هنا لفتحه',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'تغييرات غير محفوظة',
    unsavedMessage: (name) => `"${name}" يحتوي على تغييرات غير محفوظة.`,
    save: 'حفظ',
    dontSave: 'عدم الحفظ',
    cancel: 'إلغاء',
    ok: 'موافق',
    overwrite: 'استبدال',
    reload: 'تجاهل تغييراتي وإعادة التحميل',
    closeAnyway: 'إغلاق على أي حال',
    errorTitle: 'خطأ',
    openFailed: (name) => `تعذر فتح "${name}".`,
    saveFailed: (name) => `تعذر حفظ "${name}".`,
    unsupportedEncoding: 'ترميز أحرف غير مدعوم أو الملف ليس ملفًا نصيًا.',
    conflictTitle: 'تم تغيير الملف',
    conflictMessage: (name) => `تم تغيير "${name}" بواسطة برنامج آخر.`,
    convertedToUtf8: (name) => `يحتوي "${name}" على أحرف لا يمكن تمثيلها في CP949، لذلك تم حفظه بترميز UTF-8.`,
    sessionLost: 'تعذر الاحتفاظ بعملك للجلسة التالية. ستفقد التغييرات غير المحفوظة إذا أغلقت الآن.',
  },
  code: {
    copy: 'نسخ',
    copied: '!تم النسخ',
  },
  tabs: {
    newTab: 'علامة تبويب جديدة (Ctrl+T)',
    newDocument: 'مستند جديد',
    close: 'إغلاق علامة التبويب (Ctrl+W)',
  },
}

export default ar
