import { useEffect, useMemo, useRef, useState } from 'react'
import { EMPTY_DOCUMENT, renderMarkdown, type RenderedDocument } from './markdown'

/** Documents that render faster than this are updated on every keystroke */
const FAST_RENDER_MS = 15

/**
 * Renders the active document. For documents that are slow to render, the update waits for a short
 * pause in typing so that the editor stays responsive.
 */
export function useRenderedDocument(tabId: string, content: string, enabled: boolean): RenderedDocument {
  const [settled, setSettled] = useState(content)
  const shown = useRef({ tabId, content })
  const cost = useRef(0)

  const wait =
    shown.current.tabId === tabId &&
    shown.current.content !== content &&
    cost.current > FAST_RENDER_MS &&
    settled !== content
  const source = wait ? shown.current.content : content
  shown.current = { tabId, content: source }

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setSettled(content), Math.min(Math.max(cost.current * 2, 150), 600))
    return () => clearTimeout(timer)
  }, [wait, content])

  return useMemo(() => {
    if (!enabled) return EMPTY_DOCUMENT
    const start = performance.now()
    const result = renderMarkdown(source)
    cost.current = performance.now() - start
    return result
  }, [source, enabled])
}
