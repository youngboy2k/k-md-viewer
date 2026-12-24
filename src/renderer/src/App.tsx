import React, { useState, useCallback, useEffect, useRef } from 'react'
import ActivityBar from './components/ActivityBar'
import TabBar from './components/TabBar'
import StatusBar from './components/StatusBar'
import Editor, { EditorHandle } from './components/Editor'
import Preview, { PreviewHandle } from './components/Preview'
import FileSidebar from './components/FileSidebar'
import AboutModal from './components/AboutModal'
import { useI18n } from './i18n'
import { Tab, ViewMode, createTab, isEmptyTab } from './types'
import { loadSession, saveSession } from './session'
import type { TextFile } from '../../preload/index.d'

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
    ({ filePath: fp, content: fileContent, mtimeMs }: TextFile) => {
      const current = tabsRef.current
      const existing = current.find((tab) => tab.filePath === fp)
      if (existing) {
        // refresh from disk unless there are edits; those are checked for conflicts on save
        if (!existing.isDirty) patchTab(existing.id, { content: fileContent, mtimeMs })
        setActiveTabId(existing.id)
        return
      }
      const active = current.find((tab) => tab.id === activeTabIdRef.current)
      if (active && isEmptyTab(active)) {
        patchTab(active.id, { filePath: fp, content: fileContent, isDirty: false, mtimeMs })
        return
      }
      const newTab = createTab(fileContent, fp, false, mtimeMs)
      setTabs((prev) => [...prev, newTab])
      setActiveTabId(newTab.id)
    },
    [patchTab]
  )

  // heading to scroll to once the linked document is shown
  const [pendingAnchor, setPendingAnchor] = useState<{ filePath: string; anchor: string } | null>(null)
  const clearPendingAnchor = useCallback(() => setPendingAnchor(null), [])

  const openPath = useCallback(async (fp: string, anchor?: string) => {
    try {
      const file = await window.api.readFile(fp)
      openOrSwitchTab(file)
      setPendingAnchor(anchor ? { filePath: file.filePath, anchor } : null)
    } catch (e) {
      await showError(t.dialog.openFailed(fp.split(/[\\/]/).pop() ?? fp), e)
    }
  }, [openOrSwitchTab, showError, t])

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

  const handleCloseTab = useCallback(
    async (id: string) => {
      const tab = tabsRef.current.find((item) => item.id === id)
      if (!tab) return

      if (tab.isDirty) {
        const res = await window.api.confirm({
          title: t.dialog.unsavedTitle,
          message: t.dialog.unsavedMessage(tabName(tab)),
          buttons: [t.dialog.save, t.dialog.dontSave, t.dialog.cancel],
        })
        if (res === 2) return
        if (res === 0) {
          if (!(await saveTab(id))) return
          // typed while saving: keep the tab open
          if (tabsRef.current.find((item) => item.id === id)?.content !== tab.content) return
        }
      }

      const current = tabsRef.current
      const idx = current.findIndex((item) => item.id === id)
      if (idx < 0) return
      const next = current.filter((item) => item.id !== id)
      if (next.length === 0) next.push(createTab())
      if (id === activeTabIdRef.current) setActiveTabId(next[Math.max(0, idx - 1)].id)
      setTabs(next)
    },
    [saveTab, tabName, t]
  )

  // file and folder handlers
  const handleOpenFile = useCallback(async () => {
    const fp = await window.api.openFile()
    if (fp) await openPath(fp)
  }, [openPath])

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

  const handleContentChange = useCallback(
    (val: string) => { patchTab(activeTabId, { content: val, isDirty: true }) },
    [activeTabId, patchTab]
  )

  // keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      if (e.ctrlKey && e.key === 'o') { e.preventDefault(); handleOpenFile() }
      if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); handleSaveAs() }
      if (e.ctrlKey && !e.shiftKey && e.key === 's') { e.preventDefault(); handleSave() }
      if (e.ctrlKey && e.key === '\\') { e.preventDefault(); setShowSidebar((v) => !v) }
      if (e.ctrlKey && e.key === 't') { e.preventDefault(); handleNewTab() }
      if (e.ctrlKey && e.key === 'w') { e.preventDefault(); handleCloseTab(activeTabId) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleOpenFile, handleSave, handleSaveAs, handleNewTab, handleCloseTab, activeTabId])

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
  })
  const persistSessionRef = useRef(persistSession)
  persistSessionRef.current = persistSession

  useEffect(() => {
    if (!ready) return
    saveTimerRef.current = window.setTimeout(() => persistSessionRef.current(), 500)
    return () => clearTimeout(saveTimerRef.current)
  }, [ready, tabs, activeTabId, viewMode, splitRatio, isDark, showSidebar, sidebarWidth, folderPath])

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
    if (syncSourceRef.current === 'preview') return
    syncSourceRef.current = 'editor'
    previewRef.current?.scrollToLine(line)
    clearSyncSource()
  }, [])

  const handlePreviewScrollLine = useCallback((line: number) => {
    if (syncSourceRef.current === 'editor') return
    syncSourceRef.current = 'preview'
    editorRef.current?.scrollToLine(line)
    clearSyncSource()
  }, [])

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
        const ratio = ((e.clientX - rect.left - 48 - sidebarW) / (rect.width - 48 - sidebarW)) * 100
        setSplitRatio(Math.min(Math.max(ratio, 20), 80))
      }
    },
    [showSidebar, sidebarWidth]
  )

  const onMouseUp = useCallback(() => {
    dragTarget.current = null
    setSashDragging(null)
  }, [])

  const anchor = pendingAnchor?.filePath === filePath ? pendingAnchor?.anchor : null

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
              onFileClick={openPath}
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
          />

          {/* content */}
          <div className="flex flex-1 overflow-hidden">

            {viewMode === 'preview' && (
              <div className="flex-1 overflow-hidden">
                <Preview key={activeTabId} content={content} isDark={isDark} filePath={filePath} onOpenFile={openPath} anchor={anchor} onAnchorShown={clearPendingAnchor} />
              </div>
            )}

            {viewMode === 'editor' && (
              <div className="flex-1 overflow-hidden">
                <Editor key={activeTabId} content={content} onChange={handleContentChange} isDark={isDark} />
              </div>
            )}

            {viewMode === 'split' && (
              <>
                <div style={{ width: `${splitRatio}%` }} className="overflow-hidden">
                  <Editor
                    key={activeTabId}
                    ref={editorRef}
                    content={content}
                    onChange={handleContentChange}
                    onScrollLine={handleEditorScrollLine}
                    isDark={isDark}
                  />
                </div>
                {/* sash handle between editor and preview */}
                <div
                  className={`vsc-sash${sashDragging === 'split' ? ' dragging' : ''}`}
                  onMouseDown={() => { dragTarget.current = 'split'; setSashDragging('split') }}
                />
                <div style={{ width: `${100 - splitRatio}%` }} className="overflow-hidden">
                  <Preview
                    key={activeTabId}
                    ref={previewRef}
                    content={content}
                    onScrollLine={handlePreviewScrollLine}
                    isDark={isDark}
                    filePath={filePath}
                    onOpenFile={openPath}
                    anchor={anchor}
                    onAnchorShown={clearPendingAnchor}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* status bar */}
      <StatusBar filePath={filePath} isDirty={isDirty} viewMode={viewMode} />

      {/* about modal */}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  )
}
