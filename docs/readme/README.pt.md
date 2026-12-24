# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · **Português**

Um visualizador e editor de Markdown para desktop, voltado a documentos multilíngues.  
Funciona no Windows e no Linux.

## Recursos

### Edição e visualização
- **Modo de visualização** — exibe o Markdown somente para leitura
- **Modo dividido** — editor e visualização lado a lado (arraste para redimensionar)
- **Modo editor** — editor de Markdown baseado no CodeMirror 6
- **Rolagem sincronizada** — o editor e a visualização rolam juntos no modo dividido

### Gerenciamento de arquivos
- **Abrir/Salvar** — caixas de diálogo nativas, `Ctrl+O` / `Ctrl+S`
- **Salvar como** — `Ctrl+Shift+S`
- **Aviso de alterações não salvas** — ao fechar uma aba alterada, pergunta Salvar / Não salvar / Cancelar
- **Detecção de alterações externas** — pergunta antes de sobrescrever um arquivo alterado por outro programa
- **Codificação preservada** — arquivos UTF-8, UTF-16 e CP949 (EUC-KR) mantêm a codificação, o BOM e as quebras de linha
- **Arrastar e soltar** — solte um arquivo `.md`, `.markdown` ou `.txt` na janela para abri-lo
- **Explorador de arquivos** — navegue pelos arquivos Markdown e de texto de uma pasta
- **Associação de arquivos** — um clique duplo em um arquivo `.md` / `.markdown` o abre no aplicativo, na janela existente se ele já estiver em execução

### UI/UX
- **Indicador de alterações** — abas com alterações não salvas são marcadas com um ponto
- **Restauração de sessão** — as abas abertas e as edições não salvas são restauradas na próxima inicialização
- **Tema escuro/claro** — alternado na barra de atividades
- **Interface multilíngue** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (seletor na barra de atividades)

### Renderização de Markdown
- **Documentos multilíngues** — fonte Noto Sans KR, faixa Unicode completa
- **Realce de sintaxe** — highlight.js com mais de 100 linguagens, conforme o tema escuro/claro
- **Botão de copiar** — copia um bloco de código para a área de transferência
- **Listas de tarefas** — exibe `- [ ]` / `- [x]`
- **Links de âncora** — âncoras de título no estilo do GitHub, inclusive para títulos não latinos
- **Links para documentos** — links relativos para arquivos `.md` / `.txt` abrem em uma aba e `guide.md#install` vai até o título; links da web abrem no navegador
- **Imagens locais** — caminhos relativos e absolutos
- **Visualização segura** — scripts incorporados aos documentos são removidos

## Tecnologias

| Função | Biblioteca |
|---|---|
| Framework de desktop | Electron 31 |
| Empacotador | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Estilos | Tailwind CSS 3 |
| Análise de Markdown | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| Sanitização de HTML | DOMPurify |
| Editor de código | CodeMirror 6 (@uiw/react-codemirror) |
| Realce de sintaxe | highlight.js |
| Codificação de texto | iconv-lite |

## Atalhos de teclado

| Atalho | Ação |
|---|---|
| `Ctrl + O` | Abrir arquivo |
| `Ctrl + S` | Salvar |
| `Ctrl + Shift + S` | Salvar como |
| `Ctrl + T` | Nova aba |
| `Ctrl + W` | Fechar a aba atual |
| `Ctrl + \` | Mostrar/ocultar o explorador de arquivos |

## Resultados da compilação

| Comando | Saída | Descrição |
|---|---|---|
| `npm run build` | `out/` | Compilação intermediária do electron-vite |
| `npm run build:win` | `dist/` | Instalador do Windows (`.exe`) |
| `npm run build:linux` | `dist/` | Pacote do Linux (`.AppImage`) |

## Primeiros passos

```bash
# Instalar as dependências
npm install

# Executar em modo de desenvolvimento
npm run dev

# Compilação de produção (diretório out/)
npm run build

# Compilar o instalador do Windows (dist/*.exe)
npm run build:win

# Compilar o pacote do Linux (dist/*.AppImage)
npm run build:linux
```

## Adicionar um idioma à interface

Crie em `src/renderer/src/i18n/locales/` um novo arquivo que implemente o tipo `Locale`.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Em seguida, registre-o em `LangCode`, `LANGUAGES`, `locales` e `SUPPORTED` em `i18n/index.tsx`.

## Estrutura do projeto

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

## Licença

MIT
