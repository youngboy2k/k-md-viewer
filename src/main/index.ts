import { app, shell, BrowserWindow, ipcMain, dialog, Menu, nativeImage } from 'electron'
import { dirname, join, extname, resolve } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'fs'
import { spawnSync } from 'child_process'
import { stat } from 'fs/promises'
import { searchFolder } from './folderSearch'
import { readTextFile, saveTextFile, type SaveRequest, type SaveResult } from './textFile'

/** Returns the image MIME type, or null if the file is not a known image type */
function getImageMimeType(filePath: string): string | null {
  const ext = extname(filePath).toLowerCase()
  const types: Record<string, string> = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp',
    '.bmp': 'image/bmp', '.ico': 'image/x-icon',
  }
  return types[ext] ?? null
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
        const result = spawnSync('reg', ['add', key, ...args, '/f'], { stdio: 'ignore' })
        if (result.status !== 0) throw new Error(`reg add failed: ${key}`)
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
  return readdirSync(folderPath, { withFileTypes: true }).map((entry) => {
    const fullPath = join(folderPath, entry.name)
    let isDirectory = entry.isDirectory()
    try {
      isDirectory = statSync(fullPath).isDirectory() // follows links
    } catch { /* locked system file or broken link — keep the entry's own type */ }
    return { name: entry.name, fullPath, isDirectory }
  })
}

let mainWindow: BrowserWindow | null = null

/** Opens a URL in the system browser/mail app; any other scheme is ignored */
function openExternalUrl(url: string): void {
  if (/^(https?|mailto):/i.test(url)) shell.openExternal(url)
}

/** Extracts a .md/.markdown/.txt file path from argv */
function getArgFilePath(argv: string[], cwd: string): string | null {
  // dev: argv = [electron, '.', ...], prod: argv = [app.exe, file?, ...]
  const startIndex = is.dev ? 2 : 1
  for (let i = startIndex; i < argv.length; i++) {
    if (/\.(md|markdown|txt)$/i.test(argv[i])) return resolve(cwd, argv[i])
  }
  return null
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
    openExternalUrl(details.url)
    return { action: 'deny' }
  })

  // The window must never leave the app page: any page loaded here would get window.api
  mainWindow.webContents.on('will-navigate', (event) => {
    if (event.url === mainWindow?.webContents.getURL()) return // dev-server reload
    event.preventDefault()
    openExternalUrl(event.url)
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
  app.on('second-instance', (_, argv, workingDirectory) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
      const filePath = getArgFilePath(argv, workingDirectory)
      if (filePath) mainWindow.webContents.send('open-file-from-arg', filePath)
    }
  })

  // App init
  // holds the file path when launched via file association; passed to renderer after it is ready
  let pendingFilePath: string | null = null

  app.whenReady().then(() => {
    // IPC: read an image file and return it as a data URL
    ipcMain.handle('image:toDataUrl', async (_, filePath: string) => {
      const mimeType = getImageMimeType(filePath)
      if (!mimeType) return null
      try {
        const data = readFileSync(filePath)
        return `data:${mimeType};base64,${data.toString('base64')}`
      } catch {
        return null
      }
    })

    // Windows taskbar grouping ID — must match build.appId in package.json
    electronApp.setAppUserModelId('com.k-md-viewer.app')

    // file association launch includes the file path in argv
    pendingFilePath = getArgFilePath(process.argv, process.cwd())

    app.on('browser-window-created', (_, window) => {
      // zoom: true lets Ctrl +/- through to the renderer, which zooms the document only
      optimizer.watchWindowShortcuts(window, { zoom: true, escToCloseWindow: false })
    })

    // IPC: renderer calls this on mount to get the initial file path (if launched via file association)
    ipcMain.handle('app:getInitialFile', () => {
      const fp = pendingFilePath
      pendingFilePath = null // consume once
      return fp
    })

    // IPC: app version
    ipcMain.handle('app:getVersion', () => app.getVersion())

    // IPC: license texts of everything the app contains (written by the build, absent in dev mode)
    ipcMain.handle('app:getLicenses', () => {
      const appFolder = dirname(process.execPath)
      const electronLicense = join(appFolder, 'LICENSE.electron.txt')
      const line = '-'.repeat(80)
      return [
        ...['main', 'preload', 'renderer'].map((part) => join(__dirname, '..', part, 'THIRD_PARTY_LICENSES.txt')),
        electronLicense
      ]
        .filter((file) => existsSync(file))
        .map((file) => (file === electronLicense ? 'Electron\n\n' : '') + readFileSync(file, 'utf-8').trim())
        .concat(`Chromium, FFmpeg and other parts of Electron\n\n${join(appFolder, 'LICENSES.chromium.html')}`)
        .join(`\n\n${line}\n\n`)
    })

    // IPC: register .md / .markdown file association (Windows only)
    ipcMain.handle('app:registerFileAssociation', () => registerFileAssociation())

    // IPC: open file dialog — returns the chosen path only
    ipcMain.handle('dialog:openFile', async (event) => {
      const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender)!, {
        properties: ['openFile'],
        filters: [
          { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      })
      if (result.canceled || result.filePaths.length === 0) return null
      return result.filePaths[0]
    })

    // IPC: save file (shows the Save As dialog when filePath is null)
    ipcMain.handle('dialog:saveFile', async (
      event,
      req: Omit<SaveRequest, 'filePath'> & { filePath: string | null }
    ): Promise<SaveResult> => {
      if (req.filePath) return saveTextFile({ ...req, filePath: req.filePath })
      const result = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender)!, {
        filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }]
      })
      if (result.canceled || !result.filePath) return { status: 'canceled' }
      // the dialog has already asked about overwriting
      return saveTextFile({ ...req, filePath: result.filePath, force: true })
    })

    // IPC: print the page (the renderer has prepared a print-only copy of the document)
    ipcMain.handle('app:print', (event) => new Promise<void>((done, fail) => {
      event.sender.print({ printBackground: true }, (success, reason) => {
        if (success || /cancell?ed/i.test(reason)) done()
        else fail(new Error(reason))
      })
    }))

    // IPC: save the page as PDF; returns the path, or null if the dialog was canceled
    ipcMain.handle('app:exportPdf', async (event, defaultPath: string): Promise<string | null> => {
      const result = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender)!, {
        defaultPath,
        filters: [{ name: 'PDF', extensions: ['pdf'] }]
      })
      if (result.canceled || !result.filePath) return null
      const pdf = await event.sender.printToPDF({ printBackground: true, preferCSSPageSize: true })
      writeFileSync(result.filePath, pdf)
      return result.filePath
    })

    // IPC: open folder dialog
    ipcMain.handle('dialog:openFolder', async (event) => {
      const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender)!, {
        properties: ['openDirectory']
      })
      if (result.canceled || result.filePaths.length === 0) return null
      const folderPath = result.filePaths[0]
      return { folderPath, entries: readDirEntries(folderPath) }
    })

    // IPC: read a text file by path
    ipcMain.handle('file:read', async (_, filePath: string) => readTextFile(filePath))

    // IPC: modification times of the open files (null = not accessible), used to detect external changes
    ipcMain.handle('file:mtimes', (_, paths: string[]) =>
      Promise.all(paths.map((path) => stat(path).then((s) => s.mtimeMs, () => null))))

    // IPC: search all documents in a folder; a new search cancels the previous one
    let searchId = 0
    ipcMain.handle('folder:search', (_, folder: string, query: string) => {
      const id = ++searchId
      return searchFolder(folder, query, () => id !== searchId)
    })

    // IPC: read folder entries without a dialog (used to restore the sidebar from session)
    ipcMain.handle('folder:read', async (_, folderPath: string) => {
      try {
        return { folderPath, entries: readDirEntries(folderPath) }
      } catch {
        return null
      }
    })

    // IPC: context menu at the mouse position (returns the clicked index, or null if dismissed)
    ipcMain.handle('menu:popup', (
      event,
      items: { label: string; enabled?: boolean; shortcut?: string }[]
    ) => new Promise<number | null>((done) => {
      const menu = Menu.buildFromTemplate(items.map((item, index) => item.label === '-' ? { type: 'separator' } : ({
        label: item.label.replace(/&/g, '&&'), // a single & would mark an access key
        enabled: item.enabled ?? true,
        accelerator: item.shortcut,
        registerAccelerator: false, // shown only; the renderer handles shortcuts
        click: () => done(index)
      })))
      menu.popup({
        window: BrowserWindow.fromWebContents(event.sender)!,
        // the menu may report closing before the click; the first done() wins
        callback: () => setTimeout(() => done(null), 200)
      })
    }))

    // IPC: message box (returns the index of the clicked button; closing it returns the last one)
    ipcMain.handle('dialog:confirm', async (event, opts: {
      title: string; message: string; detail?: string; buttons: string[]
      type?: 'question' | 'warning' | 'error' | 'info'; defaultId?: number
    }) => {
      const win = BrowserWindow.fromWebContents(event.sender)!
      const result = await dialog.showMessageBox(win, {
        type: opts.type ?? 'question',
        buttons: opts.buttons,
        defaultId: opts.defaultId ?? 0,
        cancelId: opts.buttons.length - 1,
        noLink: true,
        title: opts.title,
        message: opts.message,
        detail: opts.detail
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
