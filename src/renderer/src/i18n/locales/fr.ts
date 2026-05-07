import type { Locale } from './ko'

const fr: Locale = {
  langName: 'Français',
  toolbar: {
    open: 'Ouvrir',
    folder: 'Dossier',
    save: 'Enregistrer',
    saveAs: 'Enregistrer sous',
    preview: 'Aperçu',
    split: 'Diviser',
    editor: 'Éditeur',
    noFile: 'Ouvrir un fichier pour commencer',
    lightMode: 'Thème clair',
    darkMode: 'Thème sombre',
    unsavedHint: 'Modifications non enregistrées',
    tooltipOpen: 'Ouvrir un fichier (Ctrl+O)',
    tooltipFolder: 'Ouvrir un dossier',
    tooltipSave: 'Enregistrer (Ctrl+S)',
    tooltipSaveAs: 'Enregistrer sous (Ctrl+Shift+S)',
    tooltipSidebar: 'Basculer la barre latérale (Ctrl+\\)',
  },
  sidebar: {
    title: 'Explorateur',
    noFiles: 'Aucun fichier .md trouvé',
    hint: 'Ouvrir un dossier pour parcourir les fichiers',
    openFolder: '📁 Ouvrir un dossier',
    close: 'Fermer la barre latérale',
  },
  drop: {
    message: "Déposer le fichier ici pour l'ouvrir",
    accepts: '.md · .markdown · .txt',
  },
  dialog: {
    unsavedTitle: 'Modifications non enregistrées',
    unsavedMessage: (name) => `« ${name} » a des modifications non enregistrées.`,
    save: 'Enregistrer',
    dontSave: 'Ne pas enregistrer',
    cancel: 'Annuler',
  },
  code: {
    copy: 'Copier',
    copied: 'Copié !',
  },
  tabs: {
    newTab: 'Nouvel onglet (Ctrl+T)',
    newDocument: 'Nouveau document',
    close: "Fermer l'onglet (Ctrl+W)",
  },
}

export default fr
