import React from 'react'

interface P {
  size?: number
  className?: string
  style?: React.CSSProperties
}

/** 기본 stroke 기반 아이콘 래퍼 */
function S({ size = 18, children, className, style, strokeWidth = '1.6' }: P & { children: React.ReactNode; strokeWidth?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      {children}
    </svg>
  )
}

export function IcExplorer(p: P) {
  return (
    <S {...p}>
      <rect x="3" y="3" width="18" height="18" rx="0.5" />
      <line x1="9" y1="3" x2="9" y2="21" />
    </S>
  )
}

export function IcFile(p: P) {
  return (
    <S {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </S>
  )
}

export function IcOutline(p: P) {
  return (
    <S {...p}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="8" y1="12" x2="20" y2="12" />
      <line x1="8" y1="18" x2="20" y2="18" />
    </S>
  )
}

export function IcRecent(p: P) {
  return (
    <S {...p}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </S>
  )
}

export function IcPrint(p: P) {
  return (
    <S {...p}>
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </S>
  )
}

export function IcPdf(p: P) {
  return (
    <S {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <text x="12" y="18" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">PDF</text>
    </S>
  )
}

export function IcFolder(p: P) {
  return (
    <S {...p}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </S>
  )
}

export function IcSave(p: P) {
  return (
    <S {...p}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </S>
  )
}

export function IcSaveAs(p: P) {
  return (
    <S {...p}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 12 8" />
      <line x1="19" y1="10" x2="19" y2="14" />
      <line x1="17" y1="12" x2="21" y2="12" />
    </S>
  )
}

export function IcEye(p: P) {
  return (
    <S {...p}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </S>
  )
}

export function IcColumns(p: P) {
  return (
    <S {...p}>
      <rect x="2" y="3" width="9" height="18" rx="0.5" />
      <rect x="13" y="3" width="9" height="18" rx="0.5" />
    </S>
  )
}

export function IcEdit(p: P) {
  return (
    <S {...p}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </S>
  )
}

export function IcSun(p: P) {
  return (
    <S {...p} strokeWidth="1.5">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </S>
  )
}

export function IcMoon(p: P) {
  return (
    <S {...p}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </S>
  )
}

export function IcClose({ size = 16, className, style }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} style={style}>
      <path d="M8 7.293 11.146 4.147l.708.707L8.707 8l3.147 3.146-.708.708L8 8.707l-3.146 3.147-.708-.708L7.293 8 4.146 4.854l.708-.708L8 7.293z" />
    </svg>
  )
}

export function IcPlus({ size = 16, className, style }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} style={style}>
      <path d="M8 3a.5.5 0 0 1 .5.5v4H12a.5.5 0 0 1 0 1H8.5v4a.5.5 0 0 1-1 0v-4H4a.5.5 0 0 1 0-1h3.5v-4A.5.5 0 0 1 8 3z" />
    </svg>
  )
}

export function IcFileSmall({ size = 13, className, style }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  )
}

export function IcFolderOpen({ size = 14, className, style }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v1" />
      <path d="M2 10h20l-2 9H4L2 10z" />
    </svg>
  )
}

export function IcChevronRight({ size = 12, className, style }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} style={style}>
      <path d="M5.7 13.7 11 8 5.7 2.3l-.7.7L9.6 8l-4.6 5 .7.7z" />
    </svg>
  )
}

export function IcInfo(p: P) {
  return (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </S>
  )
}
