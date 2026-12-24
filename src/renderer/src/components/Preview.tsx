import React, { useMemo, useEffect, useRef, forwardRef, useImperativeHandle, useCallback } from 'react'
import MarkdownIt from 'markdown-it'
import markdownItAnchor from 'markdown-it-anchor'
import markdownItTaskLists from 'markdown-it-task-lists'
import hljs from 'highlight.js'
import { useI18n } from '../i18n'
import hljsDark from 'highlight.js/styles/atom-one-dark.css?inline'
import hljsLight from 'highlight.js/styles/atom-one-light.css?inline'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
})
  .use(markdownItAnchor, { slugify: (s) => encodeURIComponent(s) })
  .use(markdownItTaskLists, { enabled: true })

// code fence: render with data-line attribute and a copy button
md.renderer.rules.fence = (tokens, idx) => {
  const token = tokens[idx]
  const lang = token.info.trim()
  const raw = token.content
  const line = token.map ? token.map[0] : null
  const lineAttr = line !== null ? ` data-line="${line}"` : ''
  const langLabel = lang || 'text'
  const highlighted =
    lang && hljs.getLanguage(lang)
      ? hljs.highlight(raw, { language: lang, ignoreIllegals: true }).value
      : md.utils.escapeHtml(raw)
  return (
    `<div class="code-block-wrapper"${lineAttr} data-raw="${encodeURIComponent(raw)}">` +
    `<div class="code-block-header"><span class="code-lang">${langLabel}</span>` +
    `<button class="copy-btn" type="button">Copy</button></div>` +
    `<pre class="hljs rounded-b-lg p-4 overflow-x-auto !mt-0"><code>${highlighted}</code></pre>` +
    `</div>`
  )
}

// inject data-line on all top-level block tokens (headings, paragraphs, blockquotes, etc.)
md.core.ruler.push('inject_line_numbers', (state) => {
  for (const token of state.tokens) {
    if (token.map && token.level === 0) {
      token.attrSet('data-line', String(token.map[0]))
    }
  }
})

export interface PreviewHandle {
  scrollToLine: (line: number) => void
}

interface PreviewProps {
  content: string
  isDark: boolean
  filePath?: string | null
  onScrollLine?: (line: number) => void
}



const Preview = forwardRef<PreviewHandle, PreviewProps>(function Preview(
  { content, isDark, filePath, onScrollLine },
  ref
) {
  const { t } = useI18n()
  const html = useMemo(() => md.render(content), [content])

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

  useImperativeHandle(ref, () => ({
    scrollToLine(line: number) {
      const container = scrollContainerRef.current
      const content = contentRef.current
      if (!container || !content) return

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
    }
  }))

  // preview scroll → find the topmost visible data-line
  const handleScroll = useCallback(() => {
    if (!onScrollLine || !contentRef.current || !scrollContainerRef.current) return
    const containerRect = scrollContainerRef.current.getBoundingClientRect()
    const elements = Array.from(contentRef.current.querySelectorAll<HTMLElement>('[data-line]'))
    for (const el of elements) {
      if (el.getBoundingClientRect().bottom >= containerRect.top) {
        onScrollLine(parseInt(el.dataset.line ?? '0', 10))
        break
      }
    }
  }, [onScrollLine])

  useEffect(() => {
    const content = contentRef.current
    if (!content) return

    content.querySelectorAll<HTMLElement>('a[href^="#"]').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault()
        const id = decodeURIComponent(a.getAttribute('href')!.slice(1))
        content.querySelector(`[id="${id}"]`)?.scrollIntoView({ behavior: 'smooth' })
      }
    })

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

  // Replace relative <img> src with data URLs via IPC (works in both dev and prod)
  useEffect(() => {
    const container = contentRef.current
    if (!container || !filePath) return

    const normalized = filePath.replace(/\\/g, '/')
    const baseUrl = `file:///${normalized.replace(/^\//, '')}`

    container.querySelectorAll<HTMLImageElement>('img[src]').forEach(async (img) => {
      const src = img.getAttribute('src') ?? ''
      if (!src || /^(https?:|data:|blob:)/.test(src)) return
      try {
        const resolved = new URL(src, baseUrl)
        // Strip leading slash before Windows drive letter: /C:/... → C:/...
        const absPath = resolved.pathname.replace(/^\/([A-Za-z]:)/, '$1')
        const dataUrl = await window.api.imageToDataUrl(absPath)
        if (dataUrl) img.src = dataUrl
      } catch {
        // ignore unresolvable paths
      }
    })
  }, [html, filePath])

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="h-full overflow-y-auto"
      style={{ background: 'var(--vsc-editor)', color: 'var(--vsc-text)' }}
    >
      <div
        ref={contentRef}
        className="md-preview mx-auto max-w-3xl px-8 py-6"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
})

export default Preview
