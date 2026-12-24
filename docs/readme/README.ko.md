# K-MD Viewer

**한국어** · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

다국어 문서를 위한 데스크톱 마크다운 뷰어/에디터입니다.  
Windows와 Linux에서 실행됩니다.

## 기능

### 편집 및 보기
- **미리보기 모드** — 마크다운을 읽기 전용으로 표시
- **분할 모드** — 에디터와 미리보기를 나란히 표시 (드래그로 크기 조절)
- **에디터 모드** — CodeMirror 6 기반 마크다운 에디터
- **스크롤 동기화** — 분할 모드에서 에디터와 미리보기가 함께 스크롤
- **확대/축소** — 문서만 50~300%로 조절하며 다음 실행 때도 배율 유지
- **문서 내 검색** — 미리보기에서 검색하고 일치하는 곳을 모두 강조
- **목차** — 모든 제목을 패널에 표시하고 현재 위치의 제목을 강조
- **뒤로/앞으로** — 링크를 따라가기 전 위치로 이동 (마우스 옆 버튼도 지원)

### 파일 관리
- **열기/저장** — 시스템 기본 대화상자, `Ctrl+O` / `Ctrl+S`
- **다른 이름으로 저장** — `Ctrl+Shift+S`
- **저장 확인** — 저장하지 않은 탭을 닫을 때 저장 / 저장 안 함 / 취소를 선택
- **외부 변경 감지** — 다른 프로그램이 바꾼 파일을 덮어쓰기 전에 확인
- **자동 새로고침** — 다른 프로그램에서 바꾼 내용을 자동으로 반영 (저장하지 않은 편집이 있는 탭은 제외)
- **인코딩 유지** — UTF-8, UTF-16, CP949(EUC-KR) 파일의 인코딩, BOM, 줄바꿈 형식을 그대로 저장
- **드래그 앤 드롭** — `.md`, `.markdown`, `.txt` 파일을 창에 끌어다 놓아 열기
- **파일 탐색기** — 폴더 안의 마크다운·텍스트 파일 탐색
- **폴더 검색** — 폴더 안의 모든 문서를 검색하고 해당 줄로 이동
- **최근 파일** — 최근에 연 파일 10개를 다시 열기
- **파일 연결** — `.md` / `.markdown` 파일을 더블클릭하면 앱에서 열리며, 이미 실행 중이면 기존 창 사용
- **인쇄 및 PDF** — 흰 배경의 문서만 A4로 인쇄하거나 PDF로 저장

### UI/UX
- **미저장 표시** — 저장하지 않은 변경사항이 있는 탭에 점 표시
- **탭 메뉴** — 탭을 우클릭해 닫기, 다른 탭 닫기, 모두 닫기
- **세션 복원** — 열어 둔 탭과 저장하지 않은 편집 내용을 다음 실행 때 복원
- **다크/라이트 테마** — 액티비티 바에서 전환
- **다국어 UI** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (액티비티 바에서 선택)

### 마크다운 렌더링
- **다국어 문서** — Noto Sans KR 글꼴, 유니코드 전체 범위 지원
- **구문 강조** — highlight.js로 100개 이상의 언어 지원, 다크/라이트 테마에 맞춰 전환
- **복사 버튼** — 코드 블록을 클립보드로 복사
- **Mermaid 다이어그램** — 흐름도, 시퀀스 다이어그램, 간트 차트 등
- **수식** — `$...$`, `$$...$$`, ```` ```math ```` 형식의 KaTeX 수식
- **GitHub 확장 문법** — 알림 상자(`> [!NOTE]`), 각주, `:emoji:` 코드
- **머리말(front matter)** — 파일 맨 앞의 YAML을 접힌 상자로 표시
- **작업 목록** — `- [ ]` / `- [x]` 표시
- **앵커 링크** — GitHub 방식의 제목 앵커, 한글 등 비라틴 문자 제목 지원
- **문서 링크** — `.md` / `.txt` 상대 경로 링크는 탭에서 열리고 `guide.md#install`은 해당 제목으로 이동하며, 웹 링크는 브라우저에서 열림
- **로컬 이미지** — 상대 경로와 절대 경로 지원
- **안전한 미리보기** — 문서에 포함된 스크립트 제거

## 기술 스택

| 역할 | 라이브러리 |
|---|---|
| 데스크톱 프레임워크 | Electron 31 |
| 번들러 | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| 스타일링 | Tailwind CSS 3 |
| 마크다운 파싱 | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| HTML 정화 | DOMPurify |
| 코드 에디터 | CodeMirror 6 (@uiw/react-codemirror) |
| 구문 강조 | highlight.js |
| 텍스트 인코딩 | iconv-lite |
| 다이어그램 | Mermaid |
| 수식 | KaTeX |

## 단축키

| 단축키 | 동작 |
|---|---|
| `Ctrl + O` | 파일 열기 |
| `Ctrl + S` | 저장 |
| `Ctrl + Shift + S` | 다른 이름으로 저장 |
| `Ctrl + T` | 새 탭 |
| `Ctrl + W` | 현재 탭 닫기 |
| `Ctrl + \` | 파일 탐색기 표시/숨기기 |
| `Ctrl + F` | 문서에서 찾기 |
| `Ctrl + Shift + F` | 폴더에서 검색 |
| `Ctrl + Shift + O` | 목차 표시/숨기기 |
| `Alt + ←` / `Alt + →` | 뒤로 / 앞으로 |
| `Ctrl + +` / `Ctrl + -` | 확대 / 축소 |
| `Ctrl + 0` | 원래 크기로 |
| `Ctrl + P` | 인쇄 |
| `Ctrl + Shift + P` | PDF로 저장 |

## 빌드 결과물

| 명령 | 출력 | 설명 |
|---|---|---|
| `npm run build` | `out/` | electron-vite 중간 빌드 |
| `npm run build:win` | `dist/` | Windows 설치 파일 (`.exe`) |
| `npm run build:linux` | `dist/` | Linux 패키지 (`.AppImage`) |

## 시작하기

```bash
# 의존성 설치
npm install

# 개발 모드 실행
npm run dev

# 프로덕션 빌드 (out/ 폴더)
npm run build

# Windows 설치 파일 빌드 (dist/*.exe)
npm run build:win

# Linux 패키지 빌드 (dist/*.AppImage)
npm run build:linux
```

## UI 언어 추가

`src/renderer/src/i18n/locales/`에 `Locale` 타입을 구현한 새 파일을 만듭니다.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

그다음 `i18n/index.tsx`의 `LangCode`, `LANGUAGES`, `locales`, `SUPPORTED`에 등록합니다.

## 프로젝트 구조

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

## 라이선스

MIT
