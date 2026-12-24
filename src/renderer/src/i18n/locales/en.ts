import type { Locale } from './ko'

const en: Locale = {
  langName: 'English',
  toolbar: {
    open: 'Open',
    folder: 'Folder',
    save: 'Save',
    saveAs: 'Save As',
    preview: 'Preview',
    split: 'Split',
    editor: 'Editor',
    noFile: 'Open a file to get started',
    lightMode: 'Light theme',
    darkMode: 'Dark theme',
    unsavedHint: 'Unsaved changes',
    tooltipOpen: 'Open file (Ctrl+O)',
    tooltipFolder: 'Open folder',
    tooltipSave: 'Save (Ctrl+S)',
    tooltipSaveAs: 'Save As (Ctrl+Shift+S)',
    tooltipSidebar: 'Toggle sidebar (Ctrl+\\)',
  },
  sidebar: {
    title: 'Explorer',
    noFiles: 'No .md files found',
    hint: 'Open a folder to browse files',
    openFolder: '📁 Open Folder',
    close: 'Close sidebar',
  },
  drop: {
    message: 'Drop file here to open',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Unsaved Changes',
    unsavedMessage: (name) => `"${name}" has unsaved changes.`,
    save: 'Save',
    dontSave: "Don't Save",
    cancel: 'Cancel',
    ok: 'OK',
    overwrite: 'Overwrite',
    reload: 'Discard Mine and Reload',
    closeAnyway: 'Close Anyway',
    errorTitle: 'Error',
    openFailed: (name) => `Could not open "${name}".`,
    saveFailed: (name) => `Could not save "${name}".`,
    unsupportedEncoding: 'Unsupported character encoding, or not a text file.',
    conflictTitle: 'File Changed',
    conflictMessage: (name) => `"${name}" was changed by another program.`,
    convertedToUtf8: (name) => `"${name}" contains characters that CP949 cannot represent, so it was saved as UTF-8.`,
    sessionLost: 'Your work could not be kept for the next session. Unsaved changes will be lost if you close now.',
  },
  code: {
    copy: 'Copy',
    copied: 'Copied!',
  },
  tabs: {
    newTab: 'New Tab (Ctrl+T)',
    newDocument: 'New Document',
    close: 'Close Tab (Ctrl+W)',
  },
}

export default en
