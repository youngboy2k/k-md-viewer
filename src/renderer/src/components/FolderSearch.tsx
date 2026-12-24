import React, { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import type { SearchResult } from '../../../preload/index.d'

interface FolderSearchProps {
  folderPath: string
  /** Changes when the search shortcut is pressed */
  focusRequest: number
  onOpen: (filePath: string, line: number) => void
  /** The file tree, shown while the search field is empty */
  children: React.ReactNode
}

export default function FolderSearch({ folderPath, focusRequest, onOpen, children }: FolderSearchProps): React.JSX.Element {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null) // null = searching
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (focusRequest > 0) { inputRef.current?.focus(); inputRef.current?.select() }
  }, [focusRequest])

  useEffect(() => {
    setResult(null)
    const text = query.trim()
    if (!text) return
    let outdated = false
    const timer = setTimeout(async () => {
      const found = await window.api.searchFolder(folderPath, text)
      if (!outdated) setResult(found)
    }, 300)
    return () => { outdated = true; clearTimeout(timer) }
  }, [query, folderPath])

  const relative = (path: string): string => path.slice(folderPath.length).replace(/^[\\/]/, '')

  return (
    <>
      <div style={{ padding: '2px 8px 6px', flexShrink: 0 }}>
        <input
          ref={inputRef}
          className="panel-input"
          value={query}
          placeholder={t.nav.searchFolder}
          title={`${t.nav.searchFolder} (Ctrl+Shift+F)`}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') setQuery('') }}
        />
      </div>
      {!query.trim() ? children : (
        <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 8 }}>
          {!result && <div className="panel-note">{t.nav.searching}</div>}
          {result?.matches.length === 0 && <div className="panel-note">{t.nav.noMatches}</div>}
          {result?.matches.map((match, i) => (
            <React.Fragment key={`${match.filePath}:${match.line}`}>
              {match.filePath !== result.matches[i - 1]?.filePath && (
                <div className="search-file" title={match.filePath}>{relative(match.filePath)}</div>
              )}
              <button
                className="panel-row"
                style={{ paddingLeft: 20 }}
                title={match.text}
                onClick={() => onOpen(match.filePath, match.line)}
              >
                {match.text}
              </button>
            </React.Fragment>
          ))}
          {result?.limited && <div className="panel-note">{t.nav.searchLimited(result.matches.length)}</div>}
        </div>
      )}
    </>
  )
}
