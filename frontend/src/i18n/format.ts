import type { Locale, Text } from '@/domain/types'

const LOCALES: Locale[] = ['ar', 'en']

/**
 * Fills `{placeholders}` in every locale of a template. A value may itself be a `Text`
 * (filled per locale), a plain string, or a number (Arabic-Indic digits in Arabic).
 */
export function formatText(template: Text, values: Record<string, Text | string | number>): Text {
  const fill = (locale: Locale) =>
    template[locale].replace(/\{(\w+)\}/g, (match, key: string) => {
      const value = values[key]
      if (value === undefined) return match
      if (typeof value === 'number') return formatNumber(value, locale)
      return typeof value === 'object' ? value[locale] : value
    })
  return Object.fromEntries(LOCALES.map((locale) => [locale, fill(locale)])) as Text
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Formats a number with Arabic-Indic digits in Arabic. */
export function formatNumber(value: number, locale: Locale): string {
  const plain = String(value)
  return locale === 'ar' ? plain.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]) : plain
}
