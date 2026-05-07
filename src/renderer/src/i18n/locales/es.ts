import type { Locale } from './ko'

const es: Locale = {
  langName: 'Español',
  toolbar: {
    open: 'Abrir',
    folder: 'Carpeta',
    save: 'Guardar',
    saveAs: 'Guardar como',
    preview: 'Vista previa',
    split: 'Dividir',
    editor: 'Editor',
    noFile: 'Abre un archivo para comenzar',
    lightMode: 'Tema claro',
    darkMode: 'Tema oscuro',
    unsavedHint: 'Cambios sin guardar',
    tooltipOpen: 'Abrir archivo (Ctrl+O)',
    tooltipFolder: 'Abrir carpeta',
    tooltipSave: 'Guardar (Ctrl+S)',
    tooltipSaveAs: 'Guardar como (Ctrl+Shift+S)',
    tooltipSidebar: 'Alternar barra lateral (Ctrl+\\)',
  },
  sidebar: {
    title: 'Explorador',
    noFiles: 'No se encontraron archivos .md',
    hint: 'Abre una carpeta para explorar archivos',
    openFolder: '📁 Abrir carpeta',
    close: 'Cerrar barra lateral',
  },
  drop: {
    message: 'Suelta el archivo aquí para abrirlo',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Cambios sin guardar',
    unsavedMessage: (name) => `"${name}" tiene cambios sin guardar.`,
    save: 'Guardar',
    dontSave: 'No guardar',
    cancel: 'Cancelar',
  },
  code: {
    copy: 'Copiar',
    copied: '¡Copiado!',
  },
  tabs: {
    newTab: 'Nueva pestaña (Ctrl+T)',
    newDocument: 'Nuevo documento',
    close: 'Cerrar pestaña (Ctrl+W)',
  },
}

export default es
