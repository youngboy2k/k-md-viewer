# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · **Español** · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

Visor y editor de Markdown de escritorio para documentos multilingües.  
Funciona en Windows y Linux.

## Características

### Edición y visualización
- **Modo vista previa** — muestra el Markdown en modo de solo lectura
- **Modo dividido** — editor y vista previa en paralelo (arrastre para cambiar el tamaño)
- **Modo editor** — editor de Markdown basado en CodeMirror 6
- **Desplazamiento sincronizado** — el editor y la vista previa se desplazan juntos en el modo dividido
- **Zoom** — del 50 al 300 %, solo para el documento; se recuerda entre sesiones
- **Buscar en el documento** — busca en la vista previa y resalta todas las coincidencias
- **Esquema** — panel con todos los encabezados; el actual aparece resaltado
- **Atrás/Adelante** — vuelve a la posición anterior a seguir un enlace (también con los botones laterales del ratón)

### Gestión de archivos
- **Abrir/Guardar** — diálogos nativos, `Ctrl+O` / `Ctrl+S`
- **Guardar como** — `Ctrl+Shift+S`
- **Aviso de cambios sin guardar** — al cerrar una pestaña con cambios pregunta Guardar / No guardar / Cancelar
- **Detección de cambios externos** — pregunta antes de sobrescribir un archivo modificado por otro programa
- **Recarga automática** — los cambios de otros programas aparecen automáticamente, salvo en pestañas con cambios sin guardar
- **Codificación conservada** — los archivos UTF-8, UTF-16 y CP949 (EUC-KR) mantienen su codificación, BOM y saltos de línea
- **Arrastrar y soltar** — suelte un archivo `.md`, `.markdown` o `.txt` en la ventana para abrirlo
- **Explorador de archivos** — explore los archivos Markdown y de texto de una carpeta
- **Búsqueda en la carpeta** — busca en todos los documentos de una carpeta y salta a la línea encontrada
- **Archivos recientes** — vuelve a abrir uno de los últimos 10 archivos
- **Asociación de archivos** — al hacer doble clic en un archivo `.md` / `.markdown` se abre en la aplicación, en la ventana existente si ya está en ejecución
- **Impresión y PDF** — imprime o exporta solo el documento, en A4 y con fondo blanco

### UI/UX
- **Indicador de cambios** — las pestañas con cambios sin guardar se marcan con un punto
- **Menú de pestañas** — clic derecho en una pestaña para Cerrar, Cerrar las demás y Cerrar todas
- **Restauración de sesión** — las pestañas abiertas y los cambios sin guardar se recuperan en el siguiente inicio
- **Tema oscuro/claro** — se cambia en la barra de actividad
- **Interfaz multilingüe** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (selector en la barra de actividad)

### Renderizado de Markdown
- **Documentos multilingües** — fuente Noto Sans KR, rango Unicode completo
- **Resaltado de sintaxis** — highlight.js con más de 100 lenguajes, según el tema oscuro/claro
- **Botón de copiar** — copia un bloque de código al portapapeles
- **Diagramas Mermaid** — diagramas de flujo, de secuencia, de Gantt y más
- **Fórmulas** — fórmulas KaTeX con `$...$`, `$$...$$` y ```` ```math ````
- **Extensiones de GitHub** — alertas (`> [!NOTE]`), notas al pie y códigos `:emoji:`
- **Front matter** — el YAML al inicio del archivo se muestra como bloque plegado
- **Listas de tareas** — muestra `- [ ]` / `- [x]`
- **Enlaces de ancla** — anclas de encabezado al estilo de GitHub, también en alfabetos no latinos
- **Enlaces a documentos** — los enlaces relativos a archivos `.md` / `.txt` se abren en una pestaña y `guide.md#install` salta al encabezado; los enlaces web se abren en el navegador
- **Imágenes locales** — rutas relativas y absolutas
- **Vista previa segura** — se eliminan los scripts incrustados en los documentos

## Tecnologías

| Función | Biblioteca |
|---|---|
| Framework de escritorio | Electron 31 |
| Empaquetador | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Estilos | Tailwind CSS 3 |
| Análisis de Markdown | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| Saneamiento de HTML | DOMPurify |
| Editor de código | CodeMirror 6 (@uiw/react-codemirror) |
| Resaltado de sintaxis | highlight.js |
| Codificación de texto | iconv-lite |
| Diagramas | Mermaid |
| Fórmulas | KaTeX |

## Atajos de teclado

| Atajo | Acción |
|---|---|
| `Ctrl + O` | Abrir archivo |
| `Ctrl + S` | Guardar |
| `Ctrl + Shift + S` | Guardar como |
| `Ctrl + T` | Nueva pestaña |
| `Ctrl + W` | Cerrar la pestaña actual |
| `Ctrl + \` | Mostrar/ocultar el explorador de archivos |
| `Ctrl + F` | Buscar en el documento |
| `Ctrl + Shift + F` | Buscar en la carpeta |
| `Ctrl + Shift + O` | Mostrar/ocultar el esquema |
| `Alt + ←` / `Alt + →` | Atrás / adelante |
| `Ctrl + +` / `Ctrl + -` | Acercar / alejar |
| `Ctrl + 0` | Restablecer zoom |
| `Ctrl + P` | Imprimir |
| `Ctrl + Shift + P` | Guardar como PDF |

## Resultados de compilación

| Comando | Salida | Descripción |
|---|---|---|
| `npm run build` | `out/` | Compilación intermedia de electron-vite |
| `npm run build:win` | `dist/` | Instalador de Windows (`.exe`) |
| `npm run build:linux` | `dist/` | Paquete de Linux (`.AppImage`) |

## Primeros pasos

```bash
# Instalar las dependencias
npm install

# Ejecutar en modo de desarrollo
npm run dev

# Compilación de producción (directorio out/)
npm run build

# Compilar el instalador de Windows (dist/*.exe)
npm run build:win

# Compilar el paquete de Linux (dist/*.AppImage)
npm run build:linux
```

## Añadir un idioma a la interfaz

Cree en `src/renderer/src/i18n/locales/` un archivo nuevo que implemente el tipo `Locale`.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Después, regístrelo en `LangCode`, `LANGUAGES`, `locales` y `SUPPORTED` en `i18n/index.tsx`.

## Estructura del proyecto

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

## Licencia

MIT
