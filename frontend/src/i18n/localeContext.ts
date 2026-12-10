import { createContext, useContext } from 'react'

import type { Locale, Text } from '@/domain/types'

export interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  /** Picks the current locale's copy. */
  t: (text: Text) => string
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext)
  if (!value) throw new Error('useLocale must be used inside <LocaleProvider>')
  return value
}
