import React, { useRef, useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { IcClose, IcPlus } from './Icons'
import type { Tab } from '../types'

interface TabBarProps {
  tabs: Tab[]
  activeTabId: string
  onSwitch: (id: string) => void
  onNew: () => void
  canGoBack: boolean
  canGoForward: boolean
  onBack: () => void
  onForward: () => void
  onClose: (id: string) => void
  onContextMenu: (id: string) => void
}

interface TabItemProps {
  tab: Tab
  isActive: boolean
  onSwitch: () => void
  onClose: () => void
  onContextMenu: () => void
  tabRef?: React.Ref<HTMLDivElement>
}

function TabItem({ tab, isActive, onSwitch, onClose, onContextMenu, tabRef }: TabItemProps) {
  const { t } = useI18n()
  const [hovered, setHovered] = useState(false)

  const name = tab.filePath
    ? (tab.filePath.split(/[\\/]/).pop() ?? t.tabs.newDocument)
    : t.tabs.newDocument

  return (
    <div
      ref={tabRef}
      onClick={onSwitch}
      onMouseDown={(e) => {
        // middle-click closes the tab
        if (e.button === 1) {
          e.preventDefault() // prevent browser autoscroll cursor
          onClose()
        }
      }}
      onContextMenu={(e) => { e.preventDefault(); onContextMenu() }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={tab.filePath ?? name}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '0 10px 0 14px',
        height: '100%',
        cursor: 'pointer',
        userSelect: 'none',
        flexShrink: 0,
        maxWidth: 200,
        minWidth: 80,
        borderRight: '1px solid var(--vsc-tab-border)',
        background: isActive ? 'var(--vsc-tab-active)' : hovered ? 'var(--vsc-tab-hover)' : 'var(--vsc-tabbar)',
        color: isActive ? 'var(--vsc-text)' : 'var(--vsc-text-muted)',
        boxShadow: isActive ? 'inset 0 1px 0 var(--vsc-tab-active-border)' : undefined,
        transition: 'background 0.1s, color 0.1s',
      }}
    >
      {/* unsaved indicator */}
      {tab.isDirty && (
        <span
          style={{
            flexShrink: 0,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'var(--vsc-dirty)',
            display: 'inline-block',
          }}
          title={t.toolbar.unsavedHint}
        />
      )}

      {/* file name */}
      <span
        style={{
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: 13,
        }}
      >
        {name}
      </span>

      {/* close button — visible on hover or when active */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        title={t.tabs.close}
        style={{
          flexShrink: 0,
          width: 20,
          height: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 4,
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          color: 'var(--vsc-text-muted)',
          opacity: hovered || isActive ? 1 : 0,
          transition: 'opacity 0.1s, background 0.1s',
          padding: 0,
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
  )
}

export default function TabBar({
  tabs, activeTabId, onSwitch, onNew, onClose, onContextMenu, canGoBack, canGoForward, onBack, onForward,
}: TabBarProps): React.JSX.Element {
  const { t } = useI18n()
  const activeTabElRef = useRef<HTMLDivElement>(null)
  const [newHovered, setNewHovered] = useState(false)

  useEffect(() => {
    activeTabElRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeTabId])

  return (
    <div
      className="flex flex-shrink-0"
      style={{ height: 35, background: 'var(--vsc-tabbar)', borderBottom: '1px solid var(--vsc-tab-border)' }}
    >
      {/* history */}
      <div className="history-buttons">
        <button onClick={onBack} disabled={!canGoBack} title={`${t.nav.back} (Alt+←)`}>←</button>
        <button onClick={onForward} disabled={!canGoForward} title={`${t.nav.forward} (Alt+→)`}>→</button>
      </div>
      <div className="tabbar flex flex-1 overflow-x-auto" style={{ minWidth: 0 }}>
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            tab={tab}
            isActive={tab.id === activeTabId}
            onSwitch={() => onSwitch(tab.id)}
            onClose={() => onClose(tab.id)}
            onContextMenu={() => onContextMenu(tab.id)}
            tabRef={tab.id === activeTabId ? activeTabElRef : undefined}
          />
        ))}

        {/* new tab button */}
        <button
          onClick={onNew}
          title={t.tabs.newTab}
          onMouseEnter={() => setNewHovered(true)}
          onMouseLeave={() => setNewHovered(false)}
          style={{
            flexShrink: 0,
            width: 35,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: newHovered ? 'rgba(128,128,128,0.15)' : 'transparent',
            cursor: 'pointer',
            color: newHovered ? 'var(--vsc-text)' : 'var(--vsc-text-muted)',
            transition: 'background 0.1s, color 0.1s',
          }}
        >
          <IcPlus size={15} />
        </button>
      </div>
    </div>
  )
}
