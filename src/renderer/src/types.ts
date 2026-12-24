export type ViewMode = 'preview' | 'split' | 'editor'

export const DEFAULT_CONTENT = ``

export interface Tab {
  id: string
  filePath: string | null
  content: string
  isDirty: boolean
  /** File mtime when last read or written by the app; null = unknown or never saved */
  mtimeMs: number | null
}

/** Creates a new tab object with a random ID */
export function createTab(content = DEFAULT_CONTENT, filePath: string | null = null, isDirty = false, mtimeMs: number | null = null): Tab {
  return { id: crypto.randomUUID(), filePath, content, isDirty, mtimeMs }
}

/** Returns true if the tab has no file and no unsaved changes */
export function isEmptyTab(tab: Tab): boolean {
  return tab.filePath === null && !tab.isDirty
}
