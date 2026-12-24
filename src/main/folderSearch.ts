import { readdir, readFile, stat } from 'fs/promises'
import { join } from 'path'
import { decodeText } from './textFile'

export interface SearchMatch {
  filePath: string
  /** 0-based line number */
  line: number
  text: string
}

const MAX_MATCHES = 300
const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAX_TEXT_LENGTH = 200

/** Lists text documents below a folder, skipping hidden folders and node_modules; links are not followed */
async function* listDocuments(folder: string): AsyncGenerator<string> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => [])
  entries.sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    const path = join(folder, entry.name)
    if (entry.isDirectory()) yield* listDocuments(path)
    else if (entry.isFile() && /\.(md|markdown|txt)$/i.test(entry.name)) yield path
  }
}

/** Shortens a long line around the match */
function excerpt(line: string, index: number): string {
  const start = index > 60 ? index - 40 : 0
  const text = line.slice(start, start + MAX_TEXT_LENGTH).trim()
  return start > 0 ? `…${text}` : text
}

/** Case-insensitive search in all documents below a folder; stops early when `isCanceled` returns true */
export async function searchFolder(
  folder: string,
  query: string,
  isCanceled: () => boolean
): Promise<{ matches: SearchMatch[]; limited: boolean }> {
  const matches: SearchMatch[] = []
  const needle = query.toLowerCase()

  for await (const filePath of listDocuments(folder)) {
    if (isCanceled()) break
    try {
      if ((await stat(filePath)).size > MAX_FILE_BYTES) continue
      const lines = decodeText(await readFile(filePath)).split('\n')
      for (let line = 0; line < lines.length; line++) {
        const index = lines[line].toLowerCase().indexOf(needle)
        if (index < 0) continue
        if (matches.length === MAX_MATCHES) return { matches, limited: true }
        matches.push({ filePath, line, text: excerpt(lines[line], index) })
      }
    } catch { /* unreadable file or unsupported encoding — skip */ }
  }
  return { matches, limited: false }
}
