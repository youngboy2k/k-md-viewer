import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      openFile: () => Promise<{ filePath: string; content: string } | null>
      saveFile: (filePath: string, content: string) => Promise<string | null>
      openFolder: () => Promise<{
        folderPath: string
        entries: { name: string; fullPath: string; isDirectory: boolean }[]
      } | null>
      readFile: (filePath: string) => Promise<{ filePath: string; content: string }>
      confirm: (opts: { title: string; message: string; buttons: string[] }) => Promise<number>
      readFolder: (folderPath: string) => Promise<{
        folderPath: string
        entries: { name: string; fullPath: string; isDirectory: boolean }[]
      } | null>
      getVersion: () => Promise<string>
      getInitialFile: () => Promise<string | null>
      registerFileAssociation: () => Promise<boolean>
      imageToDataUrl: (filePath: string) => Promise<string | null>
      onOpenFile: (callback: (filePath: string, content: string) => void) => () => void
    }
  }
}
