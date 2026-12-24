import MarkdownIt from 'markdown-it'
import markdownItAnchor from 'markdown-it-anchor'
import markdownItTaskLists from 'markdown-it-task-lists'
import footnote from 'markdown-it-footnote'
import { full as emoji } from 'markdown-it-emoji'
import markdownItKatex from '@vscode/markdown-it-katex'
import 'katex/dist/katex.min.css'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'

// GitHub-style heading slug, so "#my-heading" links work; also accepts raw heading text
export function slugify(text: string): string {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '').replace(/ /g, '-')
}

// The prefix keeps heading IDs from clashing with DOM property names, which DOMPurify strips
export const HEADING_ID_PREFIX = 'md-'

/** Decodes %XX sequences; returns the input unchanged if they are malformed */
export function safeDecode(text: string): string {
  try { return decodeURIComponent(text) } catch { return text }
}

/** Finds the heading (or element with an explicit id) that a "#fragment" points to */
export function findAnchor(root: HTMLElement, fragment: string): Element | null {
  const id = safeDecode(fragment)
  if (!id) return null
  return root.querySelector(`#${CSS.escape(HEADING_ID_PREFIX + slugify(id))}`) ??
    root.querySelector(`#${CSS.escape(id)}`)
}

const LOCAL_HOST = 'local.invalid'

/** Resolves a link or image target to a local absolute path; null if it is not a local file */
export function resolveLocalPath(target: string, filePath: string): string | null {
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
  .use(footnote)
  .use(emoji, { shortcuts: {} }) // only :name:, plain text such as ":)" stays as typed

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
  // replaced by the drawing in diagrams.ts; the code stays visible if it cannot be drawn
  const diagram = lang === 'mermaid' ? ' mermaid-block' : ''
  return (
    `<div class="code-block-wrapper${diagram}"${lineAttr} data-raw="${encodeURIComponent(raw)}">` +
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

// YAML front matter at the very start of the file: shown as a collapsed block instead of being
// misread as a rule followed by a heading
md.block.ruler.before('hr', 'front_matter', (state, startLine, endLine, silent) => {
  if (startLine !== 0 || state.level !== 0 || silent) return false
  const lineAt = (n: number): string => state.src.slice(state.bMarks[n], state.eMarks[n]).trimEnd()
  if (lineAt(0) !== '---' || !/^[\w"'-][^:]*:(\s|$)|^#/.test(lineAt(1) ?? '')) return false

  let end = 1
  while (end < endLine && !/^(---|\.\.\.)$/.test(lineAt(end))) end++
  if (end >= endLine) return false

  const token = state.push('front_matter', 'details', 0)
  token.content = state.src.slice(state.bMarks[1], state.eMarks[end - 1])
  token.map = [0, end + 1]
  state.line = end + 1
  return true
})
md.renderer.rules.front_matter = (tokens, idx) =>
  `<details class="front-matter" data-line="0"><summary>Front matter</summary>` +
  `<pre class="hljs"><code>${hljs.highlight(tokens[idx].content, { language: 'yaml' }).value}</code></pre></details>\n`

// GitHub alerts: a blockquote whose first line is [!NOTE], [!TIP], ...
md.core.ruler.after('block', 'github_alerts', (state) => {
  state.tokens.forEach((token, i) => {
    if (token.type !== 'blockquote_open' || state.tokens[i + 1]?.type !== 'paragraph_open') return
    const inline = state.tokens[i + 2]
    const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/i.exec(inline.content)
    if (!match) return
    const kind = match[1].toLowerCase()
    token.attrJoin('class', `alert alert-${kind}`)
    token.attrSet('data-alert', kind[0].toUpperCase() + kind.slice(1)) // title, shown by CSS
    inline.content = inline.content.slice(match[0].length)
    if (!inline.content) {
      state.tokens[i + 1].hidden = true
      state.tokens[i + 3].hidden = true
    }
  })
})

// after the fence rule above, which it wraps to handle ```math blocks
md.use(markdownItKatex, { output: 'html', throwOnError: false, enableFencedBlocks: true })

export interface Heading {
  level: number
  text: string
  /** 0-based source line */
  line: number
  id: string
}

export interface RenderedDocument {
  html: string
  headings: Heading[]
}

export const EMPTY_DOCUMENT: RenderedDocument = { html: '', headings: [] }

let lastRender: { content: string; result: RenderedDocument } | null = null

/** Renders markdown to sanitized HTML and collects its headings */
export function renderMarkdown(content: string): RenderedDocument {
  if (lastRender?.content === content) return lastRender.result
  const env = {}
  const tokens = md.parse(content, env)
  const headings: Heading[] = []
  tokens.forEach((token, i) => {
    if (token.type !== 'heading_open' || !token.map) return
    const text = (tokens[i + 1].children ?? [])
      .filter((child) => ['text', 'code_inline', 'emoji', 'math_inline'].includes(child.type))
      .map((child) => child.content)
      .join('')
      .trim()
    if (!text) return
    headings.push({ level: Number(token.tag[1]), text, line: token.map[0], id: token.attrGet('id') ?? '' })
  })
  const html = DOMPurify.sanitize(md.renderer.render(tokens, md.options, env), SANITIZE_OPTIONS)
  const result = { html, headings }
  lastRender = { content, result }
  return result
}

/** Replaces local <img> sources with data URLs via IPC (works in both dev and prod) */
export async function loadLocalImages(
  root: HTMLElement,
  filePath: string,
  cache = new Map<string, string>()
): Promise<void> {
  await Promise.all(Array.from(root.querySelectorAll<HTMLImageElement>('img[src]'), async (img) => {
    const src = img.getAttribute('src') ?? ''
    const path = src && resolveLocalPath(src, filePath)
    if (!path) return
    const cached = cache.get(path)
    if (cached) { img.src = cached; return }
    const dataUrl = await window.api.imageToDataUrl(path)
    if (!dataUrl) return
    cache.set(path, dataUrl)
    img.src = dataUrl
  }))
}

