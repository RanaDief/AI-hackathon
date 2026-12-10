import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import type { Locale, Text } from '@/domain/types'
import { LocaleContext } from '@/i18n/localeContext'
import { readStorage, writeStorage } from '@/lib/storage'

const STORAGE_KEY = 'hodhod-locale'

const isLocale = (value: unknown): value is Locale => value === 'ar' || value === 'en'

export function LocaleProvider({
  children,
  initialLocale,
}: {
  children: ReactNode
  initialLocale?: Locale
}) {
  const [locale, setLocale] = useState<Locale>(
    () => initialLocale ?? readStorage(STORAGE_KEY, isLocale) ?? 'ar',
  )

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    writeStorage(STORAGE_KEY, locale)
  }, [locale])

  const t = useCallback((text: Text) => text[locale], [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
