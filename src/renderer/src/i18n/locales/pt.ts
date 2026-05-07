import type { Locale } from './ko'

const pt: Locale = {
  langName: 'Português',
  toolbar: {
    open: 'Abrir',
    folder: 'Pasta',
    save: 'Salvar',
    saveAs: 'Salvar como',
    preview: 'Pré-visualizar',
    split: 'Dividir',
    editor: 'Editor',
    noFile: 'Abra um arquivo para começar',
    lightMode: 'Tema claro',
    darkMode: 'Tema escuro',
    unsavedHint: 'Alterações não salvas',
    tooltipOpen: 'Abrir arquivo (Ctrl+O)',
    tooltipFolder: 'Abrir pasta',
    tooltipSave: 'Salvar (Ctrl+S)',
    tooltipSaveAs: 'Salvar como (Ctrl+Shift+S)',
    tooltipSidebar: 'Alternar barra lateral (Ctrl+\\)',
  },
  sidebar: {
    title: 'Explorador',
    noFiles: 'Nenhum arquivo .md encontrado',
    hint: 'Abra uma pasta para explorar arquivos',
    openFolder: '📁 Abrir pasta',
    close: 'Fechar barra lateral',
  },
  drop: {
    message: 'Solte o arquivo aqui para abrir',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Alterações não salvas',
    unsavedMessage: (name) => `"${name}" tem alterações não salvas.`,
    save: 'Salvar',
    dontSave: 'Não salvar',
    cancel: 'Cancelar',
  },
  code: {
    copy: 'Copiar',
    copied: 'Copiado!',
  },
  tabs: {
    newTab: 'Nova aba (Ctrl+T)',
    newDocument: 'Novo documento',
    close: 'Fechar aba (Ctrl+W)',
  },
}

export default pt
