# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · **Deutsch** · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

Ein Desktop-Markdown-Viewer und -Editor für mehrsprachige Dokumente.  
Läuft unter Windows und Linux.

## Funktionen

### Bearbeiten und Anzeigen
- **Vorschaumodus** — zeigt Markdown schreibgeschützt an
- **Geteilter Modus** — Editor und Vorschau nebeneinander (Größe durch Ziehen anpassbar)
- **Editormodus** — Markdown-Editor auf Basis von CodeMirror 6
- **Synchrones Scrollen** — Editor und Vorschau scrollen im geteilten Modus gemeinsam
- **Zoom** — 50–300 %, nur für das Dokument; bleibt beim nächsten Start erhalten
- **Suche im Dokument** — durchsucht die Vorschau und hebt alle Treffer hervor
- **Gliederung** — Bereich mit allen Überschriften, die aktuelle ist hervorgehoben
- **Zurück/Vorwärts** — zurück zur Position vor dem Folgen eines Links (auch mit den seitlichen Maustasten)

### Dateiverwaltung
- **Öffnen/Speichern** — native Dialoge, `Ctrl+O` / `Ctrl+S`
- **Speichern unter** — `Ctrl+Shift+S`
- **Hinweis auf ungespeicherte Änderungen** — beim Schließen eines Tabs mit Änderungen: Speichern / Nicht speichern / Abbrechen
- **Erkennung externer Änderungen** — fragt nach, bevor eine von einem anderen Programm geänderte Datei überschrieben wird
- **Automatisches Neuladen** — Änderungen anderer Programme erscheinen automatisch, außer in Tabs mit ungespeicherten Änderungen
- **Kodierung bleibt erhalten** — UTF-8-, UTF-16- und CP949-Dateien (EUC-KR) behalten Kodierung, BOM und Zeilenenden
- **Drag-and-drop** — eine `.md`-, `.markdown`- oder `.txt`-Datei zum Öffnen in das Fenster ziehen
- **Datei-Explorer** — Markdown- und Textdateien eines Ordners durchsuchen
- **Ordnersuche** — durchsucht alle Dokumente eines Ordners und springt zur gefundenen Zeile
- **Zuletzt geöffnet** — eine der letzten 10 Dateien erneut öffnen
- **Dateizuordnung** — ein Doppelklick auf eine `.md`- / `.markdown`-Datei öffnet sie in der App, bei laufender App im vorhandenen Fenster
- **Drucken und PDF** — druckt oder exportiert nur das Dokument, in A4 auf weißem Hintergrund

### UI/UX
- **Änderungsanzeige** — Tabs mit ungespeicherten Änderungen sind mit einem Punkt markiert
- **Tab-Menü** — Rechtsklick auf einen Tab: Schließen, Andere schließen, Alle schließen
- **Sitzungswiederherstellung** — offene Tabs und ungespeicherte Änderungen werden beim nächsten Start wiederhergestellt
- **Dunkles/helles Design** — Umschalten in der Aktivitätsleiste
- **Mehrsprachige Oberfläche** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (Auswahl in der Aktivitätsleiste)

### Markdown-Darstellung
- **Mehrsprachige Dokumente** — Schriftart Noto Sans KR, vollständiger Unicode-Bereich
- **Syntaxhervorhebung** — highlight.js mit über 100 Sprachen, passend zum dunklen/hellen Design
- **Kopierschaltfläche** — kopiert einen Codeblock in die Zwischenablage
- **Mermaid-Diagramme** — Flussdiagramme, Sequenzdiagramme, Gantt-Diagramme und mehr
- **Formeln** — KaTeX-Formeln mit `$...$`, `$$...$$` und ```` ```math ````
- **GitHub-Erweiterungen** — Hinweise (`> [!NOTE]`), Fußnoten und `:emoji:`-Codes
- **Front Matter** — YAML am Dateianfang wird als eingeklappter Block angezeigt
- **Aufgabenlisten** — stellt `- [ ]` / `- [x]` dar
- **Ankerlinks** — Überschriftenanker im GitHub-Stil, auch für nicht lateinische Überschriften
- **Dokumentlinks** — relative Links zu `.md`- / `.txt`-Dateien öffnen sich in einem Tab, `guide.md#install` springt zur Überschrift; Weblinks öffnen sich im Browser
- **Lokale Bilder** — relative und absolute Pfade
- **Sichere Vorschau** — in Dokumente eingebettete Skripte werden entfernt

## Technologien

| Aufgabe | Bibliothek |
|---|---|
| Desktop-Framework | Electron 31 |
| Bundler | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS 3 |
| Markdown-Parsing | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| HTML-Bereinigung | DOMPurify |
| Code-Editor | CodeMirror 6 (@uiw/react-codemirror) |
| Syntaxhervorhebung | highlight.js |
| Textkodierung | iconv-lite |
| Diagramme | Mermaid |
| Formeln | KaTeX |

## Tastenkürzel

| Tastenkürzel | Aktion |
|---|---|
| `Ctrl + O` | Datei öffnen |
| `Ctrl + S` | Speichern |
| `Ctrl + Shift + S` | Speichern unter |
| `Ctrl + T` | Neuer Tab |
| `Ctrl + W` | Aktuellen Tab schließen |
| `Ctrl + \` | Datei-Explorer ein-/ausblenden |
| `Ctrl + F` | Im Dokument suchen |
| `Ctrl + Shift + F` | Im Ordner suchen |
| `Ctrl + Shift + O` | Gliederung ein-/ausblenden |
| `Alt + ←` / `Alt + →` | Zurück / vorwärts |
| `Ctrl + +` / `Ctrl + -` | Vergrößern / verkleinern |
| `Ctrl + 0` | Zoom zurücksetzen |
| `Ctrl + P` | Drucken |
| `Ctrl + Shift + P` | Als PDF speichern |

## Build-Ausgabe

| Befehl | Ausgabe | Beschreibung |
|---|---|---|
| `npm run build` | `out/` | Zwischen-Build von electron-vite |
| `npm run build:win` | `dist/` | Windows-Installationsprogramm (`.exe`) |
| `npm run build:linux` | `dist/` | Linux-Paket (`.AppImage`) |

## Erste Schritte

```bash
# Abhängigkeiten installieren
npm install

# Im Entwicklungsmodus starten
npm run dev

# Produktions-Build (Verzeichnis out/)
npm run build

# Windows-Installationsprogramm erstellen (dist/*.exe)
npm run build:win

# Linux-Paket erstellen (dist/*.AppImage)
npm run build:linux
```

## Eine Oberflächensprache hinzufügen

Erstellen Sie in `src/renderer/src/i18n/locales/` eine neue Datei, die den Typ `Locale` implementiert.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Registrieren Sie sie anschließend in `LangCode`, `LANGUAGES`, `locales` und `SUPPORTED` in `i18n/index.tsx`.

## Projektstruktur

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

## Lizenz

MIT
