import type { Mermaid } from 'mermaid'

let library: Promise<Mermaid> | null = null
let nextId = 0
/** Finished drawings by theme and source, so that typing elsewhere does not redraw them */
const drawings = new Map<string, string>()
const MAX_DRAWINGS = 100

/** Draws one diagram; diagrams are drawn one after another because the theme is a global setting */
let queue: Promise<unknown> = Promise.resolve()
function draw(source: string, dark: boolean): Promise<string> {
  const job = queue.then(async () => {
    library ??= import('mermaid').then((module) => module.default) // large: loaded on first use
    const mermaid = await library
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict', // documents are untrusted
      suppressErrorRendering: true,
      theme: dark ? 'dark' : 'default',
      // settings that a document may not override
      secure: ['secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'suppressErrorRendering', 'maxEdges', 'themeCSS'],
    })
    return (await mermaid.render(`mermaid-${nextId++}`, source)).svg
  })
  queue = job.catch(() => {})
  return job
}

/** Replaces the mermaid code blocks below `root` with drawings */
export async function renderDiagrams(root: HTMLElement, dark: boolean): Promise<void> {
  await Promise.all(Array.from(root.querySelectorAll<HTMLElement>('.mermaid-block'), async (block) => {
    const source = decodeURIComponent(block.dataset.raw ?? '')
    const key = `${dark}\n${source}`
    const theme = String(dark)
    if (block.dataset.theme === theme) return
    try {
      let svg = drawings.get(key)
      if (!svg) {
        svg = await draw(source, dark)
        if (drawings.size >= MAX_DRAWINGS) drawings.delete(drawings.keys().next().value!)
        drawings.set(key, svg)
      }
      block.innerHTML = svg // sanitized by mermaid (securityLevel: strict)
      block.classList.add('drawn')
      block.dataset.theme = theme
    } catch (e) {
      // keep the code and say why it could not be drawn
      block.querySelector('.diagram-error')?.remove()
      const note = document.createElement('div')
      note.className = 'diagram-error'
      note.textContent = e instanceof Error ? e.message : String(e)
      block.append(note)
    }
  }))
}
