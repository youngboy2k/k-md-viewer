import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { ConfirmOptions, SaveFileRequest, SaveFileResult, TextFile } from './index.d'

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

  confirm: (opts: ConfirmOptions): Promise<number> =>
    ipcRenderer.invoke('dialog:confirm', opts),

  /** Reads folder entries without a dialog (used to restore the sidebar from session) */
  readFolder: (folderPath: string): Promise<{
    folderPath: string
    entries: { name: string; fullPath: string; isDirectory: boolean }[]
  } | null> => ipcRenderer.invoke('folder:read', folderPath),

  getVersion: (): Promise<string> =>
    ipcRenderer.invoke('app:getVersion'),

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
