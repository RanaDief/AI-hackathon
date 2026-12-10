import type { Fraction, ItemVisual } from '@/domain/types'
import { formatNumber } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { cn } from '@/lib/cn'
import { slicePath } from '@/lib/geometry'

/** A fraction written the way Egyptian textbooks do: numerator over denominator. */
export function FractionView({ value, className }: { value: Fraction; className?: string }) {
  const { locale } = useLocale()
  return (
    <span
      className={cn(
        'inline-flex flex-col items-center leading-none font-extrabold tabular-nums',
        className,
      )}
      role="math"
      aria-label={`${value.n}/${value.d}`}
    >
      <span>{formatNumber(value.n, locale)}</span>
      <span className="my-1 h-[3px] w-[1.4em] rounded-full bg-current" aria-hidden="true" />
      <span>{formatNumber(value.d, locale)}</span>
    </span>
  )
}

export function PizzaPie({
  parts,
  shaded,
  className,
}: {
  parts: number
  shaded: number
  className?: string
}) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#d88935" />
      {Array.from({ length: parts }, (_, i) => (
        <path
          key={i}
          d={slicePath(60, 60, 50, i, parts)}
          fill={i < shaded ? '#8062e8' : '#ffd25e'}
          stroke="#fff8e6"
          strokeWidth="2"
        />
      ))}
    </svg>
  )
}

export function PartsBar({
  parts,
  shaded,
  className,
}: {
  parts: number
  shaded: number
  className?: string
}) {
  const width = 200 / parts
  return (
    <svg viewBox="0 0 210 70" className={className} aria-hidden="true">
      {Array.from({ length: parts }, (_, i) => (
        <rect
          key={i}
          x={5 + i * width}
          y="5"
          width={width}
          height="60"
          rx="4"
          fill={i < shaded ? '#8062e8' : '#eee9fc'}
          stroke="#5f43cf"
          strokeWidth="2.5"
        />
      ))}
    </svg>
  )
}

export function Compass({ className }: { className?: string }) {
  const { t } = useLocale()
  const label = (ar: string, en: string) => t({ ar, en })
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="#fff" stroke="#201a27" strokeWidth="3" />
      <path d="M60 22 L68 60 L60 56 L52 60 Z" fill="#d63a6f" />
      <path d="M60 98 L68 60 L60 64 L52 60 Z" fill="#6b6470" />
      <text x="60" y="13" textAnchor="middle" fontSize="13" fontWeight="800" fill="#d63a6f">
        {label('ش', 'N')}
      </text>
      <text x="60" y="117" textAnchor="middle" fontSize="13" fontWeight="800" fill="#201a27">
        {label('ج', 'S')}
      </text>
      <text x="113" y="64" textAnchor="middle" fontSize="13" fontWeight="800" fill="#201a27">
        {label('ق', 'E')}
      </text>
      <text x="7" y="64" textAnchor="middle" fontSize="13" fontWeight="800" fill="#201a27">
        {label('غ', 'W')}
      </text>
    </svg>
  )
}

export function ItemVisualView({ visual }: { visual: ItemVisual }) {
  switch (visual.type) {
    case 'pie':
      return <PizzaPie parts={visual.parts} shaded={visual.shaded} className="size-40" />
    case 'bar':
      return (
        // Shade from the reading start, so Arabic readers see it fill from the right.
        <PartsBar
          parts={visual.parts}
          shaded={visual.shaded}
          className="h-20 w-full max-w-xs rtl:-scale-x-100"
        />
      )
    case 'compass':
      return <Compass className="size-36" />
  }
}
