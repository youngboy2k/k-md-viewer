import React, { useMemo, useEffect, useLayoutEffect, useRef, forwardRef, useImperativeHandle, useCallback } from 'react'
import MarkdownIt from 'markdown-it'
import markdownItAnchor from 'markdown-it-anchor'
import markdownItTaskLists from 'markdown-it-task-lists'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'
import { useI18n } from '../i18n'
import hljsDark from 'highlight.js/styles/atom-one-dark.css?inline'
import hljsLight from 'highlight.js/styles/atom-one-light.css?inline'

// GitHub-style heading slug, so "#my-heading" links work; also accepts raw heading text
function slugify(text: string): string {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '').replace(/ /g, '-')
}

// The prefix keeps heading IDs from clashing with DOM property names, which DOMPurify strips
const HEADING_ID_PREFIX = 'md-'

/** Decodes %XX sequences; returns the input unchanged if they are malformed */
function safeDecode(text: string): string {
  try { return decodeURIComponent(text) } catch { return text }
}

/** Finds the heading (or element with an explicit id) that a "#fragment" points to */
function findAnchor(root: HTMLElement, fragment: string): Element | null {
  const id = safeDecode(fragment)
  if (!id) return null
  return root.querySelector(`#${CSS.escape(HEADING_ID_PREFIX + slugify(id))}`) ??
    root.querySelector(`#${CSS.escape(id)}`)
}

const LOCAL_HOST = 'local.invalid'

/** Resolves a link or image target to a local absolute path; null if it is not a local file */
function resolveLocalPath(target: string, filePath: string): string | null {
  // "C:/a.png" would be parsed as a URL with scheme "c:"
  const decoded = safeDecode(target)
  if (/^[A-Za-z]:[\\/]/.test(decoded)) return decoded
  if (/^[a-z][a-z\d+.-]*:/i.test(target) && !/^file:/i.test(target)) return null

  const normalized = filePath.replace(/\\/g, '/')
  // encodeURI escapes % but leaves # and ?, which would otherwise cut the path short
  const encoded = encodeURI(normalized.replace(/^\/(?!\/)/, '')).replace(/#/g, '%23').replace(/\?/g, '%3F')
  try {
    // Resolved against a dummy http host: with file: URLs, Chromium moves the server name of a
    // network path (\\server\share, \\wsl.localhost\...) out of the pathname
    const { host, pathname } = new URL(
      target.replace(/^file:\/\/(localhost)?(?=\/)/i, ''),
      `http://${LOCAL_HOST}/${encoded.replace(/^\/\//, '/')}`
    )
    if (host !== LOCAL_HOST) return null
    // Decode %XX (Korean, spaces), then strip leading slash before Windows drive letter: /C:/... → C:/...
    const path = safeDecode(pathname).replace(/^\/([A-Za-z]:)/, '$1')
    // a document must not make the app contact a network server other than the one it is on
    const server = /^[\\/]{2}([^\\/]*)/.exec(path)?.[1].toLowerCase()
    if (server !== undefined && server !== /^\/\/([^/]*)/.exec(normalized)?.[1].toLowerCase()) return null
    return path
  } catch {
    return null
  }
}

// Documents are untrusted: remove scripts, event handlers and anything that could restyle the app.
// The URI pattern is DOMPurify's default plus file: and Windows drive letters (local images).
const SANITIZE_OPTIONS = {
  FORBID_TAGS: ['style', 'form'],
  ALLOWED_URI_REGEXP:
    /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix|file|[a-z]):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
}

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
})
  .use(markdownItAnchor, { slugify: (s) => HEADING_ID_PREFIX + slugify(s) })
  .use(markdownItTaskLists, { enabled: true })

// code fence: render with data-line attribute and a copy button
md.renderer.rules.fence = (tokens, idx) => {
  const token = tokens[idx]
  const lang = token.info.trim().split(/\s+/)[0]
  const raw = token.content
  const line = token.map ? token.map[0] : null
  const lineAttr = line !== null ? ` data-line="${line}"` : ''
  const langLabel = md.utils.escapeHtml(lang || 'text')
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

// linkify takes a bare "README.md" for a web address (.md is a country domain) and links it to
// http://README.md — without an explicit protocol or www it means a document next to this one
md.core.ruler.after('linkify', 'local_document_links', (state) => {
  for (const { children } of state.tokens) {
    children?.forEach((token, i) => {
      if (token.type !== 'link_open' || token.markup !== 'linkify') return
      const text = children[i + 1].content
      if (/^(?!www\.)[^/:@]+\.md$/i.test(text)) token.attrSet('href', md.normalizeLink(`./${text}`))
    })
  }
})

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
  /** Called with a local path when a link to another text document is clicked */
  onOpenFile?: (path: string, anchor?: string) => void
  /** Heading to show after this document was opened through a link such as "b.md#install" */
  anchor?: string | null
  onAnchorShown?: () => void
}

const Preview = forwardRef<PreviewHandle, PreviewProps>(function Preview(
  { content, isDark, filePath, onScrollLine, onOpenFile, anchor, onAnchorShown },
  ref
) {
  const { t } = useI18n()
  const html = useMemo(() => DOMPurify.sanitize(md.render(content), SANITIZE_OPTIONS), [content])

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
      if (contentRef.current) findAnchor(contentRef.current, href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    const path = filePath ? resolveLocalPath(href, filePath) : null
    if (path && /\.(md|markdown|txt)$/i.test(path)) {
      e.preventDefault()
      const hash = href.indexOf('#')
      onOpenFile?.(path, hash >= 0 ? href.slice(hash + 1) : undefined)
    }
  }, [filePath, onOpenFile])

  useEffect(() => {
    if (!anchor || !contentRef.current) return
    findAnchor(contentRef.current, anchor)?.scrollIntoView()
    onAnchorShown?.()
  }, [anchor, onAnchorShown])

  // Replace local <img> src with data URLs via IPC (works in both dev and prod).
  // Loaded images are cached so that typing does not re-read them; reopening the tab refreshes them.
  const imageCache = useRef(new Map<string, string>())
  useLayoutEffect(() => {
    const container = contentRef.current
    if (!container || !filePath) return

    container.querySelectorAll<HTMLImageElement>('img[src]').forEach(async (img) => {
      const src = img.getAttribute('src') ?? ''
      const path = src && resolveLocalPath(src, filePath)
      if (!path) return
      const cached = imageCache.current.get(path)
      if (cached) { img.src = cached; return }
      const dataUrl = await window.api.imageToDataUrl(path)
      if (!dataUrl) return
      imageCache.current.set(path, dataUrl)
      img.src = dataUrl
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
        onClick={handleClick}
        className="md-preview mx-auto max-w-3xl px-8 py-6"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
})

export default Preview
