import { SpeakButton } from '@/components/SpeakButton'
import type { Activity } from '@/domain/types'
import { EqualPartsSort } from '@/features/activities/EqualPartsSort'
import { NileJourney } from '@/features/activities/NileJourney'
import { NileLifeMap } from '@/features/activities/NileLifeMap'
import { PizzaBuilder } from '@/features/activities/PizzaBuilder'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'

function ActivityBody({ activity, onComplete }: { activity: Activity; onComplete: () => void }) {
  const { config } = activity
  switch (config.kind) {
    case 'pizza-builder':
      return (
        <PizzaBuilder
          target={config.target}
          showLabels={config.showLabels}
          onComplete={onComplete}
        />
      )
    case 'equal-parts-sort':
      return <EqualPartsSort onComplete={onComplete} />
    case 'nile-journey':
      return (
        <NileJourney route={config.stops} showArrows={config.showArrows} onComplete={onComplete} />
      )
    case 'nile-life-map':
      return (
        <NileLifeMap
          activeZones={config.zones}
          villagesNeeded={config.villagesNeeded}
          onComplete={onComplete}
        />
      )
  }
}

export function ActivityView({
  activity,
  onComplete,
}: {
  activity: Activity
  onComplete: () => void
}) {
  const { t } = useLocale()
  return (
    <section aria-labelledby={`a-${activity.id}`}>
      <p className="inline-flex rounded-full bg-brand-wash px-3.5 py-1 text-base font-bold text-brand-ink">
        {t(ui.activityLabel)}
      </p>
      <h2 id={`a-${activity.id}`} className="mt-1 text-2xl font-extrabold sm:text-3xl">
        {t(activity.title)}
      </h2>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">{t(activity.narration)}</p>
      <SpeakButton text={activity.narration} className="mt-3" />
      <div className="mt-6">
        <ActivityBody activity={activity} onComplete={onComplete} />
      </div>
    </section>
  )
}
