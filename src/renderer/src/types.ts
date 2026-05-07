export type ViewMode = 'preview' | 'split' | 'editor'

export const DEFAULT_CONTENT = ``

export interface Tab {
  id: string
  filePath: string | null
  content: string
  isDirty: boolean
}

/** Creates a new tab object with a random ID */
export function createTab(content = DEFAULT_CONTENT, filePath: string | null = null, isDirty = false): Tab {
  return { id: crypto.randomUUID(), filePath, content, isDirty }
}

/** Returns true if the tab has no file and no unsaved changes */
export function isEmptyTab(tab: Tab): boolean {
  return tab.filePath === null && !tab.isDirty
}
