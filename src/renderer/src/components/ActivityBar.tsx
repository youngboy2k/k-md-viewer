import React from 'react'
import { IcExplorer, IcFile, IcFolder, IcSave, IcSaveAs, IcEye, IcColumns, IcEdit, IcSun, IcMoon, IcInfo } from './Icons'
import { useI18n, LANGUAGES } from '../i18n'
import type { ViewMode } from '../types'

interface ActivityBarProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onOpenFile: () => void
  onOpenFolder: () => void
  onSave: () => void
  onSaveAs: () => void
  showSidebar: boolean
  onToggleSidebar: () => void
  isDirty: boolean
  isDark: boolean
  onToggleDark: () => void
  onAbout: () => void
}

interface AbtBtnProps {
  onClick: () => void
  title: string
  active?: boolean
  dirty?: boolean
  children: React.ReactNode
}

function AbtBtn({ onClick, title, active = false, dirty = false, children }: AbtBtnProps) {
  const [hovered, setHovered] = React.useState(false)

  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: 48,
        height: 48,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        border: 'none',
        borderLeft: active ? '2px solid var(--vsc-accent)' : '2px solid transparent',
        color: active || hovered ? 'var(--vsc-icon)' : 'var(--vsc-icon-inactive)',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'color 0.1s',
      }}
    >
      {children}
      {/* unsaved badge */}
      {dirty && (
        <span
          style={{
            position: 'absolute',
            top: 9,
            right: 9,
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: 'var(--vsc-dirty)',
            pointerEvents: 'none',
          }}
        />
      )}
    </button>
  )
}

function Separator() {
  return (
    <div
      style={{
        height: 1,
        margin: '4px 10px',
        background: 'rgba(255,255,255,0.08)',
        flexShrink: 0,
      }}
    />
  )
}

export default function ActivityBar({
  viewMode,
  onViewModeChange,
  onOpenFile,
  onOpenFolder,
  onSave,
  onSaveAs,
  showSidebar,
  onToggleSidebar,
  isDirty,
  isDark,
  onToggleDark,
  onAbout,
}: ActivityBarProps): React.JSX.Element {
  const { t, lang, setLang } = useI18n()

  return (
    <div
      className="flex flex-col flex-shrink-0 select-none"
      style={{
        width: 48,
        background: 'var(--vsc-activitybar)',
        borderRight: '1px solid rgba(0,0,0,0.3)',
      }}
    >
      {/* top section */}
      {/* explorer toggle */}
      <AbtBtn
        onClick={onToggleSidebar}
        title={`${t.sidebar.title} (Ctrl+\\)`}
        active={showSidebar}
      >
        <IcExplorer size={22} />
      </AbtBtn>

      <Separator />

      {/* open file */}
      <AbtBtn onClick={onOpenFile} title={t.toolbar.tooltipOpen}>
        <IcFile size={20} />
      </AbtBtn>

      {/* open folder */}
      <AbtBtn onClick={onOpenFolder} title={t.toolbar.tooltipFolder}>
        <IcFolder size={20} />
      </AbtBtn>

      {/* save */}
      <AbtBtn onClick={onSave} title={t.toolbar.tooltipSave} dirty={isDirty}>
        <IcSave size={20} />
      </AbtBtn>

      {/* save as */}
      <AbtBtn onClick={onSaveAs} title={t.toolbar.tooltipSaveAs}>
        <IcSaveAs size={20} />
      </AbtBtn>

      <Separator />

      {/* view mode */}
      <AbtBtn
        onClick={() => onViewModeChange('preview')}
        title={t.toolbar.preview}
        active={viewMode === 'preview'}
      >
        <IcEye size={20} />
      </AbtBtn>

      <AbtBtn
        onClick={() => onViewModeChange('split')}
        title={t.toolbar.split}
        active={viewMode === 'split'}
      >
        <IcColumns size={20} />
      </AbtBtn>

      <AbtBtn
        onClick={() => onViewModeChange('editor')}
        title={t.toolbar.editor}
        active={viewMode === 'editor'}
      >
        <IcEdit size={20} />
      </AbtBtn>

      {/* spacer */}
      <div className="flex-1" />

      {/* bottom section */}
      <Separator />

      {/* language selector */}
      <div
        style={{
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as typeof lang)}
          title={LANGUAGES.find((l) => l.code === lang)?.label ?? 'Language'}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--vsc-icon-inactive)',
            fontSize: 10,
            cursor: 'pointer',
            width: 38,
            textAlignLast: 'center',
            outline: 'none',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--vsc-icon)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--vsc-icon-inactive)')}
        >
          {LANGUAGES.map(({ code, label }) => (
            <option key={code} value={code} title={label} style={{ background: '#1e1e1e' }}>
              {label.split(' ')[0]}
            </option>
          ))}
        </select>
      </div>

      {/* about */}
      <AbtBtn onClick={onAbout} title="About K-MD Viewer">
        <IcInfo size={20} />
      </AbtBtn>

      {/* theme toggle */}
      <AbtBtn
        onClick={onToggleDark}
        title={isDark ? t.toolbar.lightMode : t.toolbar.darkMode}
      >
        {isDark ? <IcSun size={20} /> : <IcMoon size={20} />}
      </AbtBtn>
    </div>
  )
}
