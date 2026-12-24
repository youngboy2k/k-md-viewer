import React, { useEffect, useRef } from 'react'
import { useI18n } from '../i18n'
import type { Heading } from '../markdown'

export const OUTLINE_WIDTH = 220

interface OutlinePanelProps {
  headings: Heading[]
  /** Line of the heading that is currently at the top of the view */
  activeLine: number | null
  onSelect: (heading: Heading) => void
}

export default function OutlinePanel({ headings, activeLine, onSelect }: OutlinePanelProps): React.JSX.Element {
  const { t } = useI18n()
  const activeRef = useRef<HTMLButtonElement>(null)
  const topLevel = Math.min(...headings.map((heading) => heading.level))

  useEffect(() => { activeRef.current?.scrollIntoView({ block: 'nearest' }) }, [activeLine])

  return (
    <nav className="outline-panel" style={{ width: OUTLINE_WIDTH }}>
      <div className="outline-title">{t.nav.outline}</div>
      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 8 }}>
        {headings.length === 0 && <div className="panel-note">{t.nav.outlineEmpty}</div>}
        {headings.map((heading) => {
          const active = heading.line === activeLine
          return (
            <button
              key={heading.line}
              ref={active ? activeRef : undefined}
              className={`panel-row${active ? ' active' : ''}`}
              style={{ paddingLeft: 12 + (heading.level - topLevel) * 12 }}
              title={heading.text}
              onClick={() => onSelect(heading)}
            >
              {heading.text}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
