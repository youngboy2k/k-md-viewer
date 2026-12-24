# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development (hot reload)
npm run dev

# Build (renderer + main + preload via electron-vite)
npm run build

# Package for Windows
npm run build:win

# Package for Linux
npm run build:linux
```

No test runner is configured in this project.

## Architecture

This is an **Electron + React + TypeScript** desktop app built with `electron-vite`. It is a markdown viewer/editor with multi-tab support, split-pane layout, and session persistence.

### Process boundary

```
src/main/index.ts          — Electron main process
src/preload/index.ts       — Context bridge (exposes window.api to renderer)
src/renderer/src/          — React renderer process
```

All IPC goes through `window.api` (defined in `preload/index.ts`). The renderer never calls Node/Electron APIs directly. IPC channels:

| Channel | Direction | Purpose |
|---|---|---|
| `dialog:openFile` | renderer→main | File open dialog |
| `dialog:saveFile` | renderer→main | Save / Save As |
| `dialog:openFolder` | renderer→main | Folder open dialog |
| `dialog:confirm` | renderer→main | Unsaved-changes dialog |
| `file:read` | renderer→main | Read file by path |
| `folder:read` | renderer→main | Read folder entries by path |
| `app:getInitialFile` | renderer→main | File passed via file association on launch |
| `open-file-from-arg` | main→renderer | File opened while app is already running |

### Renderer structure

**`App.tsx`** owns all state: tabs, view mode, sidebar, split ratio, dark mode. It passes handlers down as props — there is no global state library.

Key state flows:
- **Tabs** — `Tab[]` + `activeTabId`. `openOrSwitchTab()` is the single entry point for opening any file; it deduplicates by `filePath`, reuses empty tabs, or creates new ones.
- **Session** — `session.ts` persists to `localStorage` with a 500 ms debounce. `SESSION_VERSION = 2`; mismatched versions are discarded. Stores: tabs (content + isDirty + filePath), active tab index, viewMode, splitRatio, isDark, showSidebar, sidebarWidth, folderPath.
- **Scroll sync** — bidirectional between Editor and Preview in split mode using `data-line` attributes injected by a `markdown-it` core rule. A `syncSourceRef` lock prevents feedback loops.

**Components:**
- `Editor.tsx` — CodeMirror 6 (`@uiw/react-codemirror`) with Markdown language and One Dark theme
- `Preview.tsx` — `markdown-it` renderer with `markdown-it-anchor` (heading IDs) and `markdown-it-task-lists`. Syntax highlighting via `highlight.js`. Anchor (`#`) links are handled client-side (smooth scroll); external URLs open in the system browser via `shell.openExternal`.
- `ActivityBar.tsx` — Left icon bar for view mode, file/folder operations, theme toggle
- `FileSidebar.tsx` — Folder tree (flat, one level); clicking a file calls `window.api.readFile`
- `TabBar.tsx` — Tab list with close/new buttons
- `StatusBar.tsx` — Shows file path, dirty indicator, view mode

### Styling

Tailwind CSS + CSS variables for theming. Theme tokens are set on `[data-theme="dark"|"light"]` in `main.css`. No component library.

### File association

Registered for `.md` and `.markdown` in `package.json` (`build.fileAssociations`). On launch, `main/index.ts` extracts the file path from `process.argv` and passes it to the renderer via `app:getInitialFile`. The app enforces single-instance via `app.requestSingleInstanceLock()`.
