import React, { useCallback, useMemo, useRef, forwardRef, useImperativeHandle } from 'react'
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from 'codemirror'

export interface EditorHandle {
  scrollToLine: (line: number) => void
}

interface EditorProps {
  content: string
  onChange: (value: string) => void
  onScrollLine?: (line: number) => void
  isDark: boolean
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

const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(
  { content, onChange, onScrollLine, isDark },
  ref
) {
  const cmRef = useRef<ReactCodeMirrorRef>(null)
  const handleChange = useCallback((val: string) => onChange(val), [onChange])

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

  return (
    <div className="h-full overflow-hidden">
      <CodeMirror
        ref={cmRef}
        value={content}
        height="100%"
        extensions={[
          markdown({ base: markdownLanguage, codeLanguages: languages }),
          isDark ? darkTheme : lightTheme,
          EditorView.lineWrapping,
          ...scrollExtension
        ]}
        theme={isDark ? oneDark : 'light'}
        onChange={handleChange}
        style={{ height: '100%' }}
      />
    </div>
  )
})

export default Editor
