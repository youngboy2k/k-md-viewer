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

  // merges a partial update into a tab
  const patchTab = useCallback((id: string, patch: Partial<Tab>) => {
    setTabs((prev) => prev.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab)))
  }, [])

  // open a file: switch to existing tab, reuse empty tab, or open a new one
  const openOrSwitchTab = useCallback(
    (fp: string, fileContent: string) => {
      const existing = tabs.find((tab) => tab.filePath === fp)
      if (existing) { setActiveTabId(existing.id); return }
      if (isEmptyTab(activeTab)) {
        patchTab(activeTabId, { filePath: fp, content: fileContent, isDirty: false }); return
      }
      const newTab = createTab(fileContent, fp)
      setTabs((prev) => [...prev, newTab])
      setActiveTabId(newTab.id)
    },
    [tabs, activeTab, activeTabId, patchTab]
  )

  const openOrSwitchTabRef = useRef(openOrSwitchTab)
  useEffect(() => { openOrSwitchTabRef.current = openOrSwitchTab }, [openOrSwitchTab])

  // tab operations
  const handleNewTab = useCallback(() => {
    const tab = createTab()
    setTabs((prev) => [...prev, tab])
    setActiveTabId(tab.id)
  }, [])

  const handleCloseTab = useCallback(
    async (id: string) => {
      const tab = tabs.find((tab) => tab.id === id)
      if (!tab) return

      if (tab.isDirty) {
        const name = tab.filePath?.split(/[\\/]/).pop() ?? t.toolbar.noFile
        const res = await window.api.confirm({
          title: t.dialog.unsavedTitle,
          message: t.dialog.unsavedMessage(name),
          buttons: [t.dialog.save, t.dialog.dontSave, t.dialog.cancel],
        })
        if (res === 2) return
        if (res === 0) {
          const saved = await window.api.saveFile(tab.filePath ?? '', tab.content)
          if (!saved) return
        }
      }

      setTabs((prev) => {
        const idx = prev.findIndex((tab) => tab.id === id)
        const next = prev.filter((tab) => tab.id !== id)
        if (next.length === 0) {
          const fresh = createTab()
          setActiveTabId(fresh.id)
          return [fresh]
        }
        if (id === activeTabId) setActiveTabId(next[Math.max(0, idx - 1)].id)
        return next
      })
    },
    [tabs, activeTabId, t]
  )

  // file and folder handlers
  const handleOpenFile = useCallback(async () => {
    const result = await window.api.openFile()
    if (result) openOrSwitchTab(result.filePath, result.content)
  }, [openOrSwitchTab])

  const handleOpenFolder = useCallback(async () => {
    const result = await window.api.openFolder()
    if (result) {
      setFolderPath(result.folderPath)
      setFolderEntries(result.entries)
      setShowSidebar(true)
    }
  }, [])

  const handleSave = useCallback(async () => {
    const saved = await window.api.saveFile(activeTab.filePath ?? '', activeTab.content)
    if (saved) patchTab(activeTabId, { filePath: saved, isDirty: false })
  }, [activeTab, activeTabId, patchTab])

  const handleSaveAs = useCallback(async () => {
    const saved = await window.api.saveFile('', activeTab.content)
    if (saved) patchTab(activeTabId, { filePath: saved, isDirty: false })
  }, [activeTab, activeTabId, patchTab])

  const handleFileClick = useCallback(
    async (fp: string) => {
      const result = await window.api.readFile(fp)
      openOrSwitchTab(result.filePath, result.content)
    },
    [openOrSwitchTab]
  )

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
  useEffect(() => {
    async function init(): Promise<void> {
      // 1. check if launched via file association
      const initialFilePath = await window.api.getInitialFile()

      // 2. restore tabs from session — use saved content as-is (no disk re-read)
      //    restores both new (unsaved) documents and in-progress edits
      let restoredTabs: Tab[] = []
      if (_session && _session.tabs.length > 0) {
        restoredTabs = _session.tabs.map((st) =>
          createTab(st.content, st.filePath, st.isDirty)
        )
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
          initialTab = createTab(r.content, r.filePath)
        } catch { /* read failed — ignore */ }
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
    init()
  }, [])

  // handle file-open events while the app is already running
  useEffect(() => {
    return window.api.onOpenFile((fp, fileContent) => {
      openOrSwitchTabRef.current(fp, fileContent)
    })
  }, [])

  // save session to localStorage (500ms debounce)
  useEffect(() => {
    clearTimeout(saveTimerRef.current)
    saveTimerRef.current = window.setTimeout(() => {
      const activeTabIndex = tabs.findIndex((tab) => tab.id === activeTabId)
      saveSession({
        // save all tabs including new documents — preserves content and isDirty
        tabs: tabs.map((tab) => ({
          filePath: tab.filePath,
          content: tab.content,
          isDirty: tab.isDirty,
        })),
        activeTabIndex: activeTabIndex >= 0 ? activeTabIndex : 0,
        viewMode,
        splitRatio,
        isDark,
        showSidebar,
        sidebarWidth,
        folderPath,
      })
    }, 500)
    return () => clearTimeout(saveTimerRef.current)
  }, [tabs, activeTabId, viewMode, splitRatio, isDark, showSidebar, sidebarWidth, folderPath])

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
      const result = await window.api.readFile(droppedPath)
      openOrSwitchTab(result.filePath, result.content)
    },
    [openOrSwitchTab]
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
              onFileClick={handleFileClick}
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
                <Preview key={activeTabId} content={content} isDark={isDark} filePath={filePath} />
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
