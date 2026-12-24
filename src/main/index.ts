import { app, shell, BrowserWindow, ipcMain, dialog, nativeImage } from 'electron'
import { join, extname } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs'
import { spawnSync } from 'child_process'

function getMimeType(filePath: string): string {
  const ext = extname(filePath).toLowerCase()
  const types: Record<string, string> = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp',
    '.bmp': 'image/bmp', '.ico': 'image/x-icon',
  }
  return types[ext] ?? 'application/octet-stream'
}

const FILE_ASSOC_PROG_ID = 'KMdViewer.md'

function registerFileAssociation(): boolean {
  if (process.platform !== 'win32') return false
  try {
    if (!is.dev) {
      // Write registry entries so the app appears in "Open With"
      // Note: Windows 10/11 UserChoice hash protection blocks direct default-app changes,
      // so we register the app and then open Windows Settings for the user to confirm.
      const exe = process.execPath
      const reg = (key: string, ...args: string[]): void => {
        spawnSync('reg', ['add', key, ...args, '/f'], { stdio: 'ignore' })
      }
      for (const ext of ['.md', '.markdown']) {
        reg(`HKCU\\Software\\Classes\\${ext}\\OpenWithProgids`, '/v', FILE_ASSOC_PROG_ID, '/d', '')
      }
      reg(`HKCU\\Software\\Classes\\${FILE_ASSOC_PROG_ID}`, '/ve', '/d', 'Markdown Document')
      reg(`HKCU\\Software\\Classes\\${FILE_ASSOC_PROG_ID}\\DefaultIcon`, '/ve', '/d', `"${exe}",0`)
      reg(`HKCU\\Software\\Classes\\${FILE_ASSOC_PROG_ID}\\shell\\open\\command`, '/ve', '/d', `"${exe}" "%1"`)
    }
    // Open Windows Default Apps settings for the user to complete the association
    shell.openExternal('ms-settings:defaultapps')
    return true
  } catch {
    return false
  }
}

/** Returns the icon path for the current platform and environment */
function getIconPath(): string {
  if (is.dev) {
    // dev: PNG from the build/ directory
    return join(__dirname, '../../build/icon.png')
  }
  // prod: bundled file from extraResources
  return process.platform === 'win32'
    ? join(process.resourcesPath, 'icon.ico')
    : join(process.resourcesPath, 'icon.png')
}

function readDirEntries(folderPath: string): { name: string; fullPath: string; isDirectory: boolean }[] {
  return readdirSync(folderPath).map((name) => {
    const fullPath = join(folderPath, name)
    return { name, fullPath, isDirectory: statSync(fullPath).isDirectory() }
  })
}

let mainWindow: BrowserWindow | null = null

/** Extracts a .md/.markdown/.txt file path from argv */
function getArgFilePath(argv: string[]): string | null {
  // dev: argv = [electron, '.', ...], prod: argv = [app.exe, file?, ...]
  const startIndex = is.dev ? 2 : 1
  for (let i = startIndex; i < argv.length; i++) {
    if (/\.(md|markdown|txt)$/i.test(argv[i])) return argv[i]
  }
  return null
}

/** Reads a file and sends its content to the window via IPC */
function sendFileToWindow(win: BrowserWindow, filePath: string): void {
  try {
    const content = readFileSync(filePath, 'utf-8')
    win.webContents.send('open-file-from-arg', filePath, content)
  } catch (e) {
    console.error('failed to read file:', e)
  }
}

function createWindow(): void {
  const icon = nativeImage.createFromPath(getIconPath())

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow!.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Single-instance lock — if already running, hand off the file and exit
const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  // second launch: exit immediately — the first instance handles it
  app.quit()
} else {
  // second instance attempt: focus the existing window and pass the file
  app.on('second-instance', (_, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
      const filePath = getArgFilePath(argv)
      if (filePath) sendFileToWindow(mainWindow, filePath)
    }
  })

  // App init
  // holds the file path when launched via file association; passed to renderer after it is ready
  let pendingFilePath: string | null = null

  app.whenReady().then(() => {
    // Serve local image files via local-file:// protocol
    // IPC: read an image file and return it as a data URL
    ipcMain.handle('image:toDataUrl', async (_, filePath: string) => {
      try {
        const data = readFileSync(filePath)
        return `data:${getMimeType(filePath)};base64,${data.toString('base64')}`
      } catch {
        return null
      }
    })

    // Windows taskbar grouping ID — must match build.appId in package.json
    electronApp.setAppUserModelId('com.k-md-viewer.app')

    // file association launch includes the file path in argv
    pendingFilePath = getArgFilePath(process.argv)

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    // IPC: renderer calls this on mount to get the initial file path (if launched via file association)
    ipcMain.handle('app:getInitialFile', () => {
      const fp = pendingFilePath
      pendingFilePath = null // consume once
      return fp
    })

    // IPC: app version
    ipcMain.handle('app:getVersion', () => app.getVersion())

    // IPC: register .md / .markdown file association (Windows only)
    ipcMain.handle('app:registerFileAssociation', () => registerFileAssociation())

    // IPC: open file dialog
    ipcMain.handle('dialog:openFile', async () => {
      const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
          { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      })
      if (result.canceled || result.filePaths.length === 0) return null
      const filePath = result.filePaths[0]
      const content = readFileSync(filePath, 'utf-8')
      return { filePath, content }
    })

    // IPC: save file
    ipcMain.handle('dialog:saveFile', async (_, { filePath, content }: { filePath: string; content: string }) => {
      if (filePath) {
        writeFileSync(filePath, content, 'utf-8')
        return filePath
      }
      const result = await dialog.showSaveDialog({
        filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }]
      })
      if (result.canceled || !result.filePath) return null
      writeFileSync(result.filePath, content, 'utf-8')
      return result.filePath
    })

    // IPC: open folder dialog
    ipcMain.handle('dialog:openFolder', async () => {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory']
      })
      if (result.canceled || result.filePaths.length === 0) return null
      const folderPath = result.filePaths[0]
      return { folderPath, entries: readDirEntries(folderPath) }
    })

    // IPC: read a file (called when the user clicks a file in the sidebar)
    ipcMain.handle('file:read', async (_, filePath: string) => {
      const content = readFileSync(filePath, 'utf-8')
      return { filePath, content }
    })

    // IPC: read folder entries without a dialog (used to restore the sidebar from session)
    ipcMain.handle('folder:read', async (_, folderPath: string) => {
      try {
        return { folderPath, entries: readDirEntries(folderPath) }
      } catch {
        return null
      }
    })

    // IPC: unsaved-changes confirm dialog (returns 0=save, 1=discard, 2=cancel)
    ipcMain.handle('dialog:confirm', async (event, opts: {
      title: string; message: string; buttons: string[]
    }) => {
      const win = BrowserWindow.fromWebContents(event.sender)!
      const result = await dialog.showMessageBox(win, {
        type: 'question',
        buttons: opts.buttons,
        defaultId: 0,
        cancelId: 2,
        title: opts.title,
        message: opts.message
      })
      return result.response
    })

    createWindow()

    app.on('activate', function () {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
