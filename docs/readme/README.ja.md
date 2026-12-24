# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · **日本語** · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

多言語ドキュメントのためのデスクトップ Markdown ビューア/エディタです。  
Windows と Linux で動作します。

## 機能

### 編集と表示
- **プレビューモード** — Markdown を読み取り専用で表示
- **分割モード** — エディタとプレビューを並べて表示(ドラッグでサイズ変更)
- **エディタモード** — CodeMirror 6 ベースの Markdown エディタ
- **スクロール同期** — 分割モードでエディタとプレビューが連動してスクロール

### ファイル管理
- **開く/保存** — OS 標準のダイアログ、`Ctrl+O` / `Ctrl+S`
- **名前を付けて保存** — `Ctrl+Shift+S`
- **保存の確認** — 未保存のタブを閉じるときに 保存 / 保存しない / キャンセル を選択
- **外部変更の検出** — 他のプログラムが変更したファイルを上書きする前に確認
- **エンコーディングの維持** — UTF-8、UTF-16、CP949(EUC-KR)ファイルのエンコーディング、BOM、改行コードをそのまま保存
- **ドラッグ&ドロップ** — `.md`、`.markdown`、`.txt` ファイルをウィンドウにドロップして開く
- **ファイルエクスプローラー** — フォルダ内の Markdown・テキストファイルを閲覧
- **ファイルの関連付け** — `.md` / `.markdown` ファイルをダブルクリックするとアプリで開き、起動中の場合は既存のウィンドウを使用

### UI/UX
- **未保存の表示** — 未保存の変更があるタブに点を表示
- **セッションの復元** — 開いていたタブと未保存の編集内容を次回起動時に復元
- **ダーク/ライトテーマ** — アクティビティバーで切り替え
- **多言語 UI** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português(アクティビティバーで選択)

### Markdown レンダリング
- **多言語ドキュメント** — Noto Sans KR フォント、Unicode 全範囲に対応
- **シンタックスハイライト** — highlight.js により 100 以上の言語に対応、ダーク/ライトテーマに連動
- **コピーボタン** — コードブロックをクリップボードにコピー
- **タスクリスト** — `- [ ]` / `- [x]` を表示
- **アンカーリンク** — GitHub 形式の見出しアンカー、非ラテン文字の見出しにも対応
- **ドキュメントリンク** — `.md` / `.txt` への相対リンクはタブで開き、`guide.md#install` は見出しへ移動、Web リンクはブラウザで開く
- **ローカル画像** — 相対パスと絶対パスに対応
- **安全なプレビュー** — ドキュメントに埋め込まれたスクリプトを除去

## 技術スタック

| 役割 | ライブラリ |
|---|---|
| デスクトップフレームワーク | Electron 31 |
| バンドラー | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| スタイリング | Tailwind CSS 3 |
| Markdown 解析 | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| HTML サニタイズ | DOMPurify |
| コードエディタ | CodeMirror 6 (@uiw/react-codemirror) |
| シンタックスハイライト | highlight.js |
| テキストエンコーディング | iconv-lite |

## キーボードショートカット

| ショートカット | 動作 |
|---|---|
| `Ctrl + O` | ファイルを開く |
| `Ctrl + S` | 保存 |
| `Ctrl + Shift + S` | 名前を付けて保存 |
| `Ctrl + T` | 新しいタブ |
| `Ctrl + W` | 現在のタブを閉じる |
| `Ctrl + \` | ファイルエクスプローラーの表示切替 |

## ビルド成果物

| コマンド | 出力 | 説明 |
|---|---|---|
| `npm run build` | `out/` | electron-vite の中間ビルド |
| `npm run build:win` | `dist/` | Windows インストーラー(`.exe`) |
| `npm run build:linux` | `dist/` | Linux パッケージ(`.AppImage`) |

## はじめに

```bash
# 依存関係をインストール
npm install

# 開発モードで実行
npm run dev

# 本番ビルド(out/ ディレクトリ)
npm run build

# Windows インストーラーをビルド(dist/*.exe)
npm run build:win

# Linux パッケージをビルド(dist/*.AppImage)
npm run build:linux
```

## UI 言語の追加

`src/renderer/src/i18n/locales/` に `Locale` 型を実装した新しいファイルを作成します。

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

次に `i18n/index.tsx` の `LangCode`、`LANGUAGES`、`locales`、`SUPPORTED` に登録します。

## プロジェクト構成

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

## ライセンス

MIT
