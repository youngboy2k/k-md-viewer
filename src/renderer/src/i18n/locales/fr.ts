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
    ok: 'OK',
    overwrite: 'Écraser',
    reload: 'Abandonner mes modifications et recharger',
    closeAnyway: 'Fermer quand même',
    errorTitle: 'Erreur',
    openFailed: (name) => `Impossible d’ouvrir « ${name} ».`,
    saveFailed: (name) => `Impossible d’enregistrer « ${name} ».`,
    unsupportedEncoding: 'Encodage de caractères non pris en charge, ou fichier non textuel.',
    conflictTitle: 'Fichier modifié',
    conflictMessage: (name) => `« ${name} » a été modifié par un autre programme.`,
    convertedToUtf8: (name) => `« ${name} » contient des caractères que CP949 ne peut pas représenter ; il a été enregistré en UTF-8.`,
    sessionLost: 'Votre travail n’a pas pu être conservé pour la prochaine session. Si vous fermez maintenant, les modifications non enregistrées seront perdues.',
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
