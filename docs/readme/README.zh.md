# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · **中文** · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

面向多语言文档的桌面 Markdown 查看器/编辑器。  
支持 Windows 和 Linux。

## 功能

### 编辑与查看
- **预览模式** — 以只读方式显示 Markdown
- **分屏模式** — 编辑器与预览并排显示(拖动调整大小)
- **编辑器模式** — 基于 CodeMirror 6 的 Markdown 编辑器
- **滚动同步** — 分屏模式下编辑器与预览同步滚动

### 文件管理
- **打开/保存** — 系统原生对话框,`Ctrl+O` / `Ctrl+S`
- **另存为** — `Ctrl+Shift+S`
- **未保存提示** — 关闭有未保存更改的标签页时,可选择保存 / 不保存 / 取消
- **外部更改检测** — 覆盖被其他程序修改过的文件之前先询问
- **保留编码** — 保存 UTF-8、UTF-16 和 CP949(EUC-KR)文件时保留其编码、BOM 和换行符
- **拖放** — 将 `.md`、`.markdown` 或 `.txt` 文件拖入窗口即可打开
- **文件浏览器** — 浏览文件夹中的 Markdown 和文本文件
- **文件关联** — 双击 `.md` / `.markdown` 文件即可在应用中打开;若应用已运行,则使用现有窗口

### UI/UX
- **未保存标记** — 有未保存更改的标签页会显示圆点
- **会话恢复** — 下次启动时恢复已打开的标签页和未保存的编辑内容
- **深色/浅色主题** — 在活动栏中切换
- **多语言界面** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português(在活动栏中选择)

### Markdown 渲染
- **多语言文档** — Noto Sans KR 字体,支持完整的 Unicode 范围
- **语法高亮** — highlight.js 支持 100 多种语言,随深色/浅色主题切换
- **复制按钮** — 将代码块复制到剪贴板
- **任务列表** — 显示 `- [ ]` / `- [x]`
- **锚点链接** — GitHub 风格的标题锚点,支持非拉丁文字标题
- **文档链接** — 指向 `.md` / `.txt` 的相对链接在标签页中打开,`guide.md#install` 会跳转到对应标题;网页链接在浏览器中打开
- **本地图片** — 支持相对路径和绝对路径
- **安全预览** — 移除文档中嵌入的脚本

## 技术栈

| 用途 | 库 |
|---|---|
| 桌面框架 | Electron 31 |
| 打包工具 | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| 样式 | Tailwind CSS 3 |
| Markdown 解析 | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| HTML 净化 | DOMPurify |
| 代码编辑器 | CodeMirror 6 (@uiw/react-codemirror) |
| 语法高亮 | highlight.js |
| 文本编码 | iconv-lite |

## 键盘快捷键

| 快捷键 | 操作 |
|---|---|
| `Ctrl + O` | 打开文件 |
| `Ctrl + S` | 保存 |
| `Ctrl + Shift + S` | 另存为 |
| `Ctrl + T` | 新建标签页 |
| `Ctrl + W` | 关闭当前标签页 |
| `Ctrl + \` | 显示/隐藏文件浏览器 |

## 构建产物

| 命令 | 输出 | 说明 |
|---|---|---|
| `npm run build` | `out/` | electron-vite 中间构建 |
| `npm run build:win` | `dist/` | Windows 安装程序(`.exe`) |
| `npm run build:linux` | `dist/` | Linux 软件包(`.AppImage`) |

## 快速开始

```bash
# 安装依赖
npm install

# 以开发模式运行
npm run dev

# 生产构建(out/ 目录)
npm run build

# 构建 Windows 安装程序(dist/*.exe)
npm run build:win

# 构建 Linux 软件包(dist/*.AppImage)
npm run build:linux
```

## 添加界面语言

在 `src/renderer/src/i18n/locales/` 中新建一个实现 `Locale` 类型的文件。

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

然后在 `i18n/index.tsx` 的 `LangCode`、`LANGUAGES`、`locales` 和 `SUPPORTED` 中注册。

## 项目结构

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

## 许可证

MIT
