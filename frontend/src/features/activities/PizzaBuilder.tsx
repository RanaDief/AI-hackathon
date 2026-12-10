import { Minus, Plus } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

import { FractionView } from '@/components/visuals'
import type { Fraction } from '@/domain/types'
import { ActivityFeedback, type ActivityStatus } from '@/features/activities/ActivityFeedback'
import { formatNumber, formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { slicePath } from '@/lib/geometry'

const MIN_SLICES = 2
const MAX_SLICES = 8

const copy = {
  goal: { ar: 'اصنع هذا الكسر:', en: 'Make this fraction:' },
  slices: { ar: 'عدد القطع المتساوية', en: 'Equal slices' },
  fewer: { ar: 'قطع أقل', en: 'Fewer slices' },
  more: { ar: 'قطع أكثر', en: 'More slices' },
  yourFraction: { ar: 'كسرك الآن', en: 'Your fraction now' },
  taken: { ar: 'القطع المختارة (البسط)', en: 'Slices you picked (numerator)' },
  all: { ar: 'كل القطع المتساوية (المقام)', en: 'All equal slices (denominator)' },
  slice: { ar: 'قطعة {n}', en: 'Slice {n}' },
  hintSwap: {
    ar: 'انتبه! بدّلت الرقمين. المقام هو عدد كل القطع، والبسط هو ما تختاره.',
    en: 'Careful! You swapped them. The bottom number is all the slices; the top is what you pick.',
  },
  hintSlices: {
    ar: 'انظر إلى الرقم السفلي: نحتاج أن نقسم البيتزا إلى {d} قطع متساوية.',
    en: 'Look at the bottom number: we need {d} equal slices.',
  },
  hintPick: {
    ar: 'التقسيم صحيح! الآن اختر {n} من القطع.',
    en: 'Good cutting! Now pick {n} slices.',
  },
  success: {
    ar: 'رائع! {d} قطع متساوية، اخترت منها {n}.',
    en: 'Brilliant! {d} equal slices, and you picked {n}.',
  },
}

interface PizzaBuilderProps {
  target: Fraction
  showLabels: boolean
  onComplete: () => void
}

/** Fraction pizza: choose how many equal slices, then tap slices to take them. */
export function PizzaBuilder({ target, showLabels, onComplete }: PizzaBuilderProps) {
  const { locale, t } = useLocale()
  const [slices, setSlices] = useState(MIN_SLICES)
  const [picked, setPicked] = useState<Set<number>>(() => new Set())
  const [status, setStatus] = useState<ActivityStatus>({ kind: 'idle' })
  const solved = status.kind === 'success'

  const changeSlices = (delta: number) => {
    setSlices((current) => Math.min(MAX_SLICES, Math.max(MIN_SLICES, current + delta)))
    setPicked(new Set())
    setStatus({ kind: 'idle' })
  }

  const toggleSlice = (index: number) => {
    if (solved) return
    setPicked((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
    setStatus({ kind: 'idle' })
  }

  const onSliceKey = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggleSlice(index)
    }
  }

  const check = () => {
    const n = picked.size
    const values = { n: target.n, d: target.d }
    if (slices === target.d && n === target.n) {
      setStatus({ kind: 'success', text: formatText(copy.success, values) })
    } else if (slices === target.n && n === target.d) {
      setStatus({ kind: 'hint', text: copy.hintSwap })
    } else if (slices !== target.d) {
      setStatus({ kind: 'hint', text: formatText(copy.hintSlices, values) })
    } else {
      setStatus({ kind: 'hint', text: formatText(copy.hintPick, values) })
    }
  }

  const current: Fraction = { n: picked.size, d: slices }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-xl font-bold">
        <span>{t(copy.goal)}</span>
        <span className="rounded-2xl bg-mango-wash px-4 py-2 text-3xl text-ink">
          <FractionView value={target} />
        </span>
      </div>

      <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <svg
          viewBox="0 0 240 240"
          className="mx-auto w-full max-w-[18rem]"
          role="group"
          aria-label={t(copy.slices)}
        >
          <circle cx="120" cy="120" r="114" fill="#e9a23b" />
          {Array.from({ length: slices }, (_, i) => {
            const isPicked = picked.has(i)
            return (
              <path
                key={`${slices}-${i}`}
                d={slicePath(120, 120, 102, i, slices)}
                role="checkbox"
                aria-checked={isPicked}
                aria-label={t(formatText(copy.slice, { n: i + 1 }))}
                tabIndex={solved ? -1 : 0}
                onClick={() => toggleSlice(i)}
                onKeyDown={(event) => onSliceKey(event, i)}
                className="cursor-pointer outline-none transition-[fill] focus-visible:stroke-nile-ink focus-visible:[stroke-width:5]"
                fill={isPicked ? '#e2553e' : '#ffd166'}
                stroke="#b86e1c"
                strokeWidth="3"
              />
            )
          })}
        </svg>

        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center gap-3" role="group" aria-label={t(copy.slices)}>
            <button
              type="button"
              onClick={() => changeSlices(-1)}
              disabled={solved || slices <= MIN_SLICES}
              aria-label={t(copy.fewer)}
              className="grid size-14 place-items-center rounded-full border-2 border-b-4 border-ink/25 bg-sheet disabled:opacity-40"
            >
              <Minus className="size-6" aria-hidden="true" />
            </button>
            <span
              className="w-14 text-center text-4xl font-extrabold tabular-nums"
              aria-live="polite"
            >
              {formatNumber(slices, locale)}
            </span>
            <button
              type="button"
              onClick={() => changeSlices(1)}
              disabled={solved || slices >= MAX_SLICES}
              aria-label={t(copy.more)}
              className="grid size-14 place-items-center rounded-full border-2 border-b-4 border-ink/25 bg-sheet disabled:opacity-40"
            >
              <Plus className="size-6" aria-hidden="true" />
            </button>
          </div>
          <p className="text-base text-ink-soft">{t(copy.slices)}</p>

          <div className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-ink/20 px-5 py-3">
            <span className="text-base text-ink-soft">{t(copy.yourFraction)}</span>
            <FractionView value={current} className="text-4xl text-hibiscus" />
            {showLabels && (
              <span className="flex flex-col gap-3 text-sm text-ink-soft">
                <span>{t(copy.taken)}</span>
                <span>{t(copy.all)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <ActivityFeedback status={status} onCheck={check} onDone={onComplete} />
    </div>
  )
}
