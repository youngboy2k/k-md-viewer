const STORAGE_KEY = 'md-viewer-recent'
const MAX_RECENT = 10

export function getRecentFiles(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((path) => typeof path === 'string') : []
  } catch {
    return []
  }
}

function store(paths: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(paths))
  } catch { /* storage full — the list is only a convenience */ }
}

export function addRecentFile(path: string): void {
  store([path, ...getRecentFiles().filter((other) => other !== path)].slice(0, MAX_RECENT))
}

export function clearRecentFiles(): void {
  store([])
}
