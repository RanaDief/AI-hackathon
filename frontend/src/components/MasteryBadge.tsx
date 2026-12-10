import { Flower2, Leaf, Sprout } from 'lucide-react'

import { masteryLevel, type MasteryLevel } from '@/agent/mastery'
import type { Text } from '@/domain/types'
import { formatNumber } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'

const levels: Record<
  MasteryLevel,
  { icon: typeof Sprout; label: Text; tone: string; bar: string }
> = {
  new: {
    icon: Sprout,
    label: ui.levelNew,
    tone: 'bg-mango-wash text-mango-ink',
    bar: 'bg-mango-deep',
  },
  growing: {
    icon: Leaf,
    label: ui.levelGrowing,
    tone: 'bg-brand-wash text-brand-ink',
    bar: 'bar-gradient',
  },
  mastered: {
    icon: Flower2,
    label: ui.levelMastered,
    tone: 'bg-leaf-wash text-leaf-ink',
    bar: 'bg-leaf',
  },
}

/** A skill grows from seed to flower as mastery rises. */
export function MasteryBadge({
  value,
  className,
}: {
  value: number | undefined
  className?: string
}) {
  const { t } = useLocale()
  const level = levels[masteryLevel(value)]
  const Icon = level.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-bold',
        level.tone,
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
      {t(level.label)}
    </span>
  )
}

export function MasteryBar({ value, label }: { value: number | undefined; label: string }) {
  const { locale } = useLocale()
  const percent = Math.round((value ?? 0) * 100)
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-3 flex-1 overflow-hidden rounded-full bg-canvas"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            levels[masteryLevel(value)].bar,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-12 text-end text-base font-bold tabular-nums">
        {formatNumber(percent, locale)}٪
      </span>
    </div>
  )
}
