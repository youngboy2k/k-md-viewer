import React, { useState, useEffect, useLayoutEffect, useRef, forwardRef, useImperativeHandle, useCallback } from 'react'
import { useI18n } from '../i18n'
import { findAnchor, loadLocalImages, resolveLocalPath } from '../markdown'
import { renderDiagrams } from '../diagrams'
import FindBar from './FindBar'
import hljsDark from 'highlight.js/styles/atom-one-dark.css?inline'
import hljsLight from 'highlight.js/styles/atom-one-light.css?inline'

export interface PreviewHandle {
  scrollToLine: (line: number) => void
  openFind: () => void
}

export interface ScrollTarget {
  anchor?: string
  /** 0-based source line */
  line?: number
}

interface PreviewProps {
  /** Sanitized HTML from renderMarkdown() */
  html: string
  isDark: boolean
  /** Zoom level in percent */
  zoom: number
  filePath?: string | null
  onScrollLine?: (line: number) => void
  /** Called with a local path when a link to another text document is clicked */
  onOpenFile?: (path: string, anchor?: string) => void
  /** Position to show after the document was opened through a link, search result or history */
  target?: ScrollTarget | null
  onTargetShown?: () => void
  /** Called before an in-document link moves the view */
  onNavigate?: () => void
}

const Preview = forwardRef<PreviewHandle, PreviewProps>(function Preview(
  { html, isDark, zoom, filePath, onScrollLine, onOpenFile, target, onTargetShown, onNavigate },
  ref
) {
  const { t } = useI18n()
  const [findRequest, setFindRequest] = useState(0) // 0 = closed; each request focuses the field again

  // swap the highlight.js theme stylesheet when dark/light mode changes
  useEffect(() => {
    let style = document.getElementById('hljs-theme') as HTMLStyleElement | null
    if (!style) {
      style = document.createElement('style')
      style.id = 'hljs-theme'
      document.head.appendChild(style)
    }
    style.textContent = isDark ? hljsDark : hljsLight
  }, [isDark])
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const topBlock = useRef<{ el: HTMLElement; ratio: number } | null>(null)

  const scrollToLine = useCallback((line: number) => {
    const container = scrollContainerRef.current
    const content = contentRef.current
    if (!container || !content) return
    if (line <= 0) { container.scrollTop = 0; return }

    const elements = Array.from(content.querySelectorAll<HTMLElement>('[data-line]'))
    if (elements.length === 0) return

    const containerTop = container.getBoundingClientRect().top

    // find the elements just before and after the target line
    let before = elements[0]
    let after = elements[elements.length - 1]
    for (let i = 0; i < elements.length; i++) {
      const elLine = parseInt(elements[i].dataset.line ?? '0', 10)
      if (elLine <= line) before = elements[i]
      else { after = elements[i]; break }
    }

    const beforeLine = parseInt(before.dataset.line ?? '0', 10)
    const afterLine = parseInt(after.dataset.line ?? '0', 10)
    const beforeTop = before.getBoundingClientRect().top - containerTop + container.scrollTop
    const afterTop = after.getBoundingClientRect().top - containerTop + container.scrollTop

    // linearly interpolate between the two surrounding blocks
    let targetScrollTop: number
    if (before === after || afterLine === beforeLine) {
      targetScrollTop = beforeTop
    } else {
      const ratio = (line - beforeLine) / (afterLine - beforeLine)
      targetScrollTop = beforeTop + ratio * (afterTop - beforeTop)
    }

    container.scrollTop = targetScrollTop
  }, [])

  useImperativeHandle(ref, () => ({
    scrollToLine,
    openFind: () => setFindRequest((n) => n + 1),
  }), [scrollToLine])

  // preview scroll → find the topmost visible data-line
  const handleScroll = useCallback(() => {
    if (!contentRef.current || !scrollContainerRef.current) return
    const containerRect = scrollContainerRef.current.getBoundingClientRect()
    const elements = Array.from(contentRef.current.querySelectorAll<HTMLElement>('[data-line]'))
    for (const el of elements) {
      const rect = el.getBoundingClientRect()
      if (rect.bottom >= containerRect.top) {
        topBlock.current = { el, ratio: rect.height ? (containerRect.top - rect.top) / rect.height : 0 }
        onScrollLine?.(parseInt(el.dataset.line ?? '0', 10))
        break
      }
    }
  }, [onScrollLine])

  useEffect(() => {
    const content = contentRef.current
    if (!content) return

    content.querySelectorAll<HTMLElement>('.copy-btn').forEach((btn) => {
      btn.textContent = t.code.copy
      btn.onclick = async () => {
        const wrapper = btn.closest<HTMLElement>('.code-block-wrapper')
        if (!wrapper) return
        await navigator.clipboard.writeText(decodeURIComponent(wrapper.dataset.raw ?? ''))
        btn.textContent = t.code.copied
        setTimeout(() => { btn.textContent = t.code.copy }, 1500)
      }
    })
  }, [html, t.code.copy, t.code.copied])

  // links: anchors scroll, local documents open in a tab, the rest goes to the main process
  // (will-navigate), which opens web links in the system browser
  const handleClick = useCallback((e: React.MouseEvent) => {
    const href = (e.target as Element).closest('a')?.getAttribute('href')
    if (!href) return
    if (href.startsWith('#')) {
      e.preventDefault()
      const heading = contentRef.current && findAnchor(contentRef.current, href.slice(1))
      if (!heading) return
      onNavigate?.()
      heading.scrollIntoView({ behavior: 'smooth' })
      return
    }
    const path = filePath ? resolveLocalPath(href, filePath) : null
    if (path && /\.(md|markdown|txt)$/i.test(path)) {
      e.preventDefault()
      const hash = href.indexOf('#')
      onOpenFile?.(path, hash >= 0 ? href.slice(hash + 1) : undefined)
    }
  }, [filePath, onOpenFile, onNavigate])

  useEffect(() => {
    if (!target || !contentRef.current) return
    if (target.anchor) findAnchor(contentRef.current, target.anchor)?.scrollIntoView()
    else if (target.line !== undefined) scrollToLine(target.line)
    onTargetShown?.()
  }, [target, onTargetShown, scrollToLine])

  useEffect(() => {
    if (contentRef.current) void renderDiagrams(contentRef.current, isDark)
  }, [html, isDark])

  // Loaded images are cached so that typing does not re-read them; reopening the tab refreshes them.
  const imageCache = useRef(new Map<string, string>())
  useLayoutEffect(() => {
    if (contentRef.current && filePath) void loadLocalImages(contentRef.current, filePath, imageCache.current)
  }, [html, filePath])

  // keep the same text at the top when the zoom level changes
  useLayoutEffect(() => {
    const container = scrollContainerRef.current
    if (!container || !topBlock.current?.el.isConnected) return
    const { el, ratio } = topBlock.current
    const rect = el.getBoundingClientRect()
    container.scrollTop += rect.top - container.getBoundingClientRect().top + ratio * rect.height
  }, [zoom])

  // zoom goes on a wrapper so that the scroll container and its content share one coordinate system
  return (
    <div className="relative h-full">
      {findRequest > 0 && (
        <FindBar
          request={findRequest}
          html={html}
          contentRef={contentRef}
          scrollRef={scrollContainerRef}
          onClose={() => setFindRequest(0)}
        />
      )}
      <div className="h-full" style={{ zoom: zoom / 100 }}>
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto"
          style={{ background: 'var(--vsc-editor)', color: 'var(--vsc-text)' }}
        >
          <div
            ref={contentRef}
            onClick={handleClick}
            className="md-preview mx-auto max-w-3xl px-8 py-6"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  )
})

export default Preview
