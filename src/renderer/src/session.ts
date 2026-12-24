import type { ViewMode } from './types'

const SESSION_KEY = 'md-viewer-session'
const SESSION_VERSION = 2   // v1: filePath only → v2: added content and isDirty

export interface SessionTab {
  filePath: string | null  // null means an unsaved new document
  content: string          // current text including unsaved edits
  isDirty: boolean         // true when there are unsaved changes
  mtimeMs?: number | null  // file mtime the content is based on (absent in older sessions)
}

export interface SessionData {
  version: number
  tabs: SessionTab[]
  /** Index of the last active tab within the tabs array */
  activeTabIndex: number
  viewMode: ViewMode
  splitRatio: number
  isDark: boolean
  showSidebar: boolean
  sidebarWidth: number
  folderPath: string | null
  showOutline?: boolean    // absent in older sessions
  zoom?: number            // percent (absent in older sessions)
}

/** Returns false if the session could not be stored (e.g. quota exceeded) */
export function saveSession(data: Omit<SessionData, 'version'>): boolean {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...data, version: SESSION_VERSION }))
    return true
  } catch {
    return false
  }
}

export function loadSession(): SessionData | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SessionData
    // discard session if version does not match
    if (!parsed || parsed.version !== SESSION_VERSION) return null
    return parsed
  } catch {
    return null
  }
}
