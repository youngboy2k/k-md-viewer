import React, { useState, useCallback, useEffect, useRef } from 'react'
import ActivityBar from './components/ActivityBar'
import TabBar from './components/TabBar'
import StatusBar from './components/StatusBar'
import Editor, { EditorHandle } from './components/Editor'
import Preview, { PreviewHandle, ScrollTarget } from './components/Preview'
import OutlinePanel, { OUTLINE_WIDTH } from './components/OutlinePanel'
import FileSidebar from './components/FileSidebar'
import AboutModal from './components/AboutModal'
import { useI18n } from './i18n'
import { Tab, ViewMode, createTab, isEmptyTab } from './types'
import { loadSession, saveSession } from './session'
import { HEADING_ID_PREFIX, renderMarkdown, safeDecode, slugify, type Heading } from './markdown'
import { useRenderedDocument } from './useRenderedDocument'
import { addRecentFile, clearRecentFiles, getRecentFiles } from './recentFiles'
import { withPrintDocument } from './printDocument'
import type { TextFile } from '../../preload/index.d'

const ZOOM_MIN = 50
const ZOOM_MAX = 300
const ZOOM_STEP = 10
const clampZoom = (zoom: number): number => Math.min(Math.max(zoom, ZOOM_MIN), ZOOM_MAX)

/** How often open files are checked for changes made by other programs */
const FILE_CHECK_MS = 2000
const MAX_HISTORY = 50

/** A position the back/forward buttons can return to */
interface HistoryEntry {
  tabId: string
  filePath: string | null
  line: number
}

type DragTarget = 'sidebar' | 'split' | null

interface FileEntry {
  name: string
  fullPath: string
  isDirectory: boolean
}

// created once when the module loads
const _INIT_TAB = createTab()
const _session = loadSession()

export default function App(): React.JSX.Element {
  // tab state
  const [tabs, setTabs] = useState<Tab[]>([_INIT_TAB])
  const [activeTabId, setActiveTabId] = useState<string>(_INIT_TAB.id)

  // UI state
  const [viewMode, setViewMode] = useState<ViewMode>(_session?.viewMode ?? 'split')
  const [isDark, setIsDark] = useState(_session?.isDark ?? true)
  const [showAbout, setShowAbout] = useState(false)
  const [folderPath, setFolderPath] = useState<string | null>(_session?.folderPath ?? null)
  const [folderEntries, setFolderEntries] = useState<FileEntry[]>([])
  const [showSidebar, setShowSidebar] = useState(_session?.showSidebar ?? false)
  const [sidebarWidth, setSidebarWidth] = useState(_session?.sidebarWidth ?? 220)
  const [splitRatio, setSplitRatio] = useState(_session?.splitRatio ?? 50)
  const [showOutline, setShowOutline] = useState(_session?.showOutline ?? false)
  const [searchFocusRequest, setSearchFocusRequest] = useState(0)
  const [zoom, setZoom] = useState(clampZoom(_session?.zoom ?? 100))
  const [isDragOver, setIsDragOver] = useState(false)
  const [sashDragging, setSashDragging] = useState<DragTarget>(null)

  // DOM refs
  const dragTarget = useRef<DragTarget>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<PreviewHandle>(null)
  const editorRef = useRef<EditorHandle>(null)
  const syncSourceRef = useRef<'editor' | 'preview' | null>(null)
  const syncTimerRef = useRef<number>(0)
  const saveTimerRef = useRef<number>(0)

  const { t } = useI18n()

  // derived from active tab
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]
  const { content, filePath, isDirty } = activeTab

  // latest state for async handlers, which would otherwise see the values from when they started
  const tabsRef = useRef(tabs)
  tabsRef.current = tabs
  const activeTabIdRef = useRef(activeTabId)
  activeTabIdRef.current = activeTabId

  const tabName = useCallback(
    (tab: Tab): string => tab.filePath?.split(/[\\/]/).pop() ?? t.tabs.newDocument,
    [t]
  )

  const showError = useCallback(async (message: string, error: unknown) => {
    const raw = error instanceof Error ? error.message : String(error)
    await window.api.confirm({
      type: 'error',
      title: t.dialog.errorTitle,
      message,
      detail: raw.includes('UNSUPPORTED_ENCODING')
        ? t.dialog.unsupportedEncoding
        : raw.replace(/^Error invoking remote method '[^']*': /, ''),
      buttons: [t.dialog.ok],
    })
  }, [t])

  // merges a partial update into a tab
  const patchTab = useCallback((id: string, patch: Partial<Tab>) => {
    setTabs((prev) => prev.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab)))
  }, [])

  // open a file: switch to existing tab, reuse empty tab, or open a new one
  const openOrSwitchTab = useCallback(
    ({ filePath: fp, content: fileContent, mtimeMs }: TextFile): string => {
      const current = tabsRef.current
      const existing = current.find((tab) => tab.filePath === fp)
      if (existing) {
        // refresh from disk unless there are edits; those are checked for conflicts on save
        if (!existing.isDirty) patchTab(existing.id, { content: fileContent, mtimeMs })
        setActiveTabId(existing.id)
        return existing.id
      }
      const active = current.find((tab) => tab.id === activeTabIdRef.current)
      if (active && isEmptyTab(active)) {
        patchTab(active.id, { filePath: fp, content: fileContent, isDirty: false, mtimeMs })
        return active.id
      }
      const newTab = createTab(fileContent, fp, false, mtimeMs)
      setTabs((prev) => [...prev, newTab])
      setActiveTabId(newTab.id)
      return newTab.id
    },
    [patchTab]
  )

  // position to show once a document has been opened
  const [pendingTarget, setPendingTarget] = useState<(ScrollTarget & { tabId: string }) | null>(null)
  const clearPendingTarget = useCallback(() => setPendingTarget(null), [])

  /** Opens a file, optionally at a position; returns false if it could not be opened */
  const openPath = useCallback(async (fp: string, target?: ScrollTarget): Promise<boolean> => {
    try {
      const file = await window.api.readFile(fp)
      const tabId = openOrSwitchTab(file)
      addRecentFile(file.filePath)
      setPendingTarget(target ? { tabId, ...target } : null)
      return true
    } catch (e) {
      await showError(t.dialog.openFailed(fp.split(/[\\/]/).pop() ?? fp), e)
      return false
    }
  }, [openOrSwitchTab, showError, t])

  // back/forward history: positions before following a link, outline entry or search result
  const topLine = useRef({ tabId: '', line: 0 })
  const history = useRef<{ back: HistoryEntry[]; forward: HistoryEntry[] }>({ back: [], forward: [] })
  const [historyState, setHistoryState] = useState({ back: false, forward: false })

  const currentLocation = useCallback((): HistoryEntry => {
    const tabId = activeTabIdRef.current
    return {
      tabId,
      filePath: tabsRef.current.find((tab) => tab.id === tabId)?.filePath ?? null,
      line: topLine.current.tabId === tabId ? topLine.current.line : 0,
    }
  }, [])

  const updateHistoryState = useCallback(() => {
    const { back, forward } = history.current
    setHistoryState({ back: back.length > 0, forward: forward.length > 0 })
  }, [])

  const recordLocation = useCallback((from: HistoryEntry = currentLocation()) => {
    history.current = { back: [...history.current.back, from].slice(-MAX_HISTORY), forward: [] }
    updateHistoryState()
  }, [currentLocation, updateHistoryState])
  const recordCurrentLocation = useCallback(() => recordLocation(), [recordLocation])

  const travel = useCallback(async (direction: 'back' | 'forward') => {
    const from = currentLocation()
    const stack = history.current[direction]
    let entry = stack.pop()
    // an unsaved document whose tab was closed cannot be reopened
    while (entry && !entry.filePath && !tabsRef.current.some((tab) => tab.id === entry!.tabId)) entry = stack.pop()
    if (entry) {
      const { tabId, filePath: fp, line } = entry
      let shown = true
      if (tabsRef.current.some((tab) => tab.id === tabId && tab.filePath === fp)) {
        setActiveTabId(tabId)
        setPendingTarget({ tabId, line })
      } else {
        shown = fp !== null && await openPath(fp, { line })
      }
      if (shown) history.current[direction === 'back' ? 'forward' : 'back'].push(from)
    }
    updateHistoryState()
  }, [currentLocation, openPath, updateHistoryState])
  const goBack = useCallback(() => travel('back'), [travel])
  const goForward = useCallback(() => travel('forward'), [travel])

  /** Opens a file and lets "back" return to the current position */
  const navigateTo = useCallback(async (fp: string, target?: ScrollTarget) => {
    const from = currentLocation()
    if (await openPath(fp, target)) recordLocation(from)
  }, [currentLocation, openPath, recordLocation])
  const handleOpenLink = useCallback(
    (fp: string, anchor?: string) => { void navigateTo(fp, anchor ? { anchor } : undefined) },
    [navigateTo]
  )
  const handleOpenMatch = useCallback(
    (fp: string, line: number) => { void navigateTo(fp, { line }) },
    [navigateTo]
  )

  const openPathRef = useRef(openPath)
  useEffect(() => { openPathRef.current = openPath }, [openPath])

  // saves a tab; returns true only if its content was written
  const savingTabs = useRef(new Set<string>())
  const saveTab = useCallback(async (id: string, saveAs = false): Promise<boolean> => {
    const tab = tabsRef.current.find((item) => item.id === id)
    if (!tab || savingTabs.current.has(id)) return false
    savingTabs.current.add(id)
    try {
      const request = {
        filePath: saveAs ? null : tab.filePath,
        sourcePath: tab.filePath,
        content: tab.content,
        expectedMtime: tab.mtimeMs,
      }
      let result = await window.api.saveFile({ ...request, force: false })
      if (result.status === 'conflict') {
        const choice = await window.api.confirm({
          type: 'warning',
          title: t.dialog.conflictTitle,
          message: t.dialog.conflictMessage(tabName(tab)),
          buttons: [t.dialog.overwrite, t.dialog.reload, t.dialog.cancel],
          defaultId: 2,
        })
        if (choice === 1) {
          const file = await window.api.readFile(tab.filePath!)
          patchTab(id, { content: file.content, mtimeMs: file.mtimeMs, isDirty: false })
        }
        if (choice !== 0) return false
        result = await window.api.saveFile({ ...request, force: true })
      }
      if (result.status !== 'saved') return false

      const { filePath: savedPath, mtimeMs, convertedToUtf8 } = result
      addRecentFile(savedPath)
      setTabs((prev) => prev.map((item) => item.id === id
        // still dirty if something was typed while saving
        ? { ...item, filePath: savedPath, mtimeMs, isDirty: item.content !== tab.content }
        : item))
      if (convertedToUtf8) {
        await window.api.confirm({
          type: 'info',
          title: t.dialog.save,
          message: t.dialog.convertedToUtf8(savedPath.split(/[\\/]/).pop() ?? savedPath),
          buttons: [t.dialog.ok],
        })
      }
      return true
    } catch (e) {
      await showError(t.dialog.saveFailed(tabName(tab)), e)
      return false
    } finally {
      savingTabs.current.delete(id)
    }
  }, [patchTab, showError, tabName, t])

  // tab operations
  const handleNewTab = useCallback(() => {
    const tab = createTab()
    setTabs((prev) => [...prev, tab])
    setActiveTabId(tab.id)
  }, [])

  // closes the given tabs; asks once about unsaved changes and closes nothing if that is canceled
  const closeTabs = useCallback(
    async (ids: string[]) => {
      const dirty = tabsRef.current.filter((tab) => ids.includes(tab.id) && tab.isDirty)

      if (dirty.length > 0) {
        const single = dirty.length === 1
        const res = await window.api.confirm({
          title: t.dialog.unsavedTitle,
          message: single ? t.dialog.unsavedMessage(tabName(dirty[0])) : t.dialog.unsavedMany(dirty.length),
          detail: single ? undefined : dirty.map(tabName).join('\n'),
          buttons: [single ? t.dialog.save : t.dialog.saveAll, t.dialog.dontSave, t.dialog.cancel],
        })
        if (res === 2) return
        if (res === 0) {
          for (const tab of dirty) {
            if (!(await saveTab(tab.id))) return
          }
          // typed while saving: keep the tabs open
          const changed = (tab: Tab): boolean =>
            tabsRef.current.find((item) => item.id === tab.id)?.content !== tab.content
          if (dirty.some(changed)) return
        }
      }

      const current = tabsRef.current
      const next = current.filter((tab) => !ids.includes(tab.id))
      if (next.length === current.length) return
      if (next.length === 0) next.push(createTab())
      if (!next.some((tab) => tab.id === activeTabIdRef.current)) {
        // activate the nearest remaining tab on the left, or the first one
        const activeIdx = current.findIndex((tab) => tab.id === activeTabIdRef.current)
        const left = current.slice(0, activeIdx).reverse().find((tab) => !ids.includes(tab.id))
        setActiveTabId((left ?? next[0]).id)
      }
      setTabs(next)
    },
    [saveTab, tabName, t]
  )
  const handleCloseTab = useCallback((id: string) => closeTabs([id]), [closeTabs])

  const handleTabContextMenu = useCallback(async (id: string) => {
    const choice = await window.api.popupMenu([
      { label: t.tabs.menuClose, shortcut: 'Ctrl+W' },
      { label: t.tabs.menuCloseOthers, enabled: tabsRef.current.length > 1 },
      { label: t.tabs.menuCloseAll },
    ])
    const all = tabsRef.current.map((tab) => tab.id)
    if (choice === 0) await closeTabs([id])
    if (choice === 1) await closeTabs(all.filter((other) => other !== id))
    if (choice === 2) await closeTabs(all)
  }, [closeTabs, t])

  // file and folder handlers
  const handleOpenFile = useCallback(async () => {
    const fp = await window.api.openFile()
    if (fp) await openPath(fp)
  }, [openPath])

  const handleOpenRecent = useCallback(async () => {
    const recent = getRecentFiles()
    if (recent.length === 0) {
      await window.api.popupMenu([{ label: t.nav.recentEmpty, enabled: false }])
      return
    }
    const choice = await window.api.popupMenu([
      ...recent.map((path) => ({ label: path })),
      { label: '-' },
      { label: t.nav.recentClear },
    ])
    if (choice === null) return
    if (choice < recent.length) await openPath(recent[choice])
    else clearRecentFiles()
  }, [openPath, t])

  const handleOpenFolder = useCallback(async () => {
    try {
      const result = await window.api.openFolder()
      if (result) {
        setFolderPath(result.folderPath)
        setFolderEntries(result.entries)
        setShowSidebar(true)
      }
    } catch (e) {
      await showError(t.dialog.openFailed(t.toolbar.folder), e)
    }
  }, [showError, t])

  const handleSave = useCallback(() => saveTab(activeTabId), [saveTab, activeTabId])
  const handleSaveAs = useCallback(() => saveTab(activeTabId, true), [saveTab, activeTabId])

  // follow changes made by other programs; tabs with unsaved edits are left alone and checked on save
  useEffect(() => {
    let checking = false
    const check = async (): Promise<void> => {
      if (checking || document.hidden) return
      checking = true
      try {
        const watched = tabsRef.current.filter((tab) => tab.filePath && !tab.isDirty && !savingTabs.current.has(tab.id))
        if (watched.length === 0) return
        const mtimes = await window.api.getMtimes(watched.map((tab) => tab.filePath!))
        for (const [i, tab] of watched.entries()) {
          if (mtimes[i] === null || mtimes[i] === tab.mtimeMs) continue
          const file = await window.api.readFile(tab.filePath!).catch(() => null)
          if (!file || savingTabs.current.has(tab.id)) continue
          setTabs((prev) => prev.map((item) =>
            // unchanged since the check started: not edited, saved or reloaded in the meantime
            item.id === tab.id && !item.isDirty && item.filePath === tab.filePath && item.mtimeMs === tab.mtimeMs
              ? { ...item, content: file.content, mtimeMs: file.mtimeMs }
              : item))
        }
      } finally {
        checking = false
      }
    }
    const timer = setInterval(check, FILE_CHECK_MS)
    window.addEventListener('focus', check)
    return () => { clearInterval(timer); window.removeEventListener('focus', check) }
  }, [])

  // rendered document, shared by the preview and the outline
  const rendered = useRenderedDocument(activeTabId, content, viewMode !== 'editor' || showOutline)
  const headingsRef = useRef<Heading[]>([])
  headingsRef.current = rendered.headings

  // remembers the visible position; re-renders only when another heading becomes active
  const [activeHeading, setActiveHeading] = useState<number | null>(null)
  const noteTopLine = useCallback((line: number) => {
    topLine.current = { tabId: activeTabIdRef.current, line }
    let active: number | null = null
    for (const heading of headingsRef.current) {
      if (heading.line > line) break
      active = heading.line
    }
    setActiveHeading(active)
  }, [])
  useEffect(() => { noteTopLine(0) }, [activeTabId, noteTopLine])

  const handleSelectHeading = useCallback((heading: Heading) => {
    recordLocation()
    if (previewRef.current) previewRef.current.scrollToLine(heading.line)
    else editorRef.current?.scrollToLine(heading.line)
  }, [recordLocation])

  // the preview handles pending targets itself; in editor mode the editor has to scroll
  useEffect(() => {
    if (viewMode !== 'editor' || pendingTarget?.tabId !== activeTabId) return
    const { anchor, line } = pendingTarget
    const id = anchor && HEADING_ID_PREFIX + slugify(safeDecode(anchor))
    const targetLine = id ? renderMarkdown(content).headings.find((heading) => heading.id === id)?.line : line
    // CodeMirror creates its view after this effect
    const timer = setTimeout(() => {
      if (targetLine !== undefined) editorRef.current?.scrollToLine(targetLine)
      setPendingTarget(null)
    }, 50)
    return () => clearTimeout(timer)
  }, [viewMode, pendingTarget, activeTabId, content])

  // print / PDF: works on the active tab, including unsaved edits
  const printing = useRef(false)
  const runPrintJob = useCallback(async (kind: 'print' | 'pdf') => {
    const tab = tabsRef.current.find((item) => item.id === activeTabIdRef.current)
    if (!tab || printing.current) return
    printing.current = true
    const title = tabName(tab).replace(/\.(md|markdown|txt)$/i, '')
    try {
      await withPrintDocument(tab.content, tab.filePath, title, async () => {
        if (kind === 'print') return window.api.print()
        const folder = tab.filePath?.replace(/[^\\/]+$/, '') ?? ''
        const saved = await window.api.exportPdf(`${folder}${title}.pdf`)
        if (saved) {
          await window.api.confirm({
            type: 'info',
            title: 'PDF',
            message: t.dialog.pdfSaved,
            detail: saved,
            buttons: [t.dialog.ok],
          })
        }
      })
    } catch (e) {
      await showError(kind === 'print' ? t.dialog.printFailed : t.dialog.pdfFailed, e)
    } finally {
      printing.current = false
    }
  }, [showError, tabName, t])
  const handlePrint = useCallback(() => runPrintJob('print'), [runPrintJob])
  const handleExportPdf = useCallback(() => runPrintJob('pdf'), [runPrintJob])

  // zoom (document only, not the app's own controls)
  const zoomIn = useCallback(() => setZoom((z) => clampZoom(z + ZOOM_STEP)), [])
  const zoomOut = useCallback(() => setZoom((z) => clampZoom(z - ZOOM_STEP)), [])
  const zoomReset = useCallback(() => setZoom(100), [])

  useEffect(() => {
    // one mouse wheel notch is about 100; touchpad pinches arrive as many small steps
    let travelled = 0
    const handler = (e: WheelEvent): void => {
      if (!e.ctrlKey) return
      e.preventDefault()
      travelled += e.deltaY
      if (Math.abs(travelled) < 50) return
      if (travelled < 0) zoomIn()
      else zoomOut()
      travelled = 0
    }
    window.addEventListener('wheel', handler, { passive: false })
    return () => window.removeEventListener('wheel', handler)
  }, [zoomIn, zoomOut])

  const handleContentChange = useCallback(
    (val: string) => { patchTab(activeTabId, { content: val, isDirty: true }) },
    [activeTabId, patchTab]
  )

  // keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      if (e.ctrlKey && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        if (e.shiftKey) setShowOutline((v) => !v)
        else handleOpenFile()
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); handleSaveAs() }
      if (e.ctrlKey && !e.shiftKey && e.key === 's') { e.preventDefault(); handleSave() }
      if (e.ctrlKey && e.key === '\\') { e.preventDefault(); setShowSidebar((v) => !v) }
      if (e.ctrlKey && e.key === 't') { e.preventDefault(); handleNewTab() }
      if (e.ctrlKey && e.key === 'w') { e.preventDefault(); handleCloseTab(activeTabId) }
      if (e.ctrlKey && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        if (e.shiftKey) handleExportPdf()
        else handlePrint()
      }
      const key = e.key.toLowerCase()
      if (e.ctrlKey && e.shiftKey && key === 'f') {
        e.preventDefault()
        setShowSidebar(true)
        setSearchFocusRequest((n) => n + 1)
      }
      // inside the editor, CodeMirror opens its own search
      if (e.ctrlKey && !e.shiftKey && key === 'f' && !(e.target as Element).closest?.('.cm-editor')) {
        e.preventDefault()
        if (previewRef.current) previewRef.current.openFind()
        else editorRef.current?.openFind()
      }
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); goBack() }
      if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); goForward() }
      if (e.ctrlKey && (e.key === '+' || e.key === '=')) { e.preventDefault(); zoomIn() }
      if (e.ctrlKey && e.key === '-') { e.preventDefault(); zoomOut() }
      if (e.ctrlKey && e.key === '0') { e.preventDefault(); zoomReset() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleOpenFile, handleSave, handleSaveAs, handleNewTab, handleCloseTab, activeTabId,
    handlePrint, handleExportPdf, zoomIn, zoomOut, zoomReset, goBack, goForward])

  // back/forward buttons of the mouse
  useEffect(() => {
    const handler = (e: MouseEvent): void => {
      if (e.button === 3) { e.preventDefault(); goBack() }
      if (e.button === 4) { e.preventDefault(); goForward() }
    }
    window.addEventListener('mouseup', handler)
    return () => window.removeEventListener('mouseup', handler)
  }, [goBack, goForward])

  // startup: restore session tabs and handle file association
  const initStarted = useRef(false)
  const [ready, setReady] = useState(false) // the session is not written until it has been restored
  useEffect(() => {
    if (initStarted.current) return // StrictMode runs effects twice in dev
    initStarted.current = true

    async function init(): Promise<void> {
      // 1. check if launched via file association
      const initialFilePath = await window.api.getInitialFile()

      // 2. restore tabs from session — unsaved work keeps the saved content,
      //    unmodified files are re-read because they may have changed on disk
      let restoredTabs: Tab[] = []
      if (_session && _session.tabs.length > 0) {
        restoredTabs = await Promise.all(_session.tabs.map(async (st) => {
          if (st.filePath && !st.isDirty) {
            try {
              const file = await window.api.readFile(st.filePath)
              return createTab(file.content, file.filePath, false, file.mtimeMs)
            } catch {
              // file gone or unreadable: the session holds the only copy, so treat it as unsaved
              return createTab(st.content, st.filePath, true, st.mtimeMs ?? null)
            }
          }
          return createTab(st.content, st.filePath, st.isDirty, st.mtimeMs ?? null)
        }))
      }

      // 3. restore folder entries for the sidebar
      if (_session?.folderPath) {
        try {
          const fr = await window.api.readFolder(_session.folderPath)
          if (fr) setFolderEntries(fr.entries)
        } catch { /* folder gone — ignore */ }
      }

      // 4. prepare the file-association tab
      let initialTab: Tab | null = null
      if (initialFilePath) {
        try {
          const r = await window.api.readFile(initialFilePath)
          initialTab = createTab(r.content, r.filePath, false, r.mtimeMs)
          addRecentFile(r.filePath)
        } catch (e) {
          void showError(t.dialog.openFailed(initialFilePath), e)
        }
      }

      if (restoredTabs.length === 0 && !initialTab) return

      // 5. decide the final tab list
      let finalTabs = restoredTabs
      // restore active tab by saved index
      const idx = _session?.activeTabIndex ?? 0
      let finalActiveId = finalTabs[Math.min(idx, finalTabs.length - 1)]?.id ?? _INIT_TAB.id

      // 6. merge the file-association tab
      if (initialTab) {
        const dup = finalTabs.find((tab) => tab.filePath === initialTab!.filePath)
        if (dup) {
          finalActiveId = dup.id
        } else {
          finalTabs = [...finalTabs, initialTab]
          finalActiveId = initialTab.id
        }
      }

      if (finalTabs.length > 0) {
        setTabs(finalTabs)
        setActiveTabId(finalActiveId)
      }
    }
    init().finally(() => setReady(true))
  }, [])

  // handle file-open events while the app is already running
  useEffect(() => {
    return window.api.onOpenFile((fp) => { openPathRef.current(fp) })
  }, [])

  // session: saved to localStorage 500ms after a change, and immediately when the window closes
  const persistSession = (): boolean => saveSession({
    // save all tabs including new documents — preserves content and isDirty
    tabs: tabs.map((tab) => ({
      filePath: tab.filePath,
      content: tab.content,
      isDirty: tab.isDirty,
      mtimeMs: tab.mtimeMs,
    })),
    activeTabIndex: Math.max(0, tabs.findIndex((tab) => tab.id === activeTabId)),
    viewMode,
    splitRatio,
    isDark,
    showSidebar,
    sidebarWidth,
    folderPath,
    zoom,
    showOutline,
  })
  const persistSessionRef = useRef(persistSession)
  persistSessionRef.current = persistSession

  useEffect(() => {
    if (!ready) return
    saveTimerRef.current = window.setTimeout(() => persistSessionRef.current(), 500)
    return () => clearTimeout(saveTimerRef.current)
  }, [ready, tabs, activeTabId, viewMode, splitRatio, isDark, showSidebar, sidebarWidth, folderPath, zoom, showOutline])

  const closeConfirmed = useRef(false)
  useEffect(() => {
    if (!ready) return
    const handler = (e: BeforeUnloadEvent): void => {
      if (persistSessionRef.current() || closeConfirmed.current) return
      if (!tabsRef.current.some((tab) => tab.isDirty)) return
      // unsaved work could not be stored: hold the window open and ask
      e.preventDefault()
      void window.api.confirm({
        type: 'warning',
        title: t.dialog.unsavedTitle,
        message: t.dialog.sessionLost,
        buttons: [t.dialog.closeAnyway, t.dialog.cancel],
        defaultId: 1,
      }).then((choice) => {
        if (choice !== 0) return
        closeConfirmed.current = true
        window.close()
      })
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [ready, t])

  // scroll sync
  const clearSyncSource = (): void => {
    clearTimeout(syncTimerRef.current)
    syncTimerRef.current = window.setTimeout(() => { syncSourceRef.current = null }, 80)
  }

  const handleEditorScrollLine = useCallback((line: number) => {
    noteTopLine(line)
    if (syncSourceRef.current === 'preview') return
    syncSourceRef.current = 'editor'
    previewRef.current?.scrollToLine(line)
    clearSyncSource()
  }, [noteTopLine])

  const handlePreviewScrollLine = useCallback((line: number) => {
    noteTopLine(line)
    if (syncSourceRef.current === 'editor') return
    syncSourceRef.current = 'preview'
    editorRef.current?.scrollToLine(line)
    clearSyncSource()
  }, [noteTopLine])

  // drag-and-drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    if (e.dataTransfer.types.includes('Files')) setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault(); e.stopPropagation()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (!file) return
      const droppedPath = (file as File & { path: string }).path
      if (!droppedPath || !/\.(md|markdown|txt)$/i.test(droppedPath)) return
      await openPath(droppedPath)
    },
    [openPath]
  )

  // sash (divider) drag
  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragTarget.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      if (dragTarget.current === 'sidebar') {
        setSidebarWidth(Math.min(Math.max(e.clientX - rect.left - 48, 120), 600))
      } else if (dragTarget.current === 'split') {
        const sidebarW = showSidebar ? sidebarWidth : 0
        const outlineW = showOutline ? OUTLINE_WIDTH : 0
        const ratio = ((e.clientX - rect.left - 48 - sidebarW) / (rect.width - 48 - sidebarW - outlineW)) * 100
        setSplitRatio(Math.min(Math.max(ratio, 20), 80))
      }
    },
    [showSidebar, sidebarWidth, showOutline]
  )

  const onMouseUp = useCallback(() => {
    dragTarget.current = null
    setSashDragging(null)
  }, [])

  const target = pendingTarget?.tabId === activeTabId ? pendingTarget : null

  const editorProps = {
    ref: editorRef,
    content,
    onChange: handleContentChange,
    onScrollLine: handleEditorScrollLine,
    isDark,
    zoom,
  }
  const previewProps = {
    ref: previewRef,
    html: rendered.html,
    onScrollLine: handlePreviewScrollLine,
    isDark,
    zoom,
    filePath,
    onOpenFile: handleOpenLink,
    onNavigate: recordCurrentLocation,
    target,
    onTargetShown: clearPendingTarget,
  }

  // render
  return (
    <div
      data-theme={isDark ? 'dark' : 'light'}
      className="relative flex flex-col h-screen"
      style={{ color: 'var(--vsc-text)', background: 'var(--vsc-editor)', userSelect: dragTarget.current ? 'none' : undefined }}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* drop overlay */}
      {isDragOver && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            pointerEvents: 'none',
            background: 'var(--vsc-drop-bg)',
            border: '2px dashed var(--vsc-drop-border)',
          }}
        >
          <div style={{ fontSize: 40, opacity: 0.5, color: 'var(--vsc-accent)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <span style={{ color: 'var(--vsc-accent)', fontWeight: 600, fontSize: 14 }}>
            {t.drop.message}
          </span>
          <span style={{ color: 'var(--vsc-text-muted)', fontSize: 12 }}>
            {t.drop.accepts}
          </span>
        </div>
      )}

      {/* main workspace */}
      <div className="flex flex-1 overflow-hidden" ref={containerRef}>

        {/* activity bar */}
        <ActivityBar
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenFile={handleOpenFile}
          onOpenFolder={handleOpenFolder}
          onSave={handleSave}
          onSaveAs={handleSaveAs}
          onOpenRecent={handleOpenRecent}
          showOutline={showOutline}
          onToggleOutline={() => setShowOutline((v) => !v)}
          onPrint={handlePrint}
          onExportPdf={handleExportPdf}
          showSidebar={showSidebar}
          onToggleSidebar={() => setShowSidebar((v) => !v)}
          isDirty={isDirty}
          isDark={isDark}
          onToggleDark={() => setIsDark((v) => !v)}
          onAbout={() => setShowAbout(true)}
        />

        {/* sidebar */}
        {showSidebar && (
          <>
            <FileSidebar
              folderPath={folderPath}
              entries={folderEntries}
              activeFile={filePath}
              width={sidebarWidth}
              onFileClick={(fp) => { void openPath(fp) }}
              onOpenMatch={handleOpenMatch}
              searchFocusRequest={searchFocusRequest}
              onOpenFolder={handleOpenFolder}
              onClose={() => setShowSidebar(false)}
            />
            {/* sash handle between sidebar and editor */}
            <div
              className={`vsc-sash${sashDragging === 'sidebar' ? ' dragging' : ''}`}
              onMouseDown={() => { dragTarget.current = 'sidebar'; setSashDragging('sidebar') }}
            />
          </>
        )}

        {/* editor area */}
        <div className="flex flex-col flex-1 overflow-hidden" style={{ background: 'var(--vsc-editor)' }}>

          {/* tab bar */}
          <TabBar
            tabs={tabs}
            activeTabId={activeTabId}
            onSwitch={setActiveTabId}
            onNew={handleNewTab}
            onClose={handleCloseTab}
            onContextMenu={handleTabContextMenu}
            canGoBack={historyState.back}
            canGoForward={historyState.forward}
            onBack={goBack}
            onForward={goForward}
          />

          {/* content */}
          <div className="flex flex-1 overflow-hidden">

            {viewMode === 'preview' && (
              <div className="flex-1 overflow-hidden">
                <Preview key={activeTabId} {...previewProps} />
              </div>
            )}

            {viewMode === 'editor' && (
              <div className="flex-1 overflow-hidden">
                <Editor key={activeTabId} {...editorProps} />
              </div>
            )}

            {viewMode === 'split' && (
              <>
                <div style={{ width: `${splitRatio}%` }} className="overflow-hidden">
                  <Editor key={activeTabId} {...editorProps} />
                </div>
                {/* sash handle between editor and preview */}
                <div
                  className={`vsc-sash${sashDragging === 'split' ? ' dragging' : ''}`}
                  onMouseDown={() => { dragTarget.current = 'split'; setSashDragging('split') }}
                />
                <div style={{ width: `${100 - splitRatio}%` }} className="overflow-hidden">
                  <Preview key={activeTabId} {...previewProps} />
                </div>
              </>
            )}

            {showOutline && (
              <OutlinePanel headings={rendered.headings} activeLine={activeHeading} onSelect={handleSelectHeading} />
            )}
          </div>
        </div>
      </div>

      {/* status bar */}
      <StatusBar filePath={filePath} isDirty={isDirty} viewMode={viewMode}
        zoom={zoom} onZoomIn={zoomIn} onZoomOut={zoomOut} onZoomReset={zoomReset} />

      {/* about modal */}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  )
}
