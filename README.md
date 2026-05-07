# K-MD Viewer

A desktop markdown viewer/editor for multilingual documents.  
Supports Windows and Linux cross-platform.

## Features

### Editing & Viewing
- **Preview mode** — renders markdown as read-only
- **Split mode** — editor and preview side by side (drag to resize)
- **Editor mode** — CodeMirror 6 based markdown editor
- **Scroll sync** — bidirectional scroll sync between editor and preview in split mode (line anchor + interpolation)

### File Management
- **Open/Save** — native dialogs, `Ctrl+O` / `Ctrl+S`
- **Save As** — `Ctrl+Shift+S`
- **Unsaved changes dialog** — prompts Save / Discard / Cancel when switching files with unsaved edits
- **Drag and drop** — drag `.md` `.markdown` `.txt` files onto the window to open them instantly
- **File explorer** — browse `.md` files in a folder, drag to resize, close with ✕
- **File association** — double-clicking a `.md` / `.markdown` file opens it in the app; if already running, opens in the existing window (single instance)

### UI/UX
- **Unsaved indicator** — `●` prefix on filename and highlighted save button when there are unsaved changes
- **Dark/Light theme** — toggle in the activity bar
- **Multilingual UI** — Korean · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (selector in activity bar, saved to `localStorage`)

### Markdown Rendering
- **Multilingual document support** — Noto Sans KR font, full Unicode range
- **Syntax highlighting** — highlight.js with 100+ languages, language label, auto dark/light theme (atom-one-dark / atom-one-light)
- **Copy button** — copies code block content to clipboard
- **Task lists** — renders `- [ ]` / `- [x]`
- **Anchor links** — auto-generated anchors for headings

## Tech Stack

| Role | Library |
|------|---------|
| Desktop framework | Electron 31 |
| Bundler | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS 3 |
| Markdown parsing | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| Code editor | CodeMirror 6 (@uiw/react-codemirror) |
| Syntax highlighting | highlight.js |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + O` | Open file (new tab) |
| `Ctrl + S` | Save |
| `Ctrl + Shift + S` | Save As |
| `Ctrl + T` | New tab |
| `Ctrl + W` | Close current tab |
| `Ctrl + \` | Toggle file explorer |

## Build Output

| Command | Output | Description |
|---------|--------|-------------|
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

Create a new file in `src/renderer/src/i18n/locales/` and implement the `Locale` type.

```typescript
// locales/fr.ts
import type { Locale } from './ko'
const fr: Locale = { langName: 'Français', ... }
export default fr
```

Then register it in the `locales` map and `LANGUAGES` array in `i18n/index.tsx`.

## Project Structure

```
k-md-viewer/
├── electron.vite.config.ts
├── tailwind.config.js
├── src/
│   ├── main/
│   │   └── index.ts              # Electron main process (IPC, file system, dialogs)
│   ├── preload/
│   │   └── index.ts              # Renderer-to-main IPC bridge
│   └── renderer/src/
│       ├── App.tsx               # Layout, mode switching, drag-and-drop, save confirmation
│       ├── session.ts            # Session persistence via localStorage
│       ├── types.ts              # Tab type and helpers
│       ├── i18n/
│       │   ├── index.tsx         # I18nProvider, useI18n hook
│       │   └── locales/
│       │       ├── ko.ts         # Korean (defines the Locale type)
│       │       ├── en.ts         # English
│       │       ├── ja.ts         # Japanese
│       │       └── zh.ts         # Chinese
│       ├── components/
│       │   ├── ActivityBar.tsx   # Left sidebar with buttons and language selector
│       │   ├── TabBar.tsx        # Tab bar
│       │   ├── Editor.tsx        # CodeMirror 6 editor
│       │   ├── Preview.tsx       # markdown-it renderer, scroll sync, hljs theme injection
│       │   ├── FileSidebar.tsx   # File explorer
│       │   └── StatusBar.tsx     # Bottom status bar
│       ├── env.d.ts              # Vite ?inline import type declarations
│       └── assets/
│           └── main.css          # Tailwind + markdown styles
```

## License

MIT
