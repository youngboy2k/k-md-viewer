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
