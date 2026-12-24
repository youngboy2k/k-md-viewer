import React, { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { IcClose } from './Icons'

interface FindBarProps {
  /** Changes when the find shortcut is pressed again */
  request: number
  /** The search is repeated when the document changes */
  html: string
  contentRef: React.RefObject<HTMLDivElement>
  scrollRef: React.RefObject<HTMLDivElement>
  onClose: () => void
}

const BLOCKS = 'p,li,h1,h2,h3,h4,h5,h6,td,th,pre,summary,dt,dd,div'
const SKIPPED = '.code-block-header,style,script,.katex'

/** Finds all occurrences below `root`, also across inline elements such as bold text */
function findRanges(root: HTMLElement, query: string): Range[] {
  const nodes: { node: Text; start: number }[] = []
  let text = ''
  let lastBlock: Element | null = null
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const parent = node.parentElement
    if (!parent || parent.closest(SKIPPED)) continue
    const block = parent.closest(BLOCKS)
    if (block !== lastBlock) text += '\n' // no matches across paragraphs
    lastBlock = block
    nodes.push({ node, start: text.length })
    text += node.data
  }

  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  const ranges: Range[] = []
  let n = 0
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length
    while (n + 1 < nodes.length && nodes[n + 1].start <= match.index) n++
    let last = n
    while (last + 1 < nodes.length && nodes[last + 1].start < end) last++
    const range = document.createRange()
    range.setStart(nodes[n].node, match.index - nodes[n].start)
    range.setEnd(nodes[last].node, end - nodes[last].start)
    ranges.push(range)
  }
  return ranges
}

/** Search in the preview. Uses the CSS highlight API, which leaves the document's elements untouched. */
export default function FindBar({ request, html, contentRef, scrollRef, onClose }: FindBarProps): React.JSX.Element {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [ranges, setRanges] = useState<Range[]>([])
  const [current, setCurrent] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const revealRef = useRef(false) // scroll only for user actions, not when the document changes

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select() }, [request])

  useEffect(() => {
    const found = query && contentRef.current ? findRanges(contentRef.current, query) : []
    setRanges(found)
    setCurrent((index) => Math.min(index, Math.max(0, found.length - 1)))
  }, [query, html, contentRef])

  useEffect(() => {
    const range = ranges[current]
    CSS.highlights.set('find', new Highlight(...ranges))
    CSS.highlights.set('find-current', new Highlight(...(range ? [range] : [])))
    const scroller = scrollRef.current
    if (range && scroller && revealRef.current) {
      const closed = range.startContainer.parentElement?.closest('details:not([open])')
      if (closed) (closed as HTMLDetailsElement).open = true
      const rect = range.getBoundingClientRect()
      const view = scroller.getBoundingClientRect()
      if (rect.top < view.top + 50 || rect.bottom > view.bottom) {
        scroller.scrollTop += rect.top - view.top - view.height / 3
      }
    }
    revealRef.current = false
  }, [ranges, current, scrollRef])

  useEffect(() => () => {
    CSS.highlights.delete('find')
    CSS.highlights.delete('find-current')
  }, [])

  const step = (delta: number): void => {
    if (ranges.length === 0) return
    revealRef.current = true
    setCurrent((current + delta + ranges.length) % ranges.length)
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.nativeEvent.isComposing) return // Enter that finishes Korean/Japanese/Chinese input
    if (e.key === 'Escape') { e.preventDefault(); onClose() }
    if (e.key === 'Enter' || e.key === 'F3') { e.preventDefault(); step(e.shiftKey ? -1 : 1) }
  }

  return (
    <div className="find-bar" onKeyDown={handleKeyDown}>
      <input
        ref={inputRef}
        value={query}
        placeholder={t.nav.find}
        onChange={(e) => { revealRef.current = true; setQuery(e.target.value); setCurrent(0) }}
      />
      <span className="find-count">
        {query && (ranges.length ? `${current + 1} / ${ranges.length}` : t.nav.noMatches)}
      </span>
      <button onClick={() => step(-1)} title="Shift+Enter">↑</button>
      <button onClick={() => step(1)} title="Enter">↓</button>
      <button onClick={onClose} title="Esc"><IcClose size={12} /></button>
    </div>
  )
}
