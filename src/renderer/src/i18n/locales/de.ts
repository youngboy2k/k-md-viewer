import type { Locale } from './ko'

const de: Locale = {
  langName: 'Deutsch',
  toolbar: {
    open: 'Öffnen',
    folder: 'Ordner',
    save: 'Speichern',
    saveAs: 'Speichern unter',
    preview: 'Vorschau',
    split: 'Teilen',
    editor: 'Editor',
    noFile: 'Datei öffnen zum Starten',
    lightMode: 'Helles Theme',
    darkMode: 'Dunkles Theme',
    unsavedHint: 'Nicht gespeicherte Änderungen',
    tooltipOpen: 'Datei öffnen (Ctrl+O)',
    tooltipFolder: 'Ordner öffnen',
    tooltipSave: 'Speichern (Ctrl+S)',
    tooltipSaveAs: 'Speichern unter (Ctrl+Shift+S)',
    tooltipSidebar: 'Seitenleiste umschalten (Ctrl+\\)',
  },
  sidebar: {
    title: 'Explorer',
    noFiles: 'Keine .md-Dateien gefunden',
    hint: 'Ordner öffnen zum Durchsuchen',
    openFolder: '📁 Ordner öffnen',
    close: 'Seitenleiste schließen',
  },
  drop: {
    message: 'Datei hier ablegen zum Öffnen',
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Nicht gespeicherte Änderungen',
    unsavedMessage: (name) => `„${name}" hat nicht gespeicherte Änderungen.`,
    save: 'Speichern',
    dontSave: 'Nicht speichern',
    cancel: 'Abbrechen',
    ok: 'OK',
    overwrite: 'Überschreiben',
    reload: 'Meine verwerfen und neu laden',
    closeAnyway: 'Trotzdem schließen',
    errorTitle: 'Fehler',
    openFailed: (name) => `"${name}" konnte nicht geöffnet werden.`,
    saveFailed: (name) => `"${name}" konnte nicht gespeichert werden.`,
    unsupportedEncoding: 'Nicht unterstützte Zeichenkodierung oder keine Textdatei.',
    conflictTitle: 'Datei geändert',
    conflictMessage: (name) => `"${name}" wurde von einem anderen Programm geändert.`,
    convertedToUtf8: (name) => `"${name}" enthält Zeichen, die CP949 nicht darstellen kann, und wurde daher als UTF-8 gespeichert.`,
    sessionLost: 'Ihre Arbeit konnte nicht für die nächste Sitzung gesichert werden. Beim Schließen gehen nicht gespeicherte Änderungen verloren.',
  },
  code: {
    copy: 'Kopieren',
    copied: 'Kopiert!',
  },
  tabs: {
    newTab: 'Neuer Tab (Ctrl+T)',
    newDocument: 'Neues Dokument',
    close: 'Tab schließen (Ctrl+W)',
  },
}

export default de
