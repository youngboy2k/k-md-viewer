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
- **Zoom** — de 50 a 300%, somente para o documento; mantido entre sessões
- **Localizar no documento** — pesquisa na visualização e destaca todas as ocorrências
- **Estrutura** — painel com todos os títulos, com o título atual em destaque
- **Voltar/Avançar** — retorna à posição anterior a seguir um link (também com os botões laterais do mouse)

### Gerenciamento de arquivos
- **Abrir/Salvar** — caixas de diálogo nativas, `Ctrl+O` / `Ctrl+S`
- **Salvar como** — `Ctrl+Shift+S`
- **Aviso de alterações não salvas** — ao fechar uma aba alterada, pergunta Salvar / Não salvar / Cancelar
- **Detecção de alterações externas** — pergunta antes de sobrescrever um arquivo alterado por outro programa
- **Recarregamento automático** — alterações de outros programas aparecem automaticamente, exceto em abas com edições não salvas
- **Codificação preservada** — arquivos UTF-8, UTF-16 e CP949 (EUC-KR) mantêm a codificação, o BOM e as quebras de linha
- **Arrastar e soltar** — solte um arquivo `.md`, `.markdown` ou `.txt` na janela para abri-lo
- **Explorador de arquivos** — navegue pelos arquivos Markdown e de texto de uma pasta
- **Pesquisa na pasta** — pesquisa em todos os documentos de uma pasta e vai até a linha encontrada
- **Arquivos recentes** — reabre um dos últimos 10 arquivos
- **Associação de arquivos** — um clique duplo em um arquivo `.md` / `.markdown` o abre no aplicativo, na janela existente se ele já estiver em execução
- **Impressão e PDF** — imprime ou exporta somente o documento, em A4 com fundo branco

### UI/UX
- **Indicador de alterações** — abas com alterações não salvas são marcadas com um ponto
- **Menu de abas** — clique com o botão direito em uma aba para Fechar, Fechar as outras e Fechar todas
- **Restauração de sessão** — as abas abertas e as edições não salvas são restauradas na próxima inicialização
- **Tema escuro/claro** — alternado na barra de atividades
- **Interface multilíngue** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (seletor na barra de atividades)

### Renderização de Markdown
- **Documentos multilíngues** — fonte Noto Sans KR, faixa Unicode completa
- **Realce de sintaxe** — highlight.js com mais de 100 linguagens, conforme o tema escuro/claro
- **Botão de copiar** — copia um bloco de código para a área de transferência
- **Diagramas Mermaid** — fluxogramas, diagramas de sequência, gráficos de Gantt e outros
- **Fórmulas** — fórmulas KaTeX com `$...$`, `$$...$$` e ```` ```math ````
- **Extensões do GitHub** — alertas (`> [!NOTE]`), notas de rodapé e códigos `:emoji:`
- **Front matter** — o YAML no início do arquivo é exibido como um bloco recolhido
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
| Diagramas | Mermaid |
| Fórmulas | KaTeX |

## Atalhos de teclado

| Atalho | Ação |
|---|---|
| `Ctrl + O` | Abrir arquivo |
| `Ctrl + S` | Salvar |
| `Ctrl + Shift + S` | Salvar como |
| `Ctrl + T` | Nova aba |
| `Ctrl + W` | Fechar a aba atual |
| `Ctrl + \` | Mostrar/ocultar o explorador de arquivos |
| `Ctrl + F` | Localizar no documento |
| `Ctrl + Shift + F` | Pesquisar na pasta |
| `Ctrl + Shift + O` | Mostrar/ocultar a estrutura |
| `Alt + ←` / `Alt + →` | Voltar / avançar |
| `Ctrl + +` / `Ctrl + -` | Ampliar / reduzir |
| `Ctrl + 0` | Redefinir zoom |
| `Ctrl + P` | Imprimir |
| `Ctrl + Shift + P` | Salvar como PDF |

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

## Licença

MIT
