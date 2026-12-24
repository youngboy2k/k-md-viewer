import { existsSync, readFileSync, statSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import iconv from 'iconv-lite'

export interface TextFile {
  filePath: string
  /** Text without BOM, line endings normalized to LF (what the editor works with) */
  content: string
  mtimeMs: number
}

export interface SaveRequest {
  /** Target path */
  filePath: string
  /** File whose encoding and line endings are kept (the original on Save As) */
  sourcePath: string | null
  content: string
  /** mtime when the file was last read or written by the app; null = unknown */
  expectedMtime: number | null
  /** Skip the changed-on-disk check */
  force: boolean
}

export type SaveResult =
  | { status: 'saved'; filePath: string; mtimeMs: number; convertedToUtf8: boolean }
  | { status: 'conflict' }
  | { status: 'canceled' }

type Encoding = 'utf8' | 'cp949' | 'utf16le' | 'utf16be'

interface Decoded {
  text: string
  encoding: Encoding
  bom: boolean
  eol: '\n' | '\r\n'
}

const BOM = '\uFEFF'

/** Thrown message the renderer maps to a localized text */
export const UNSUPPORTED_ENCODING = 'UNSUPPORTED_ENCODING'

function decode(data: Buffer): Decoded {
  let encoding: Encoding
  let raw: string

  if (data[0] === 0xff && data[1] === 0xfe) encoding = 'utf16le'
  else if (data[0] === 0xfe && data[1] === 0xff) encoding = 'utf16be'
  else encoding = 'utf8'

  raw = iconv.decode(data, encoding, { stripBOM: false })
  // Only accept an encoding that reproduces the file byte for byte, so that saving never corrupts it
  if (!iconv.encode(raw, encoding).equals(data)) {
    encoding = 'cp949'
    raw = iconv.decode(data, encoding)
    if (!iconv.encode(raw, encoding).equals(data)) throw new Error(UNSUPPORTED_ENCODING)
  }

  const bom = raw.startsWith(BOM)
  if (bom) raw = raw.slice(1)
  const crlf = raw.match(/\r\n/g)?.length ?? 0
  const lf = (raw.match(/\n/g)?.length ?? 0) - crlf
  return { text: raw.replace(/\r\n?/g, '\n'), encoding, bom, eol: crlf > lf ? '\r\n' : '\n' }
}

/** Decodes a text file; throws UNSUPPORTED_ENCODING if it is not text in a known encoding */
export function decodeText(data: Buffer): string {
  return decode(data).text
}

export function readTextFile(path: string): TextFile {
  const filePath = resolve(path)
  const mtimeMs = statSync(filePath).mtimeMs
  return { filePath, content: decode(readFileSync(filePath)).text, mtimeMs }
}

export function saveTextFile(req: SaveRequest): SaveResult {
  const filePath = resolve(req.filePath)

  if (!req.force && existsSync(filePath) && statSync(filePath).mtimeMs !== req.expectedMtime) {
    if (decode(readFileSync(filePath)).text !== req.content) return { status: 'conflict' }
  }

  // Keep the original file's encoding, BOM and line endings
  const format =
    req.sourcePath && existsSync(req.sourcePath) ? decode(readFileSync(req.sourcePath)) : null
  const text = (format?.bom ? BOM : '') + req.content.replace(/\n/g, format?.eol ?? '\n')

  let data = iconv.encode(text, format?.encoding ?? 'utf8')
  let convertedToUtf8 = false
  if (format?.encoding === 'cp949' && iconv.decode(data, 'cp949') !== text) {
    // e.g. emoji cannot be written in CP949 — switch to UTF-8 rather than losing characters
    data = Buffer.from(text, 'utf-8')
    convertedToUtf8 = true
  }

  writeFileSync(filePath, data)
  return { status: 'saved', filePath, mtimeMs: statSync(filePath).mtimeMs, convertedToUtf8 }
}
