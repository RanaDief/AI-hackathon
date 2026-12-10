import { Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import type { Text } from '@/domain/types'
import { ActivityFeedback, type ActivityStatus } from '@/features/activities/ActivityFeedback'
import { useLocale } from '@/i18n/localeContext'
import { slicePath } from '@/lib/geometry'
import { cn } from '@/lib/cn'

interface Shape {
  id: string
  equal: boolean
  label: Text
  drawing: ReactNode
}

const fill = '#ffd166'
const stroke = '#b86e1c'

const shapes: Shape[] = [
  {
    id: 'circle-quarters',
    equal: true,
    label: { ar: 'دائرة مقسومة إلى أربعة أجزاء', en: 'Circle cut into four parts' },
    drawing: Array.from({ length: 4 }, (_, i) => (
      <path key={i} d={slicePath(50, 50, 42, i, 4)} fill={fill} stroke={stroke} strokeWidth="3" />
    )),
  },
  {
    id: 'bar-uneven',
    equal: false,
    label: { ar: 'مستطيل مقسوم إلى ثلاثة أجزاء', en: 'Rectangle cut into three parts' },
    drawing: (
      <>
        <rect x="6" y="26" width="16" height="48" fill={fill} stroke={stroke} strokeWidth="3" />
        <rect x="22" y="26" width="28" height="48" fill={fill} stroke={stroke} strokeWidth="3" />
        <rect x="50" y="26" width="44" height="48" fill={fill} stroke={stroke} strokeWidth="3" />
      </>
    ),
  },
  {
    id: 'square-halves',
    equal: true,
    label: { ar: 'مربع مقسوم إلى جزأين', en: 'Square cut into two parts' },
    drawing: (
      <>
        <rect x="14" y="14" width="36" height="72" fill={fill} stroke={stroke} strokeWidth="3" />
        <rect x="50" y="14" width="36" height="72" fill={fill} stroke={stroke} strokeWidth="3" />
      </>
    ),
  },
  {
    id: 'circle-offcut',
    equal: false,
    label: { ar: 'دائرة مقسومة إلى جزأين', en: 'Circle cut into two parts' },
    drawing: (
      <>
        <circle cx="50" cy="50" r="42" fill={fill} stroke={stroke} strokeWidth="3" />
        <line x1="24" y1="17" x2="24" y2="83" stroke={stroke} strokeWidth="3" />
      </>
    ),
  },
]

const copy = {
  instruction: {
    ar: 'اضغط على كل شكل أجزاؤه متساوية تمامًا.',
    en: 'Tap every shape whose parts are exactly equal.',
  },
  hintUnequal: {
    ar: 'انظر جيدًا: أحد الأشكال التي اخترتها أجزاؤه بأحجام مختلفة.',
    en: 'Look closely: one shape you picked has parts of different sizes.',
  },
  hintMissing: {
    ar: 'أحسنت حتى الآن! ما زال هناك شكل عادل آخر.',
    en: 'Good so far! There is another fair shape.',
  },
  success: {
    ar: 'صحيح! الكسور تحتاج دائمًا إلى أجزاء متساوية، مثل القسمة العادلة.',
    en: 'Right! Fractions always need equal parts, like fair shares.',
  },
}

/** Prerequisite activity: recognise shapes split into equal parts. */
export function EqualPartsSort({ onComplete }: { onComplete: () => void }) {
  const { t } = useLocale()
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [status, setStatus] = useState<ActivityStatus>({ kind: 'idle' })
  const solved = status.kind === 'success'

  const toggle = (id: string) => {
    setPicked((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setStatus({ kind: 'idle' })
  }

  const check = () => {
    const pickedUnequal = shapes.some((s) => !s.equal && picked.has(s.id))
    const missedEqual = shapes.some((s) => s.equal && !picked.has(s.id))
    if (pickedUnequal) setStatus({ kind: 'hint', text: copy.hintUnequal })
    else if (missedEqual) setStatus({ kind: 'hint', text: copy.hintMissing })
    else setStatus({ kind: 'success', text: copy.success })
  }

  return (
    <div>
      <p className="text-center text-xl font-bold">{t(copy.instruction)}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {shapes.map((shape) => {
          const isPicked = picked.has(shape.id)
          return (
            <button
              key={shape.id}
              type="button"
              aria-pressed={isPicked}
              aria-label={t(shape.label)}
              disabled={solved}
              onClick={() => toggle(shape.id)}
              className={cn(
                'relative grid aspect-square place-items-center rounded-3xl border-[3px] bg-sheet p-3 transition-colors',
                isPicked ? 'border-leaf bg-leaf-wash' : 'border-ink/15 hover:border-ink/40',
              )}
            >
              <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
                {shape.drawing}
              </svg>
              {isPicked && (
                <span className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-leaf text-white">
                  <Check className="size-5" aria-hidden="true" />
                </span>
              )}
            </button>
          )
        })}
      </div>
      <ActivityFeedback status={status} onCheck={check} onDone={onComplete} />
    </div>
  )
}
