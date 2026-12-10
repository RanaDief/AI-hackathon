import type { ReactNode } from 'react'

import { DELTA_EAST, DELTA_WEST, RIVER_PATH } from '@/features/activities/egyptGeography'
import { useLocale } from '@/i18n/localeContext'

/**
 * A deliberately simplified, child-friendly map of Egypt (not to scale). North is up, so it
 * is never mirrored for right-to-left reading.
 */
export function EgyptMap({ children, label }: { children?: ReactNode; label: string }) {
  const { t } = useLocale()
  return (
    <svg
      viewBox="0 0 300 400"
      className="mx-auto w-full max-w-sm"
      role="group"
      aria-label={label}
      // Coordinates are geographic: keep text anchoring independent of the page direction.
      direction="ltr"
    >
      {/* Mediterranean Sea */}
      <rect x="0" y="0" width="300" height="44" fill="#9fd8e6" />
      <text x="150" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0b6f7d">
        {t({ ar: 'البحر المتوسط', en: 'Mediterranean Sea' })}
      </text>
      {/* Land */}
      <path d="M0 44 L214 44 L224 62 L262 330 L300 400 L0 400 Z" fill="#f6d9a8" />
      {/* Red Sea */}
      <path d="M226 62 L300 140 L300 400 L264 330 Z" fill="#9fd8e6" />
      <text
        x="272"
        y="250"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="#0b6f7d"
        transform="rotate(70 272 250)"
      >
        {t({ ar: 'البحر الأحمر', en: 'Red Sea' })}
      </text>
      {/* Lake Nasser */}
      <ellipse cx="174" cy="386" rx="14" ry="10" fill="#5cc4d6" />
      {/* Green banks and Delta */}
      <path d="M152 128 L106 46 L194 46 Z" fill="#a8d98a" opacity="0.8" />
      <path d={RIVER_PATH} stroke="#a8d98a" strokeWidth="26" fill="none" strokeLinecap="round" />
      {/* River */}
      <path d={RIVER_PATH} stroke="#12a4b6" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d={DELTA_WEST} stroke="#12a4b6" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d={DELTA_EAST} stroke="#12a4b6" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Compass */}
      <g transform="translate(40 330)">
        <circle r="22" fill="#fff" stroke="#1b2559" strokeWidth="2" />
        <path d="M0 -16 L6 0 L-6 0 Z" fill="#d63a6f" />
        <path d="M0 16 L6 0 L-6 0 Z" fill="#4b5584" />
        <text y="-26" textAnchor="middle" fontSize="12" fontWeight="800" fill="#d63a6f">
          {t({ ar: 'الشمال', en: 'North' })}
        </text>
      </g>
      {children}
    </svg>
  )
}
