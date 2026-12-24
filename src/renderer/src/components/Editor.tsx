import React, { useCallback, useLayoutEffect, useMemo, useRef, forwardRef, useImperativeHandle } from 'react'
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'
import { openSearchPanel } from '@codemirror/search'
import { EditorView } from 'codemirror'

export interface EditorHandle {
  scrollToLine: (line: number) => void
  openFind: () => void
}

interface EditorProps {
  content: string
  onChange: (value: string) => void
  onScrollLine?: (line: number) => void
  isDark: boolean
  /** Zoom level in percent */
  zoom: number
}

const lightTheme = EditorView.theme({
  '&': { backgroundColor: '#ffffff', height: '100%' },
  '.cm-scroller': { fontFamily: "'Cascadia Code', 'JetBrains Mono', 'Fira Code', monospace", fontSize: '14px', lineHeight: '1.7' },
  '.cm-content': { padding: '16px' },
  '.cm-gutters': { backgroundColor: '#f3f3f3', borderRight: '1px solid #e7e7e7', color: '#aaaaaa' },
  '.cm-activeLineGutter': { backgroundColor: '#ebebeb' },
  '.cm-activeLine': { backgroundColor: 'rgba(0,0,0,0.04)' },
})

const darkTheme = EditorView.theme({
  '&': { backgroundColor: '#1e1e1e', height: '100%' },
  '.cm-scroller': { fontFamily: "'Cascadia Code', 'JetBrains Mono', 'Fira Code', monospace", fontSize: '14px', lineHeight: '1.7' },
  '.cm-content': { padding: '16px' },
  '.cm-gutters': { backgroundColor: '#1e1e1e', borderRight: '1px solid #3c3c3c', color: '#555555' },
  '.cm-activeLineGutter': { backgroundColor: '#282828' },
  '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.03)' },
})

// Font size instead of CSS zoom: CodeMirror's mouse position math does not support zoom.
// Cached because every EditorView.theme() call adds a stylesheet to the page.
const zoomThemes = new Map<number, ReturnType<typeof EditorView.theme>>()
function zoomTheme(zoom: number): ReturnType<typeof EditorView.theme> {
  let theme = zoomThemes.get(zoom)
  if (!theme) {
    theme = EditorView.theme({ '.cm-scroller': { fontSize: `${(14 * zoom) / 100}px` } })
    zoomThemes.set(zoom, theme)
  }
  return theme
}

const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(
  { content, onChange, onScrollLine, isDark, zoom },
  ref
) {
  const cmRef = useRef<ReactCodeMirrorRef>(null)
  const syncingRef = useRef(false)
  const handleChange = useCallback((val: string) => { if (!syncingRef.current) onChange(val) }, [onChange])

  // Content that changed outside the editor (reloaded file): apply only the part that differs.
  // @uiw/react-codemirror would replace the whole document, losing the scroll and cursor position.
  useLayoutEffect(() => {
    const view = cmRef.current?.view
    if (!view) return
    const old = view.state.doc.toString()
    if (old === content) return
    const shorter = Math.min(old.length, content.length)
    let start = 0
    while (start < shorter && old[start] === content[start]) start++
    let same = 0 // length of the common ending
    while (same < shorter - start && old[old.length - 1 - same] === content[content.length - 1 - same]) same++
    syncingRef.current = true
    try {
      view.dispatch({
        changes: { from: start, to: old.length - same, insert: content.slice(start, content.length - same) }
      })
    } finally {
      syncingRef.current = false
    }
  }, [content])

  // preview → editor: scroll CodeMirror to a specific line
  useImperativeHandle(ref, () => ({
    scrollToLine(line: number) {
      const view = cmRef.current?.view
      if (!view) return
      const totalLines = view.state.doc.lines
      const targetLine = Math.min(Math.max(line + 1, 1), totalLines) // convert to 1-indexed
      const pos = view.state.doc.line(targetLine).from
      view.dispatch({
        effects: EditorView.scrollIntoView(pos, { y: 'start' })
      })
    },
    openFind() {
      if (cmRef.current?.view) openSearchPanel(cmRef.current.view)
    }
  }))

  // editor scroll → read the top-visible line (0-indexed)
  const scrollExtension = useMemo(() => {
    if (!onScrollLine) return []
    return [
      EditorView.domEventHandlers({
        scroll(_event, view) {
          // visibleRanges includes pre-render buffers so it reports a line above the actual top.
          // lineBlockAtHeight(scrollTop) gives the exact line at the current scroll position.
          const block = view.lineBlockAtHeight(view.scrollDOM.scrollTop)
          const line = view.state.doc.lineAt(block.from).number - 1 // 0-indexed
          onScrollLine(line)
        }
      })
    ]
  }, [onScrollLine])

  // stable array: a new one would make CodeMirror reconfigure itself on every render
  const extensions = useMemo(() => [
    markdown({ base: markdownLanguage, codeLanguages: languages }),
    zoomTheme(zoom), // before the base theme so that it takes precedence
    isDark ? darkTheme : lightTheme,
    EditorView.lineWrapping,
    ...scrollExtension
  ], [zoom, isDark, scrollExtension])

  return (
    <div className="h-full overflow-hidden">
      <CodeMirror
        ref={cmRef}
        value={content}
        height="100%"
        extensions={extensions}
        theme={isDark ? oneDark : 'light'}
        onChange={handleChange}
        style={{ height: '100%' }}
      />
    </div>
  )
})

export default Editor
