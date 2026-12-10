import { useState, type KeyboardEvent } from 'react'

import type { NileStopId } from '@/domain/types'
import { ActivityFeedback, type ActivityStatus } from '@/features/activities/ActivityFeedback'
import { EgyptMap } from '@/features/activities/EgyptMap'
import { DELTA_EAST, DELTA_WEST, RIVER_PATH, stops } from '@/features/activities/egyptGeography'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'

/** Chevrons along the river pointing north, used in the simplified version. */
const FLOW_ARROWS = [
  { x: 205, y: 310 },
  { x: 188, y: 210 },
]

const copy = {
  mapLabel: { ar: 'خريطة مبسطة لنهر النيل', en: 'Simple map of the Nile' },
  next: {
    ar: 'اضغط على المدينة التالية: أين تذهب القطرة الآن؟',
    en: 'Tap the next city: where does the drop go now?',
  },
  hintStart: {
    ar: 'تبدأ القطرة رحلتها في الجنوب، أسفل الخريطة.',
    en: 'The drop starts its trip in the south, at the bottom of the map.',
  },
  hintNorth: {
    ar: 'الماء يجري نحو الشمال، إلى أعلى الخريطة. بعد {city} أين نذهب؟',
    en: 'Water flows north, up the map. After {city}, where next?',
  },
  success: {
    ar: 'وصلت إلى البحر المتوسط! النيل يجري من الجنوب إلى الشمال.',
    en: 'You reached the Mediterranean! The Nile flows from south to north.',
  },
}

interface NileJourneyProps {
  route: NileStopId[]
  showArrows: boolean
  onComplete: () => void
}

/** The child is a water drop and taps the cities in the order the Nile reaches them. */
export function NileJourney({ route, showArrows, onComplete }: NileJourneyProps) {
  const { t } = useLocale()
  const [reached, setReached] = useState(0)
  const [status, setStatus] = useState<ActivityStatus>({ kind: 'idle' })
  const solved = reached === route.length

  const tap = (stop: NileStopId) => {
    if (solved) return
    if (stop === route[reached]) {
      const next = reached + 1
      setReached(next)
      setStatus(next === route.length ? { kind: 'success', text: copy.success } : { kind: 'idle' })
      return
    }
    if (reached === 0) setStatus({ kind: 'hint', text: copy.hintStart })
    else
      setStatus({
        kind: 'hint',
        text: formatText(copy.hintNorth, { city: stops[route[reached - 1]].name }),
      })
  }

  const onKey = (event: KeyboardEvent, stop: NileStopId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      tap(stop)
    }
  }

  const drop = reached > 0 ? stops[route[reached - 1]] : undefined

  return (
    <div>
      <p className="mb-4 text-center text-xl font-bold">{t(copy.next)}</p>
      <EgyptMap label={t(copy.mapLabel)}>
        {(showArrows || solved) && (
          <g
            stroke="#0b6f7d"
            strokeWidth="3"
            fill="none"
            strokeDasharray="6 6"
            className="animate-water"
          >
            <path d={RIVER_PATH} />
            <path d={DELTA_WEST} />
            <path d={DELTA_EAST} />
          </g>
        )}
        {showArrows &&
          FLOW_ARROWS.map(({ x, y }) => (
            <path
              key={y}
              d={`M${x - 8} ${y + 6} L${x} ${y - 6} L${x + 8} ${y + 6}`}
              stroke="#0b6f7d"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            />
          ))}
        {route.map((id, index) => {
          const stop = stops[id]
          const done = index < reached
          return (
            <g
              key={id}
              role="button"
              tabIndex={solved ? -1 : 0}
              aria-label={t(stop.name)}
              aria-pressed={done}
              onClick={() => tap(id)}
              onKeyDown={(event) => onKey(event, id)}
              className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-brand-ink [&:focus-visible>circle]:[stroke-width:5]"
            >
              <circle
                cx={stop.x}
                cy={stop.y}
                r="13"
                fill={done ? '#2e9e62' : '#fff'}
                stroke="#201a27"
                strokeWidth="3"
              />
              <text
                x={stop.x - 22}
                y={stop.y + 5}
                textAnchor="end"
                fontSize="15"
                fontWeight="800"
                fill="#201a27"
                paintOrder="stroke"
                stroke="#fff"
                strokeWidth="4"
              >
                {t(stop.name)}
              </text>
            </g>
          )
        })}
        {drop && (
          <path
            key={reached}
            d={`M${drop.x} ${drop.y - 34} c-8 10 -12 16 -12 22 a12 12 0 0 0 24 0 c0 -6 -4 -12 -12 -22 Z`}
            fill="#12a4b6"
            stroke="#fff"
            strokeWidth="2"
            className="animate-pop"
            aria-hidden="true"
          />
        )}
      </EgyptMap>
      <ActivityFeedback status={status} onDone={onComplete} />
    </div>
  )
}
