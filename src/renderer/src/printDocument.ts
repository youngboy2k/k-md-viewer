import hljsLight from 'highlight.js/styles/atom-one-light.css?inline'
import { loadLocalImages, renderMarkdown } from './markdown'
import { renderDiagrams } from './diagrams'

const IMAGE_TIMEOUT_MS = 10_000

/** Waits until every image has loaded or failed, but not longer than the timeout */
async function waitForImages(root: HTMLElement): Promise<void> {
  const pending = Array.from(root.querySelectorAll('img'), (img) => img.decode().catch(() => {}))
  await Promise.race([
    Promise.all(pending),
    new Promise((resolve) => setTimeout(resolve, IMAGE_TIMEOUT_MS)),
  ])
}

/**
 * Adds a print-only copy of the document to the page while `action` runs. The print styles in
 * main.css hide the app and show this copy, so the output is independent of view mode, theme and zoom.
 */
export async function withPrintDocument<T>(
  content: string,
  filePath: string | null,
  title: string,
  action: () => Promise<T>
): Promise<T> {
  const root = document.createElement('div')
  root.id = 'print-root'
  root.dataset.theme = 'light'
  root.innerHTML = `<div class="md-preview">${renderMarkdown(content).html}</div>`

  const highlight = document.createElement('style')
  highlight.media = 'print'
  highlight.textContent = hljsLight
  root.append(highlight)

  root.querySelectorAll('details').forEach((el) => { el.open = true })
  root.querySelectorAll('img').forEach((el) => el.removeAttribute('loading'))
  // relative links would point into the app's own folder
  root.querySelectorAll('a[href]').forEach((el) => {
    if (!/^(#|https?:|mailto:)/i.test(el.getAttribute('href') ?? '')) el.removeAttribute('href')
  })

  const previousTitle = document.title
  document.body.append(root)
  document.title = title // print job name and PDF title
  try {
    await renderDiagrams(root, false)
    if (filePath) await loadLocalImages(root, filePath)
    await Promise.all([waitForImages(root), document.fonts.ready])
    return await action()
  } finally {
    document.title = previousTitle
    root.remove()
  }
}
