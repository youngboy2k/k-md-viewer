# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · **Русский** · [Português](README.pt.md)

Настольная программа для просмотра и редактирования многоязычных документов Markdown.  
Работает в Windows и Linux.

## Возможности

### Редактирование и просмотр
- **Режим просмотра** — отображает Markdown только для чтения
- **Разделённый режим** — редактор и просмотр рядом (размер меняется перетаскиванием)
- **Режим редактора** — редактор Markdown на основе CodeMirror 6
- **Синхронная прокрутка** — редактор и просмотр прокручиваются вместе в разделённом режиме

### Работа с файлами
- **Открытие/сохранение** — системные диалоги, `Ctrl+O` / `Ctrl+S`
- **Сохранить как** — `Ctrl+Shift+S`
- **Предупреждение о несохранённых изменениях** — при закрытии изменённой вкладки: Сохранить / Не сохранять / Отмена
- **Обнаружение внешних изменений** — запрос перед перезаписью файла, изменённого другой программой
- **Сохранение кодировки** — файлы UTF-8, UTF-16 и CP949 (EUC-KR) сохраняют кодировку, BOM и окончания строк
- **Перетаскивание** — перетащите файл `.md`, `.markdown` или `.txt` в окно, чтобы открыть его
- **Обозреватель файлов** — просмотр файлов Markdown и текстовых файлов в папке
- **Привязка файлов** — двойной щелчок по файлу `.md` / `.markdown` открывает его в приложении, а если оно уже запущено — в существующем окне

### UI/UX
- **Индикатор изменений** — вкладки с несохранёнными изменениями отмечены точкой
- **Восстановление сеанса** — открытые вкладки и несохранённые правки восстанавливаются при следующем запуске
- **Тёмная/светлая тема** — переключается на панели действий
- **Многоязычный интерфейс** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (выбор на панели действий)

### Отображение Markdown
- **Многоязычные документы** — шрифт Noto Sans KR, полный диапазон Unicode
- **Подсветка синтаксиса** — highlight.js, более 100 языков, с учётом тёмной/светлой темы
- **Кнопка копирования** — копирует блок кода в буфер обмена
- **Списки задач** — отображает `- [ ]` / `- [x]`
- **Якорные ссылки** — якоря заголовков в стиле GitHub, в том числе для нелатинских заголовков
- **Ссылки на документы** — относительные ссылки на файлы `.md` / `.txt` открываются во вкладке, `guide.md#install` переходит к заголовку; веб-ссылки открываются в браузере
- **Локальные изображения** — относительные и абсолютные пути
- **Безопасный просмотр** — скрипты, встроенные в документы, удаляются

## Технологии

| Назначение | Библиотека |
|---|---|
| Фреймворк для настольных приложений | Electron 31 |
| Сборщик | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Стили | Tailwind CSS 3 |
| Разбор Markdown | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| Очистка HTML | DOMPurify |
| Редактор кода | CodeMirror 6 (@uiw/react-codemirror) |
| Подсветка синтаксиса | highlight.js |
| Кодировка текста | iconv-lite |

## Сочетания клавиш

| Сочетание | Действие |
|---|---|
| `Ctrl + O` | Открыть файл |
| `Ctrl + S` | Сохранить |
| `Ctrl + Shift + S` | Сохранить как |
| `Ctrl + T` | Новая вкладка |
| `Ctrl + W` | Закрыть текущую вкладку |
| `Ctrl + \` | Показать/скрыть обозреватель файлов |

## Результаты сборки

| Команда | Результат | Описание |
|---|---|---|
| `npm run build` | `out/` | Промежуточная сборка electron-vite |
| `npm run build:win` | `dist/` | Установщик Windows (`.exe`) |
| `npm run build:linux` | `dist/` | Пакет Linux (`.AppImage`) |

## Начало работы

```bash
# Установить зависимости
npm install

# Запустить в режиме разработки
npm run dev

# Производственная сборка (каталог out/)
npm run build

# Собрать установщик Windows (dist/*.exe)
npm run build:win

# Собрать пакет Linux (dist/*.AppImage)
npm run build:linux
```

## Добавление языка интерфейса

Создайте в `src/renderer/src/i18n/locales/` новый файл, реализующий тип `Locale`.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Затем зарегистрируйте его в `LangCode`, `LANGUAGES`, `locales` и `SUPPORTED` в `i18n/index.tsx`.

## Структура проекта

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

## Лицензия

MIT
