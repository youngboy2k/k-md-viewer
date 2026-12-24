import React, { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { IcClose } from './Icons'

const IS_WINDOWS = window.electron.process.platform === 'win32'

interface LibEntry {
  name: string
  version: string
  license: string
}

const LIBS: LibEntry[] = [
  { name: 'Electron',               version: '31', license: 'MIT' },
  { name: 'React',                  version: '18', license: 'MIT' },
  { name: 'Vite',                   version: '5',  license: 'MIT' },
  { name: 'electron-vite',          version: '2',  license: 'MIT' },
  { name: 'TypeScript',             version: '5',  license: 'Apache-2.0' },
  { name: 'Tailwind CSS',           version: '3',  license: 'MIT' },
  { name: 'CodeMirror',             version: '6',  license: 'MIT' },
  { name: '@uiw/react-codemirror',  version: '4',  license: 'MIT' },
  { name: 'markdown-it',            version: '14', license: 'MIT' },
  { name: 'markdown-it-anchor',     version: '9',  license: 'Unlicense' },
  { name: 'markdown-it-task-lists', version: '2',  license: 'ISC' },
  { name: 'markdown-it-footnote',   version: '4',  license: 'MIT' },
  { name: 'markdown-it-emoji',      version: '3',  license: 'MIT' },
  { name: 'markdown-it-katex',      version: '1',  license: 'MIT' },
  { name: 'KaTeX',                  version: '0.16', license: 'MIT' },
  { name: 'Mermaid',                version: '13', license: 'MIT' },
  { name: 'highlight.js',           version: '11', license: 'BSD-3-Clause' },
  { name: 'DOMPurify',              version: '3',  license: 'MPL-2.0 OR Apache-2.0' },
  { name: 'iconv-lite',             version: '0.6', license: 'MIT' },
  { name: '@electron-toolkit',      version: '3',  license: 'MIT' },
]

interface Props {
  onClose: () => void
}

type AssocState = 'idle' | 'ok' | 'fail'

export default function AboutModal({ onClose }: Props): React.JSX.Element {
  const { t } = useI18n()
  const [version, setVersion] = useState('...')
  const [licenses, setLicenses] = useState<string | null>(null) // full texts, while shown
  const [assocState, setAssocState] = useState<AssocState>('idle')

  const handleRegisterAssoc = async (): Promise<void> => {
    const ok = await window.api.registerFileAssociation()
    setAssocState(ok ? 'ok' : 'fail')
    // 'ok' means Windows Settings was opened — user completes the step there
  }

  useEffect(() => {
    window.api.getVersion().then(setVersion)
  }, [])

  // Escape leaves the license texts first, then closes
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => { 
      if (e.key !== 'Escape') return
      if (licenses !== null) setLicenses(null)
      else onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, licenses])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--vsc-sidebar)',
          border: '1px solid var(--vsc-border)',
          borderRadius: 6,
          width: licenses === null ? 440 : 720,
          maxWidth: '92vw',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
        }}
      >
        {/* header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px 12px',
            borderBottom: '1px solid var(--vsc-border)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--vsc-text)' }}>
              K-MD Viewer
            </span>
            <span
              style={{
                fontSize: 12,
                color: 'var(--vsc-text-muted)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              v{version}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              borderRadius: 4,
              background: 'transparent',
              color: 'var(--vsc-text-muted)',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLElement).style.background = 'rgba(128,128,128,0.2)'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--vsc-text)'
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLElement).style.background = 'transparent'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--vsc-text-muted)'
            }}
          >
            <IcClose size={14} />
          </button>
        </div>

        {licenses !== null && (
          <>
            <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--vsc-border)', flexShrink: 0 }}>
              <button onClick={() => setLicenses(null)} style={{
                fontSize: 11,
                padding: '3px 10px',
                borderRadius: 4,
                border: '1px solid var(--vsc-border)',
                background: 'transparent',
                color: 'var(--vsc-text)',
                cursor: 'pointer',
              }}>
                ← {t.nav.back}
              </button>
            </div>
            <pre
              className="license-texts"
              tabIndex={0}
              style={{
                overflow: 'auto',
                margin: 0,
                padding: '14px 16px 18px',
                fontSize: 11,
                lineHeight: 1.5,
                color: 'var(--vsc-text)',
                fontFamily: 'var(--font-mono)',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
                userSelect: 'text',
              }}
            >
              {licenses}
            </pre>
          </>
        )}

        {/* body */}
        <div style={{ overflowY: 'auto', padding: '14px 16px 18px', display: licenses === null ? 'block' : 'none' }}>
          <p style={{ fontSize: 12, color: 'var(--vsc-text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
            A markdown viewer/editor for multilingual documents.
          </p>

          {/* license badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ fontSize: 11, color: 'var(--vsc-text-muted)' }}>License</span>
            <span
              style={{
                background: 'var(--vsc-accent)',
                color: '#fff',
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              MIT
            </span>
          </div>

          {/* file association (Windows only) */}
          {IS_WINDOWS && (
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--vsc-text-muted)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                File Association
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={handleRegisterAssoc}
                  style={{
                    fontSize: 12,
                    padding: '5px 14px',
                    borderRadius: 4,
                    border: '1px solid var(--vsc-border)',
                    background: 'var(--vsc-accent)',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  .md / .markdown 기본 앱으로 설정
                </button>
                {assocState === 'ok' && (
                  <span style={{ fontSize: 11, color: '#4ec94e', lineHeight: 1.5 }}>
                    Windows 설정이 열렸습니다.<br />
                    <span style={{ color: 'var(--vsc-text-muted)' }}>
                      검색창에 <b>.md</b> 입력 후 K-MD Viewer를 선택하세요.
                    </span>
                  </span>
                )}
                {assocState === 'fail' && (
                  <span style={{ fontSize: 11, color: '#e05454' }}>실패 — Windows 설정에서 직접 변경하세요.</span>
                )}
              </div>
            </div>
          )}

          {/* open source libraries */}
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--vsc-text-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            Open Source Libraries
            <button
              onClick={() => window.api.getLicenses().then(setLicenses)}
              style={{
                fontSize: 11,
                padding: '3px 10px',
                borderRadius: 4,
                border: '1px solid var(--vsc-border)',
                background: 'transparent',
                color: 'var(--vsc-text)',
                cursor: 'pointer',
              }}
            >
              {t.nav.licenses}
            </button>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '4px 8px 4px 0',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--vsc-text-muted)',
                    borderBottom: '1px solid var(--vsc-border)',
                  }}
                >
                  Library
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '4px 8px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--vsc-text-muted)',
                    borderBottom: '1px solid var(--vsc-border)',
                  }}
                >
                  Version
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '4px 0 4px 8px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--vsc-text-muted)',
                    borderBottom: '1px solid var(--vsc-border)',
                  }}
                >
                  License
                </th>
              </tr>
            </thead>
            <tbody>
              {LIBS.map((lib) => (
                <tr key={lib.name} style={{ borderBottom: '1px solid rgba(128,128,128,0.1)' }}>
                  <td
                    style={{
                      padding: '5px 8px 5px 0',
                      fontSize: 12,
                      color: 'var(--vsc-text)',
                    }}
                  >
                    {lib.name}
                  </td>
                  <td
                    style={{
                      padding: '5px 8px',
                      textAlign: 'right',
                      fontSize: 11,
                      color: 'var(--vsc-text-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {lib.version}
                  </td>
                  <td style={{ padding: '5px 0 5px 8px', textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '2px 7px',
                        borderRadius: 8,
                        border: '1px solid var(--vsc-border)',
                        color: lib.license === 'MIT' ? 'var(--vsc-accent)' : 'var(--vsc-text-muted)',
                        fontFamily: 'var(--font-mono)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {lib.license}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
