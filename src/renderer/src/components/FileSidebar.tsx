import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useI18n } from '../i18n'
import { IcFileSmall, IcFolder, IcFolderOpen, IcClose, IcChevronRight } from './Icons'
import FolderSearch from './FolderSearch'

interface FileEntry {
  name: string
  fullPath: string
  isDirectory: boolean
}

interface FileSidebarProps {
  folderPath: string | null
  entries: FileEntry[]
  activeFile: string | null
  width: number
  onFileClick: (filePath: string) => void
  /** Opens a search result; line is 0-based */
  onOpenMatch: (filePath: string, line: number) => void
  searchFocusRequest: number
  onOpenFolder: () => void
  onClose: () => void
}

// sort: directories first, then alphabetically
function sortEntries(entries: FileEntry[]): FileEntry[] {
  return [...entries].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  })
}

// visibility filter: skip dotfiles, allow directories, md/markdown/txt files only
function shouldShow(entry: FileEntry): boolean {
  if (entry.name.startsWith('.')) return false
  if (entry.isDirectory) return true
  return /\.(md|markdown|txt)$/i.test(entry.name)
}

// tree item props
interface TreeItemProps {
  entry: FileEntry
  depth: number
  activeFile: string | null
  expanded: Set<string>
  subEntries: Record<string, FileEntry[]>
  loading: Set<string>
  onFileClick: (path: string) => void
  onToggle: (path: string) => void
}

function TreeItem({
  entry,
  depth,
  activeFile,
  expanded,
  subEntries,
  loading,
  onFileClick,
  onToggle,
}: TreeItemProps) {
  const [hovered, setHovered] = useState(false)

  const isExpanded = expanded.has(entry.fullPath)
  const isLoading = loading.has(entry.fullPath)
  const isActive = !entry.isDirectory && activeFile === entry.fullPath

  // base indentation for this depth level
  const indent = 6 + depth * 14

  if (entry.isDirectory) {
    const children = subEntries[entry.fullPath] ?? []
    const visibleChildren = sortEntries(children).filter(shouldShow)

    return (
      <>
        {/* folder row */}
        <button
          onClick={() => onToggle(entry.fullPath)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          title={entry.fullPath}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            paddingLeft: indent,
            paddingRight: 8,
            height: 22,
            border: 'none',
            background: hovered ? 'var(--vsc-list-hover)' : 'transparent',
            color: 'var(--vsc-text)',
            cursor: 'pointer',
            textAlign: 'left',
            fontSize: 13,
            flexShrink: 0,
            transition: 'background 0.08s',
          }}
        >
          {/* expand/collapse arrow */}
          <span
            style={{
              display: 'inline-flex',
              flexShrink: 0,
              width: 14,
              justifyContent: 'center',
              color: 'var(--vsc-text-muted)',
              transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.15s ease',
            }}
          >
            <IcChevronRight size={11} />
          </span>

          {/* folder icon */}
          {isExpanded
            ? <IcFolderOpen size={14} style={{ flexShrink: 0, color: '#dcb67a' }} />
            : <IcFolder     size={14} style={{ flexShrink: 0, color: '#c09f5a' }} />
          }

          {/* folder name */}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginLeft: 3 }}>
            {isLoading ? `${entry.name}…` : entry.name}
          </span>
        </button>

        {/* children (recursive) */}
        {isExpanded && (
          visibleChildren.length === 0 && !isLoading
            ? (
              <div
                style={{
                  paddingLeft: indent + 14 + 3 + 14 + 3,
                  height: 20,
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--vsc-text-dim)',
                  fontSize: 11,
                  userSelect: 'none',
                }}
              >
                Empty
              </div>
            )
            : visibleChildren.map((child) => (
              <TreeItem
                key={child.fullPath}
                entry={child}
                depth={depth + 1}
                activeFile={activeFile}
                expanded={expanded}
                subEntries={subEntries}
                loading={loading}
                onFileClick={onFileClick}
                onToggle={onToggle}
              />
            ))
        )}
      </>
    )
  }

  // file row
  return (
    <button
      onClick={() => onFileClick(entry.fullPath)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={entry.fullPath}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        // align with folder content: arrow(14) + gap(3) + folder-icon(14) + gap(3)
        paddingLeft: indent + 14 + 3,
        paddingRight: 8,
        height: 22,
        border: 'none',
        background: isActive
          ? 'var(--vsc-list-active)'
          : hovered
            ? 'var(--vsc-list-hover)'
            : 'transparent',
        color: isActive ? '#ffffff' : 'var(--vsc-text)',
        cursor: 'pointer',
        textAlign: 'left',
        fontSize: 13,
        flexShrink: 0,
        transition: 'background 0.08s',
      }}
    >
      <IcFileSmall
        size={13}
        style={{ flexShrink: 0, color: isActive ? '#ffffff' : 'var(--vsc-accent)', opacity: isActive ? 1 : 0.75 }}
      />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {entry.name}
      </span>
    </button>
  )
}

// main component
export default function FileSidebar({
  folderPath,
  entries,
  activeFile,
  width,
  onFileClick,
  onOpenMatch,
  searchFocusRequest,
  onOpenFolder,
  onClose,
}: FileSidebarProps): React.JSX.Element {
  const { t } = useI18n()

  const [closeHovered, setCloseHovered] = useState(false)
  const [openHovered, setOpenHovered] = useState(false)

  // which folders are expanded
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  // loaded sub-entries keyed by folder path
  const [subEntries, setSubEntries] = useState<Record<string, FileEntry[]>>({})
  // folders currently being loaded
  const [loading, setLoading] = useState<Set<string>>(new Set())

  // ref to prevent duplicate in-flight requests
  const loadingPaths = useRef<Set<string>>(new Set())

  // reset tree state when the root folder changes
  useEffect(() => {
    setExpanded(new Set())
    setSubEntries({})
    setLoading(new Set())
    loadingPaths.current.clear()
  }, [folderPath])

  const folderName = folderPath ? folderPath.split(/[\\/]/).pop() ?? folderPath : ''
  const sortedRoot = sortEntries(entries).filter(shouldShow)

  // toggle a folder open/closed; lazy-loads its children on first open
  const handleToggle = useCallback(async (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(path) ? next.delete(path) : next.add(path)
      return next
    })

    // only fetch if not already loaded and not currently loading
    if (subEntries[path] === undefined && !loadingPaths.current.has(path)) {
      loadingPaths.current.add(path)
      setLoading((prev) => new Set(prev).add(path))
      try {
        const result = await window.api.readFolder(path)
        setSubEntries((prev) => ({ ...prev, [path]: result?.entries ?? [] }))
      } catch {
        setSubEntries((prev) => ({ ...prev, [path]: [] }))
      } finally {
        loadingPaths.current.delete(path)
        setLoading((prev) => {
          const next = new Set(prev)
          next.delete(path)
          return next
        })
      }
    }
  }, [subEntries])

  return (
    <div
      className="flex flex-col flex-shrink-0"
      style={{
        width,
        minWidth: 140,
        maxWidth: 600,
        background: 'var(--vsc-sidebar)',
        borderRight: '1px solid var(--vsc-border)',
        overflow: 'hidden',
      }}
    >
      {/* header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 8px 4px 12px',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--vsc-text)',
            opacity: 0.9,
          }}
        >
          {t.sidebar.title}
        </span>
        <button
          onClick={onClose}
          title={t.sidebar.close}
          onMouseEnter={() => setCloseHovered(true)}
          onMouseLeave={() => setCloseHovered(false)}
          style={{
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            borderRadius: 4,
            background: closeHovered ? 'rgba(128,128,128,0.2)' : 'transparent',
            color: 'var(--vsc-text-muted)',
            cursor: 'pointer',
          }}
        >
          <IcClose size={13} />
        </button>
      </div>

      {folderPath ? (
        <>
          {/* root folder name */}
          <div
            title={folderPath}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 8px 5px 12px',
              flexShrink: 0,
              userSelect: 'none',
            }}
          >
            <IcFolder size={14} style={{ flexShrink: 0, color: 'var(--vsc-accent)', opacity: 0.8 }} />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--vsc-text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {folderName}
            </span>
          </div>

          <FolderSearch key={folderPath} folderPath={folderPath} focusRequest={searchFocusRequest} onOpen={onOpenMatch}>
            {/* file tree */}
            <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 8 }}>
              {sortedRoot.length === 0 && (
                <div
                  style={{
                    padding: '12px 16px',
                    fontSize: 12,
                    color: 'var(--vsc-text-muted)',
                    textAlign: 'center',
                  }}
                >
                  {t.sidebar.noFiles}
                </div>
              )}
              {sortedRoot.map((entry) => (
                <TreeItem
                  key={entry.fullPath}
                  entry={entry}
                  depth={0}
                  activeFile={activeFile}
                  expanded={expanded}
                  subEntries={subEntries}
                  loading={loading}
                  onFileClick={onFileClick}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </FolderSearch>
        </>
      ) : (
        /* no folder selected */
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: 16,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: 'var(--vsc-text-muted)',
              textAlign: 'center',
              lineHeight: 1.5,
            }}
          >
            {t.sidebar.hint}
          </span>
          <button
            onClick={onOpenFolder}
            onMouseEnter={() => setOpenHovered(true)}
            onMouseLeave={() => setOpenHovered(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              border: '1px solid var(--vsc-border)',
              borderRadius: 2,
              background: openHovered ? 'var(--vsc-list-hover)' : 'transparent',
              color: 'var(--vsc-text)',
              fontSize: 12,
              cursor: 'pointer',
              transition: 'background 0.1s',
            }}
          >
            <IcFolder size={14} />
            {t.sidebar.openFolder.replace(/^📁\s*/, '')}
          </button>
        </div>
      )}
    </div>
  )
}
