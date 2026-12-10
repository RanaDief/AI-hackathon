import { useState, type KeyboardEvent } from 'react'

import type { NileZoneId } from '@/domain/types'
import { ActivityFeedback, type ActivityStatus } from '@/features/activities/ActivityFeedback'
import { EgyptMap } from '@/features/activities/EgyptMap'
import { zones } from '@/features/activities/egyptGeography'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { cn } from '@/lib/cn'

/** Where villages appear inside each livable zone, in order. */
const villageSlots: Partial<Record<NileZoneId, { x: number; y: number }[]>> = {
  valley: [
    { x: 178, y: 334 },
    { x: 186, y: 236 },
    { x: 162, y: 168 },
  ],
  delta: [
    { x: 134, y: 74 },
    { x: 168, y: 74 },
    { x: 152, y: 100 },
  ],
}

/** Desert names are printed on the map so children can read why a spot does not work. */
const zoneLabels: Partial<Record<NileZoneId, { x: number; y: number }>> = {
  'west-desert': { x: 80, y: 230 },
  'east-desert': { x: 226, y: 190 },
}

const copy = {
  mapLabel: { ar: 'خريطة مبسطة لمصر', en: 'Simple map of Egypt' },
  count: { ar: 'القرى: {built} من {needed}', en: 'Villages: {built} of {needed}' },
  desert: {
    ar: '{zone}: رمال وحرارة وماء قليل، لا يكفي للشرب والزراعة. جرّب مكانًا آخر.',
    en: '{zone}: sand, heat and very little water, not enough to drink and farm. Try another place.',
  },
  full: {
    ar: 'هذا المكان امتلأ! ابحث عن مكان آخر قرب الماء.',
    en: 'This place is full! Find another spot near water.',
  },
  built: {
    ar: 'بُنيت قرية في {zone}: ماء للشرب وطمي للزراعة.',
    en: 'Village built in {zone}: water to drink and silt to farm.',
  },
  success: {
    ar: 'أحسنت! القرى قرب النيل لأنه يعطي الماء والأرض الخصبة. لذلك قالوا: مصر هبة النيل.',
    en: 'Well done! Villages sit by the Nile because it gives water and fertile land. That is why Egypt is called the gift of the Nile.',
  },
}

interface Village {
  zone: NileZoneId
  x: number
  y: number
}

interface NileLifeMapProps {
  activeZones: NileZoneId[]
  villagesNeeded: number
  onComplete: () => void
}

/** Tap the map to found villages; the desert explains why people do not settle there. */
export function NileLifeMap({ activeZones, villagesNeeded, onComplete }: NileLifeMapProps) {
  const { t } = useLocale()
  const [villages, setVillages] = useState<Village[]>([])
  const [status, setStatus] = useState<ActivityStatus>({ kind: 'idle' })
  const solved = villages.length >= villagesNeeded

  const tap = (zoneId: NileZoneId) => {
    if (solved) return
    const zone = zones[zoneId]
    if (!zone.livable) {
      setStatus({ kind: 'hint', text: formatText(copy.desert, { zone: zone.name }) })
      return
    }
    const used = villages.filter((v) => v.zone === zoneId).length
    const slot = villageSlots[zoneId]?.[used]
    if (!slot) {
      setStatus({ kind: 'hint', text: copy.full })
      return
    }
    const next = [...villages, { zone: zoneId, ...slot }]
    setVillages(next)
    setStatus(
      next.length >= villagesNeeded ? { kind: 'success', text: copy.success } : { kind: 'idle' },
    )
  }

  const onKey = (event: KeyboardEvent, zoneId: NileZoneId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      tap(zoneId)
    }
  }

  const lastVillage = villages.at(-1)

  return (
    <div>
      <p className="mb-4 text-center text-xl font-bold" aria-live="polite">
        {t(formatText(copy.count, { built: villages.length, needed: villagesNeeded }))}
      </p>
      <EgyptMap label={t(copy.mapLabel)}>
        {activeZones.map((zoneId) => (
          <path
            key={zoneId}
            d={zones[zoneId].path}
            role="button"
            tabIndex={solved ? -1 : 0}
            aria-label={t(zones[zoneId].name)}
            onClick={() => tap(zoneId)}
            onKeyDown={(event) => onKey(event, zoneId)}
            fill="transparent"
            className={cn(
              'cursor-pointer outline-none hover:fill-white/25',
              'focus-visible:fill-white/30 focus-visible:stroke-brand-ink focus-visible:[stroke-width:4]',
            )}
          />
        ))}
        {activeZones
          .filter((zoneId) => zoneLabels[zoneId])
          .map((zoneId) => {
            const { x, y } = zoneLabels[zoneId]!
            return (
              <text
                key={`label-${zoneId}`}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#8a5a1c"
                pointerEvents="none"
              >
                {t(zones[zoneId].name)}
              </text>
            )
          })}
        {villages.map((village, index) => (
          // The CSS animation sets `transform`, so it lives on an inner group to keep the
          // positioning `transform` attribute of the outer one.
          <g
            key={index}
            transform={`translate(${village.x - 12} ${village.y - 12})`}
            pointerEvents="none"
            aria-hidden="true"
          >
            <g className="animate-pop">
              <path
                d="M2 11 L12 2 L22 11 Z"
                fill="#d63a6f"
                stroke="#201a27"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect
                x="4"
                y="11"
                width="16"
                height="12"
                fill="#fff"
                stroke="#201a27"
                strokeWidth="2"
              />
              <rect x="10" y="15" width="5" height="8" fill="#201a27" />
            </g>
          </g>
        ))}
      </EgyptMap>
      {lastVillage && !solved && (
        <p className="mt-2 text-center text-base text-leaf-ink">
          {t(formatText(copy.built, { zone: zones[lastVillage.zone].name }))}
        </p>
      )}
      <ActivityFeedback status={status} onDone={onComplete} />
    </div>
  )
}
