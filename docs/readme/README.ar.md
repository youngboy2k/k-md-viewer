<div dir="rtl">

# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **العربية** · [Русский](README.ru.md) · [Português](README.pt.md)

عارض ومحرر Markdown لسطح المكتب مخصص للمستندات متعددة اللغات.  
يعمل على Windows وLinux.

## الميزات

### التحرير والعرض
- **وضع المعاينة** — عرض Markdown للقراءة فقط
- **الوضع المقسّم** — المحرر والمعاينة جنبًا إلى جنب (اسحب لتغيير الحجم)
- **وضع المحرر** — محرر Markdown مبني على CodeMirror 6
- **مزامنة التمرير** — يتحرك المحرر والمعاينة معًا في الوضع المقسّم

### إدارة الملفات
- **فتح/حفظ** — مربعات حوار النظام، `Ctrl+O` / `Ctrl+S`
- **حفظ باسم** — `Ctrl+Shift+S`
- **تنبيه التغييرات غير المحفوظة** — عند إغلاق علامة تبويب بها تغييرات: حفظ / عدم الحفظ / إلغاء
- **اكتشاف التغييرات الخارجية** — يسأل قبل استبدال ملف غيّره برنامج آخر
- **الحفاظ على الترميز** — تحتفظ ملفات UTF-8 وUTF-16 وCP949 (EUC-KR) بترميزها وBOM ونهايات الأسطر
- **السحب والإفلات** — أفلت ملف `.md` أو `.markdown` أو `.txt` في النافذة لفتحه
- **مستكشف الملفات** — تصفح ملفات Markdown والملفات النصية في مجلد
- **ربط الملفات** — النقر المزدوج على ملف `.md` / `.markdown` يفتحه في التطبيق، وفي النافذة الحالية إذا كان قيد التشغيل

### واجهة المستخدم
- **مؤشر عدم الحفظ** — تظهر نقطة على علامات التبويب التي بها تغييرات غير محفوظة
- **استعادة الجلسة** — تُستعاد علامات التبويب المفتوحة والتغييرات غير المحفوظة عند التشغيل التالي
- **السمة الداكنة/الفاتحة** — التبديل من شريط النشاط
- **واجهة متعددة اللغات** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (الاختيار من شريط النشاط)

### عرض Markdown
- **مستندات متعددة اللغات** — خط Noto Sans KR ونطاق Unicode الكامل
- **تمييز الصياغة** — highlight.js مع أكثر من 100 لغة برمجة، وفق السمة الداكنة/الفاتحة
- **زر النسخ** — ينسخ كتلة الشيفرة إلى الحافظة
- **قوائم المهام** — عرض `- [ ]` / `- [x]`
- **روابط العناوين** — روابط للعناوين بأسلوب GitHub، بما فيها العناوين غير اللاتينية
- **روابط المستندات** — تُفتح الروابط النسبية إلى ملفات `.md` / `.txt` في علامة تبويب، وينتقل `guide.md#install` إلى العنوان؛ وتُفتح روابط الويب في المتصفح
- **الصور المحلية** — المسارات النسبية والمطلقة
- **معاينة آمنة** — تُزال البرامج النصية المضمنة في المستندات

## التقنيات المستخدمة

| الدور | المكتبة |
|---|---|
| إطار عمل سطح المكتب | Electron 31 |
| أداة التجميع | electron-vite + Vite 5 |
| واجهة المستخدم | React 18 + TypeScript |
| التنسيق | Tailwind CSS 3 |
| تحليل Markdown | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| تنقية HTML | DOMPurify |
| محرر الشيفرة | CodeMirror 6 (@uiw/react-codemirror) |
| تمييز الصياغة | highlight.js |
| ترميز النصوص | iconv-lite |

## اختصارات لوحة المفاتيح

| الاختصار | الإجراء |
|---|---|
| `Ctrl + O` | فتح ملف |
| `Ctrl + S` | حفظ |
| `Ctrl + Shift + S` | حفظ باسم |
| `Ctrl + T` | علامة تبويب جديدة |
| `Ctrl + W` | إغلاق علامة التبويب الحالية |
| `Ctrl + \` | إظهار/إخفاء مستكشف الملفات |

## مخرجات البناء

| الأمر | المخرجات | الوصف |
|---|---|---|
| `npm run build` | `out/` | بناء وسيط باستخدام electron-vite |
| `npm run build:win` | `dist/` | مثبّت Windows (`.exe`) |
| `npm run build:linux` | `dist/` | حزمة Linux (`.AppImage`) |

## البدء

```bash
# تثبيت الاعتماديات
npm install

# التشغيل في وضع التطوير
npm run dev

# بناء الإنتاج (المجلد out/)
npm run build

# بناء مثبّت Windows (dist/*.exe)
npm run build:win

# بناء حزمة Linux (dist/*.AppImage)
npm run build:linux
```

## إضافة لغة للواجهة

أنشئ ملفًا جديدًا في `src/renderer/src/i18n/locales/` يطبّق النوع `Locale`.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

ثم سجّله في `LangCode` و`LANGUAGES` و`locales` و`SUPPORTED` ضمن `i18n/index.tsx`.

## بنية المشروع

```
k-md-viewer/
├── electron.vite.config.ts       # Build config (adds the CSP to production builds)
├── tailwind.config.js
├── docs/readme/                  # Translated READMEs
├── src/
│   ├── main/
│   │   ├── index.ts              # Electron main process (IPC, dialogs, windows)
│   │   └── textFile.ts           # Reading/saving text files (encoding, conflict check)
│   ├── preload/
│   │   └── index.ts              # Renderer-to-main IPC bridge
│   └── renderer/src/
│       ├── App.tsx               # Layout, tabs, open/save, drag-and-drop
│       ├── session.ts            # Session persistence via localStorage
│       ├── types.ts              # Tab type and helpers
│       ├── i18n/
│       │   ├── index.tsx         # I18nProvider, useI18n hook
│       │   └── locales/          # One file per language (ko.ts defines the Locale type)
│       ├── components/
│       │   ├── ActivityBar.tsx   # Left sidebar with buttons and language selector
│       │   ├── TabBar.tsx        # Tab bar
│       │   ├── Editor.tsx        # CodeMirror 6 editor
│       │   ├── Preview.tsx       # Markdown rendering, links, images, scroll sync
│       │   ├── FileSidebar.tsx   # File explorer
│       │   ├── StatusBar.tsx     # Bottom status bar
│       │   ├── AboutModal.tsx    # About dialog, file association
│       │   └── Icons.tsx         # SVG icons
│       └── assets/
│           └── main.css          # Tailwind + markdown styles
```

## الترخيص

MIT

</div>
