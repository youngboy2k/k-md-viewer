import React from 'react'
import type { ViewMode } from '../types'
import { useI18n } from '../i18n'

interface StatusBarProps {
  filePath: string | null
  isDirty: boolean
  viewMode: ViewMode
  /** Zoom level in percent */
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomReset: () => void
}

export default function StatusBar({
  filePath, isDirty, viewMode, zoom, onZoomIn, onZoomOut, onZoomReset,
}: StatusBarProps): React.JSX.Element {
  const { t } = useI18n()

  const fileName = filePath ? filePath.split(/[\\/]/).pop() ?? '' : ''
  const dirPath = filePath
    ? filePath.replace(/[\\/][^\\/]+$/, '')
    : null

  const viewLabel: Record<ViewMode, string> = {
    preview: t.toolbar.preview,
    split: t.toolbar.split,
    editor: t.toolbar.editor,
  }

  return (
    <div
      className="flex items-center select-none"
      style={{
        height: 22,
        flexShrink: 0,
        background: 'var(--vsc-statusbar)',
        color: 'var(--vsc-statusbar-text)',
        fontSize: 12,
        paddingLeft: 8,
        paddingRight: 8,
        gap: 0,
      }}
    >
      {/* left: file info */}
      <div className="flex items-center" style={{ gap: 6, flex: 1, minWidth: 0 }}>
        {isDirty && (
          <span
            style={{
              display: 'inline-block',
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.7)',
              flexShrink: 0,
            }}
            title={t.toolbar.unsavedHint}
          />
        )}

        {fileName ? (
          <>
            <span style={{ fontWeight: 600, opacity: 0.95, flexShrink: 0 }}>{fileName}</span>
            {dirPath && (
              <span
                style={{
                  opacity: 0.6,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0,
                }}
                title={dirPath}
              >
                — {dirPath}
              </span>
            )}
          </>
        ) : (
          <span style={{ opacity: 0.6 }}>{t.toolbar.noFile}</span>
        )}
      </div>

      {/* right: zoom */}
      <div className="flex items-center" style={{ flexShrink: 0, paddingLeft: 12 }}>
        <button onClick={onZoomOut} title={t.toolbar.tooltipZoomOut} style={{ width: 20 }}>−</button>
        <button onClick={onZoomReset} title={t.toolbar.tooltipZoomReset} style={{ width: 40 }}>{zoom}%</button>
        <button onClick={onZoomIn} title={t.toolbar.tooltipZoomIn} style={{ width: 20 }}>+</button>
      </div>

      {/* right: view mode */}
      <div
        style={{
          opacity: 0.85,
          flexShrink: 0,
          paddingLeft: 12,
          letterSpacing: '0.02em',
        }}
      >
        {viewLabel[viewMode]}
      </div>
    </div>
  )
}
