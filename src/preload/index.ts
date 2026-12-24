import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { ConfirmOptions, MenuItem, SaveFileRequest, SaveFileResult, SearchResult, TextFile } from './index.d'

const api = {
  /** Shows the open dialog and returns the chosen path */
  openFile: (): Promise<string | null> =>
    ipcRenderer.invoke('dialog:openFile'),

  saveFile: (req: SaveFileRequest): Promise<SaveFileResult> =>
    ipcRenderer.invoke('dialog:saveFile', req),

  openFolder: (): Promise<{
    folderPath: string
    entries: { name: string; fullPath: string; isDirectory: boolean }[]
  } | null> => ipcRenderer.invoke('dialog:openFolder'),

  readFile: (filePath: string): Promise<TextFile> =>
    ipcRenderer.invoke('file:read', filePath),

  /** Modification times of files; null = not accessible */
  getMtimes: (paths: string[]): Promise<(number | null)[]> => ipcRenderer.invoke('file:mtimes', paths),

  /** Searches all documents below a folder. A new search cancels the previous one. */
  searchFolder: (folder: string, query: string): Promise<SearchResult> =>
    ipcRenderer.invoke('folder:search', folder, query),

  confirm: (opts: ConfirmOptions): Promise<number> =>
    ipcRenderer.invoke('dialog:confirm', opts),

  /** Shows a context menu at the mouse position. Returns the clicked index, or null if dismissed. */
  popupMenu: (items: MenuItem[]): Promise<number | null> => ipcRenderer.invoke('menu:popup', items),

  /** Reads folder entries without a dialog (used to restore the sidebar from session) */
  readFolder: (folderPath: string): Promise<{
    folderPath: string
    entries: { name: string; fullPath: string; isDirectory: boolean }[]
  } | null> => ipcRenderer.invoke('folder:read', folderPath),

  /** Opens the system print dialog; resolves when done or canceled */
  print: (): Promise<void> => ipcRenderer.invoke('app:print'),

  /** Asks for a location and saves the page as PDF. Returns null if canceled. */
  exportPdf: (defaultPath: string): Promise<string | null> =>
    ipcRenderer.invoke('app:exportPdf', defaultPath),

  getVersion: (): Promise<string> =>
    ipcRenderer.invoke('app:getVersion'),

  /** License texts of all software contained in the app */
  getLicenses: (): Promise<string> =>
    ipcRenderer.invoke('app:getLicenses'),

  /** Returns the file path passed via file association on startup (consumed once) */
  getInitialFile: (): Promise<string | null> =>
    ipcRenderer.invoke('app:getInitialFile'),

  /** Registers .md / .markdown file association on Windows. Returns true on success. */
  registerFileAssociation: (): Promise<boolean> =>
    ipcRenderer.invoke('app:registerFileAssociation'),

  /** Reads an image file and returns it as a base64 data URL */
  imageToDataUrl: (filePath: string): Promise<string | null> =>
    ipcRenderer.invoke('image:toDataUrl', filePath),

  /** Subscribes to file-open events while the app is running. Returns a cleanup function. */
  onOpenFile: (callback: (filePath: string) => void): (() => void) => {
    const handler = (_: Electron.IpcRendererEvent, filePath: string): void =>
      callback(filePath)
    ipcRenderer.on('open-file-from-arg', handler)
    return () => ipcRenderer.removeListener('open-file-from-arg', handler)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
