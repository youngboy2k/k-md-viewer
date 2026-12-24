import { ElectronAPI } from '@electron-toolkit/preload'

export interface TextFile {
  filePath: string
  content: string
  mtimeMs: number
}

export interface SaveFileRequest {
  /** null shows the Save As dialog */
  filePath: string | null
  /** File whose encoding and line endings are kept */
  sourcePath: string | null
  content: string
  /** mtime when the app last read or wrote the file; null = unknown */
  expectedMtime: number | null
  /** Overwrite even if the file changed on disk */
  force: boolean
}

export type SaveFileResult =
  | { status: 'saved'; filePath: string; mtimeMs: number; convertedToUtf8: boolean }
  | { status: 'conflict' }
  | { status: 'canceled' }

export interface ConfirmOptions {
  title: string
  message: string
  detail?: string
  /** The last button is also the result when the dialog is dismissed */
  buttons: string[]
  type?: 'question' | 'warning' | 'error' | 'info'
  defaultId?: number
}

export interface SearchResult {
  /** line is 0-based */
  matches: { filePath: string; line: number; text: string }[]
  /** true if there were more matches than returned */
  limited: boolean
}

export interface MenuItem {
  /** "-" makes a separator */
  label: string
  enabled?: boolean
  /** Shortcut to display, e.g. "Ctrl+W" */
  shortcut?: string
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      openFile: () => Promise<string | null>
      saveFile: (req: SaveFileRequest) => Promise<SaveFileResult>
      openFolder: () => Promise<{
        folderPath: string
        entries: { name: string; fullPath: string; isDirectory: boolean }[]
      } | null>
      readFile: (filePath: string) => Promise<TextFile>
      getMtimes: (paths: string[]) => Promise<(number | null)[]>
      searchFolder: (folder: string, query: string) => Promise<SearchResult>
      confirm: (opts: ConfirmOptions) => Promise<number>
      popupMenu: (items: MenuItem[]) => Promise<number | null>
      readFolder: (folderPath: string) => Promise<{
        folderPath: string
        entries: { name: string; fullPath: string; isDirectory: boolean }[]
      } | null>
      print: () => Promise<void>
      exportPdf: (defaultPath: string) => Promise<string | null>
      getVersion: () => Promise<string>
      getLicenses: () => Promise<string>
      getInitialFile: () => Promise<string | null>
      registerFileAssociation: () => Promise<boolean>
      imageToDataUrl: (filePath: string) => Promise<string | null>
      onOpenFile: (callback: (filePath: string) => void) => () => void
    }
  }
}
