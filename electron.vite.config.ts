import { existsSync, readdirSync, readFileSync } from 'fs'
import { join, resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'

// Second line of defence behind DOMPurify. Build only: the dev server needs inline scripts.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  'img-src * data: blob: file:',
  'media-src * data: blob: file:',
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'"
].join('; ')

const cspPlugin: Plugin = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }
  ]
}

// KaTeX ships every font in three formats; Chromium only ever loads the first one (woff2)
const dropLegacyFontsPlugin: Plugin = {
  name: 'drop-legacy-fonts',
  apply: 'build',
  generateBundle(_, bundle) {
    for (const file of Object.keys(bundle)) {
      if (/\.(ttf|woff)$/.test(file)) delete bundle[file]
    }
  }
}

// Packages published without their license file; the text comes from their repository
const MISSING_LICENSES: Record<string, string> = {
  '@uiw/react-codemirror': 'build/licenses/uiw.txt',
  '@uiw/codemirror-extensions-basic-setup': 'build/licenses/uiw.txt'
}

/**
 * Writes the license texts of all bundled packages, which their licenses require us to ship.
 * `extra` lists packages that end up in the output without being imported.
 */
function licensesPlugin(extra: string[] = []): Plugin {
  return {
    name: 'third-party-licenses',
    apply: 'build',
    generateBundle() {
      const folders = new Set(extra.map((name) => resolve('node_modules', name)))
      for (const id of this.getModuleIds()) {
        const match = /^\0?(.*[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/?]+)[\\/]/.exec(id)
        if (match) folders.add(resolve(match[1]))
      }
      const notices = [...folders].filter((folder) => existsSync(join(folder, 'package.json'))).map((folder) => {
        const { name, version, license } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf-8'))
        const texts = readdirSync(folder)
          .filter((file) => /^(un)?licen[sc]e|^copying|notices?(\.|$)/i.test(file))
          .map((file) => readFileSync(join(folder, file), 'utf-8').trim())
        if (MISSING_LICENSES[name]) texts.push(readFileSync(MISSING_LICENSES[name], 'utf-8').trim())
        if (!texts.length) this.error(`No license text found for ${name}; add it to MISSING_LICENSES`)
        return `${name} ${version} (${license})\n\n${texts.join('\n\n')}`
      })
      this.emitFile({
        type: 'asset',
        fileName: 'THIRD_PARTY_LICENSES.txt',
        source: notices.sort().join(`\n\n${'-'.repeat(80)}\n\n`) + '\n'
      })
    }
  }
}

// Every package is a devDependency: all code is bundled into out/, so the installer does not need
// node_modules. A package listed under "dependencies" would be packed a second time.
export default defineConfig({
  main: {
    plugins: [licensesPlugin()]
  },
  preload: {
    plugins: [licensesPlugin()]
  },
  renderer: {
    build: { minify: 'esbuild' },
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    },
    plugins: [react(), cspPlugin, dropLegacyFontsPlugin, licensesPlugin(['tailwindcss'])]
  }
})
