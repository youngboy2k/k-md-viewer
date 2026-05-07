import React, { createContext, useContext, useState } from 'react'
import ko from './locales/ko'
import en from './locales/en'
import ja from './locales/ja'
import zh from './locales/zh'
import es from './locales/es'
import de from './locales/de'
import fr from './locales/fr'
import ar from './locales/ar'
import ru from './locales/ru'
import pt from './locales/pt'
import type { Locale } from './locales/ko'

export type LangCode = 'ko' | 'en' | 'ja' | 'zh' | 'es' | 'de' | 'fr' | 'ar' | 'ru' | 'pt'

export const LANGUAGES: { code: LangCode; label: string }[] = [
  { code: 'ko', label: '🇰🇷 한국어' },
  { code: 'en', label: '🇺🇸 English' },
  { code: 'ja', label: '🇯🇵 日本語' },
  { code: 'zh', label: '🇨🇳 中文' },
  { code: 'es', label: '🇪🇸 Español' },
  { code: 'de', label: '🇩🇪 Deutsch' },
  { code: 'fr', label: '🇫🇷 Français' },
  { code: 'ar', label: '🇸🇦 العربية' },
  { code: 'ru', label: '🇷🇺 Русский' },
  { code: 'pt', label: '🇵🇹 Português' },
]

const locales: Record<LangCode, Locale> = { ko, en, ja, zh, es, de, fr, ar, ru, pt }

const STORAGE_KEY = 'md-viewer-lang'

const SUPPORTED = new Set<LangCode>(['ko', 'en', 'ja', 'zh', 'es', 'de', 'fr', 'ar', 'ru', 'pt'])

// Map OS locale (e.g. "ko-KR", "zh-TW") to a supported LangCode, fallback to 'en'
function detectOsLang(): LangCode {
  const base = (navigator.language ?? '').split('-')[0].toLowerCase()
  return SUPPORTED.has(base as LangCode) ? (base as LangCode) : 'en'
}

function getSavedLang(): LangCode {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && SUPPORTED.has(saved as LangCode)) return saved as LangCode
  return detectOsLang()
}

interface I18nContextValue {
  lang: LangCode
  t: Locale
  setLang: (lang: LangCode) => void
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'ko',
  t: ko,
  setLang: () => {}
})

export function I18nProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [lang, setLangState] = useState<LangCode>(getSavedLang)

  const setLang = (newLang: LangCode) => {
    setLangState(newLang)
    localStorage.setItem(STORAGE_KEY, newLang)
  }

  return (
    <I18nContext.Provider value={{ lang, t: locales[lang], setLang }}>
      {children}
    </I18nContext.Provider>
  )
}

export const useI18n = (): I18nContextValue => useContext(I18nContext)
