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
    ok: 'OK',
    overwrite: 'Sobrescrever',
    reload: 'Descartar as minhas e recarregar',
    closeAnyway: 'Fechar mesmo assim',
    errorTitle: 'Erro',
    openFailed: (name) => `Não foi possível abrir "${name}".`,
    saveFailed: (name) => `Não foi possível salvar "${name}".`,
    unsupportedEncoding: 'Codificação de caracteres não suportada ou não é um arquivo de texto.',
    conflictTitle: 'Arquivo alterado',
    conflictMessage: (name) => `"${name}" foi alterado por outro programa.`,
    convertedToUtf8: (name) => `"${name}" contém caracteres que o CP949 não consegue representar, por isso foi salvo como UTF-8.`,
    sessionLost: 'Não foi possível preservar seu trabalho para a próxima sessão. As alterações não salvas serão perdidas se você fechar agora.',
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
