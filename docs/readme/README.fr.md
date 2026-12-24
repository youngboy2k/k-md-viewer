# K-MD Viewer

[한국어](README.ko.md) · [English](../../README.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Español](README.es.md) · [Deutsch](README.de.md) · **Français** · [العربية](README.ar.md) · [Русский](README.ru.md) · [Português](README.pt.md)

Une visionneuse et un éditeur Markdown de bureau pour les documents multilingues.  
Fonctionne sous Windows et Linux.

## Fonctionnalités

### Édition et affichage
- **Mode aperçu** — affiche le Markdown en lecture seule
- **Mode divisé** — éditeur et aperçu côte à côte (glisser pour redimensionner)
- **Mode éditeur** — éditeur Markdown basé sur CodeMirror 6
- **Défilement synchronisé** — l’éditeur et l’aperçu défilent ensemble en mode divisé

### Gestion des fichiers
- **Ouvrir/Enregistrer** — boîtes de dialogue natives, `Ctrl+O` / `Ctrl+S`
- **Enregistrer sous** — `Ctrl+Shift+S`
- **Avertissement avant fermeture** — à la fermeture d’un onglet modifié : Enregistrer / Ne pas enregistrer / Annuler
- **Détection des modifications externes** — demande confirmation avant d’écraser un fichier modifié par un autre programme
- **Encodage conservé** — les fichiers UTF-8, UTF-16 et CP949 (EUC-KR) gardent leur encodage, leur BOM et leurs fins de ligne
- **Glisser-déposer** — déposez un fichier `.md`, `.markdown` ou `.txt` dans la fenêtre pour l’ouvrir
- **Explorateur de fichiers** — parcourez les fichiers Markdown et texte d’un dossier
- **Association de fichiers** — un double-clic sur un fichier `.md` / `.markdown` l’ouvre dans l’application, dans la fenêtre existante si elle est déjà lancée

### UI/UX
- **Indicateur de modification** — les onglets non enregistrés sont signalés par un point
- **Restauration de session** — les onglets ouverts et les modifications non enregistrées sont restaurés au prochain lancement
- **Thème sombre/clair** — à changer dans la barre d’activité
- **Interface multilingue** — 한국어 · English · 日本語 · 中文 · Español · Deutsch · Français · العربية · Русский · Português (sélecteur dans la barre d’activité)

### Rendu Markdown
- **Documents multilingues** — police Noto Sans KR, plage Unicode complète
- **Coloration syntaxique** — highlight.js avec plus de 100 langages, selon le thème sombre/clair
- **Bouton de copie** — copie un bloc de code dans le presse-papiers
- **Listes de tâches** — affiche `- [ ]` / `- [x]`
- **Liens d’ancrage** — ancres de titres à la manière de GitHub, y compris pour les écritures non latines
- **Liens vers des documents** — les liens relatifs vers des fichiers `.md` / `.txt` s’ouvrent dans un onglet et `guide.md#install` mène au titre ; les liens web s’ouvrent dans le navigateur
- **Images locales** — chemins relatifs et absolus
- **Aperçu sécurisé** — les scripts intégrés aux documents sont supprimés

## Technologies

| Rôle | Bibliothèque |
|---|---|
| Framework de bureau | Electron 31 |
| Bundler | electron-vite + Vite 5 |
| UI | React 18 + TypeScript |
| Styles | Tailwind CSS 3 |
| Analyse Markdown | markdown-it + markdown-it-anchor + markdown-it-task-lists |
| Nettoyage HTML | DOMPurify |
| Éditeur de code | CodeMirror 6 (@uiw/react-codemirror) |
| Coloration syntaxique | highlight.js |
| Encodage du texte | iconv-lite |

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `Ctrl + O` | Ouvrir un fichier |
| `Ctrl + S` | Enregistrer |
| `Ctrl + Shift + S` | Enregistrer sous |
| `Ctrl + T` | Nouvel onglet |
| `Ctrl + W` | Fermer l’onglet actif |
| `Ctrl + \` | Afficher/masquer l’explorateur de fichiers |

## Résultats de compilation

| Commande | Sortie | Description |
|---|---|---|
| `npm run build` | `out/` | Compilation intermédiaire electron-vite |
| `npm run build:win` | `dist/` | Programme d’installation Windows (`.exe`) |
| `npm run build:linux` | `dist/` | Paquet Linux (`.AppImage`) |

## Démarrage

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Compilation de production (répertoire out/)
npm run build

# Créer le programme d’installation Windows (dist/*.exe)
npm run build:win

# Créer le paquet Linux (dist/*.AppImage)
npm run build:linux
```

## Ajouter une langue à l’interface

Créez dans `src/renderer/src/i18n/locales/` un nouveau fichier qui implémente le type `Locale`.

```typescript
// locales/it.ts
import type { Locale } from './ko'
const it: Locale = { langName: 'Italiano', ... }
export default it
```

Enregistrez-le ensuite dans `LangCode`, `LANGUAGES`, `locales` et `SUPPORTED` dans `i18n/index.tsx`.

## Structure du projet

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

## Licence

MIT
