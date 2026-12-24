# K-MD Viewer

[한국어](docs/readme/README.ko.md) · **English** · [日本語](docs/readme/README.ja.md) · [中文](docs/readme/README.zh.md) · [Español](docs/readme/README.es.md) · [Deutsch](docs/readme/README.de.md) · [Français](docs/readme/README.fr.md) · [العربية](docs/readme/README.ar.md) · [Русский](docs/readme/README.ru.md) · [Português](docs/readme/README.pt.md)

A desktop markdown viewer/editor for multilingual documents.  
Runs on Windows and Linux.

## Features

### Editing & Viewing
- **Preview mode** — renders markdown as read-only
- **Split mode** — editor and preview side by side (drag to resize)
- **Editor mode** — markdown editor based on CodeMirror 6
- **Scroll sync** — editor and preview scroll together in split mode
- **Zoom** — 50–300% for the document only, remembered between sessions
- **Find in document** — search in the preview with all matches highlighted
- **Outline** — panel with all headings; the current one is highlighted
- **Back/Forward** — return to where you were before following a link (also with the mouse side buttons)

### File Management
- **Open/Save** — native dialogs, `Ctrl+O` / `Ctrl+S`
- **Save As** — `Ctrl+Shift+S`
- **Unsaved changes dialog** — asks Save / Don't Save / Cancel when closing a tab with unsaved edits
- **External change detection** — asks before overwriting a file that another program has changed
- **Auto reload** — changes made by other programs appear automatically; tabs with unsaved edits are left alone
- **Encoding preserved** — UTF-8, UTF-16 and CP949 (EUC-KR) files keep their encoding, BOM and line endings
- **Drag and drop** — drop a `.md`, `.markdown` or `.txt` file onto the window to open it
- **File explorer** — browse the markdown and text files in a folder
- **Folder search** — search all documents in a folder and jump to the matching line
- **Recent files** — reopen one of the last 10 files
- **File association** — double-clicking a `.md` / `.markdown` file opens it in the app, reusing the window if it is already running
- **Print and PDF** — prints or exports only the document, on A4 with a white background

### UI/UX
- **Unsaved indicator** — tabs with unsaved changes are marked with a dot
- **Tab menu** — right-click a tab for Close, Close Others and Close All
- **Session restore** — open tabs and unsaved edits are restored on the next launch
- **Dark/Light theme** — toggle in the activity bar
- **Multilingual UI** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (selector in the activity bar)

### Markdown Rendering
- **Multilingual documents** — Noto Sans KR font, full Unicode range
- **Syntax highlighting** — highlight.js with 100+ languages, follows the dark/light theme
- **Copy button** — copies a code block to the clipboard
- **Mermaid diagrams** — flowcharts, sequence diagrams, Gantt charts and more
- **Math** — KaTeX formulas with `$...$`, `$$...$$` and ```` ```math ````
- **GitHub extensions** — alerts (`> [!NOTE]`), footnotes and `:emoji:` codes
- **Front matter** — YAML at the start of a file is shown as a collapsed block
- **Task lists** — renders `- [ ]` / `- [x]`
- **Anchor links** — GitHub-style heading anchors, including non-Latin headings
- **Document links** — relative links to `.md` / `.txt` files open in a tab, `guide.md#install` jumps to the heading; web links open in the browser
- **Local images** — relative and absolute paths
- **Safe preview** — scripts embedded in documents are removed

## Tech Stack

| Role | Library |
|---|---|
| Desktop framework | Electron 31 |
| Bundler | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS 3 |
| Markdown parsing | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| HTML sanitizing | DOMPurify |
| Code editor | CodeMirror 6 (@uiw/react-codemirror) |
| Syntax highlighting | highlight.js |
| Text encoding | iconv-lite |
| Diagrams | Mermaid |
| Math | KaTeX |

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + O` | Open file |
| `Ctrl + S` | Save |
| `Ctrl + Shift + S` | Save As |
| `Ctrl + T` | New tab |
| `Ctrl + W` | Close current tab |
| `Ctrl + \` | Toggle file explorer |
| `Ctrl + F` | Find in document |
| `Ctrl + Shift + F` | Search in folder |
| `Ctrl + Shift + O` | Toggle outline |
| `Alt + ←` / `Alt + →` | Back / forward |
| `Ctrl + +` / `Ctrl + -` | Zoom in / out |
| `Ctrl + 0` | Reset zoom |
| `Ctrl + P` | Print |
| `Ctrl + Shift + P` | Save as PDF |

## Build Output

| Command | Output | Description |
|---|---|---|
| `npm run build` | `out/` | electron-vite intermediate build |
| `npm run build:win` | `dist/` | Windows installer (`.exe`) |
| `npm run build:linux` | `dist/` | Linux package (`.AppImage`) |

## Getting Started

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Production build (out/ directory)
npm run build

# Build Windows installer (dist/*.exe)
npm run build:win

# Build Linux package (dist/*.AppImage)
npm run build:linux
```

## Adding a UI Language

Create a new file in `src/renderer/src/i18n/locales/` that implements the `Locale` type.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Then register it in `LangCode`, `LANGUAGES`, `locales` and `SUPPORTED` in `i18n/index.tsx`.

## Project Structure

```
k-md-viewer/
├── electron.vite.config.ts       # Build config (adds the CSP to production builds)
├── tailwind.config.js
├── docs/readme/                  # Translated READMEs
├── src/
│   ├── main/
│   │   ├── index.ts              # Electron main process (IPC, dialogs, windows)
│   │   ├── textFile.ts           # Reading/saving text files (encoding, conflict check)
│   │   └── folderSearch.ts       # Search in all documents of a folder
│   ├── preload/
│   │   └── index.ts              # Renderer-to-main IPC bridge
│   └── renderer/src/
│       ├── App.tsx               # Layout, tabs, open/save, drag-and-drop
│       ├── markdown.ts           # Markdown to sanitized HTML, local links and images
│       ├── diagrams.ts           # Mermaid diagrams
│       ├── printDocument.ts      # Print-only copy for printing and PDF
│       ├── useRenderedDocument.ts # Rendering schedule for large documents
│       ├── recentFiles.ts        # Recent files list
│       ├── session.ts            # Session persistence via localStorage
│       ├── types.ts              # Tab type and helpers
│       ├── i18n/
│       │   ├── index.tsx         # I18nProvider, useI18n hook
│       │   └── locales/          # One file per language (ko.ts defines the Locale type)
│       ├── components/
│       │   ├── ActivityBar.tsx   # Left sidebar with buttons and language selector
│       │   ├── TabBar.tsx        # Tab bar
│       │   ├── Editor.tsx        # CodeMirror 6 editor
│       │   ├── Preview.tsx       # Preview, link handling, scroll sync
│       │   ├── FindBar.tsx       # Find in the preview
│       │   ├── OutlinePanel.tsx  # Outline of headings
│       │   ├── FileSidebar.tsx   # File explorer
│       │   ├── FolderSearch.tsx  # Folder search field and results
│       │   ├── StatusBar.tsx     # Bottom status bar
│       │   ├── AboutModal.tsx    # About dialog, file association
│       │   └── Icons.tsx         # SVG icons
│       └── assets/
│           └── main.css          # Tailwind + markdown styles
```

## License

MIT
