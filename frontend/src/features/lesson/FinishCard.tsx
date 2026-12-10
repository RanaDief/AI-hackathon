import { RotateCcw, Star } from 'lucide-react'

import type { Decision } from '@/agent/types'
import { PressLink } from '@/components/PressButton'
import { lessons } from '@/data/lessons'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'

interface FinishCardProps {
  decision: Extract<Decision, { action: 'finish' }>
  lessonId: string
  starsEarned: number
}

export function FinishCard({ decision, lessonId, starsEarned }: FinishCardProps) {
  const { t } = useLocale()
  const mastered = decision.outcome === 'mastered'
  const recommended = decision.recommendedLessonId
    ? lessons[decision.recommendedLessonId]
    : undefined
  const nextIsNew = recommended && recommended.id !== lessonId

  return (
    <section className="flex flex-col items-center py-4 text-center" aria-labelledby="finish-title">
      <div className="flex gap-1 text-mango-deep" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <Star
            key={i}
            className="animate-pop size-12 fill-current"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
      <h2 id="finish-title" className="mt-4 text-3xl font-extrabold">
        {t(mastered ? ui.finishMasteredTitle : ui.finishPracticeTitle)}
      </h2>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">
        {t(mastered ? ui.finishMasteredBody : ui.finishPracticeBody)}
      </p>
      <p className="mt-4 rounded-full bg-mango-wash px-4 py-1.5 text-lg font-bold text-mango-ink">
        {t(formatText(ui.sessionStars, { count: starsEarned }))}
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {nextIsNew && (
          <PressLink to={`/learn/${recommended.id}`} variant="primary" size="lg">
            {t(formatText(ui.nextLesson, { title: recommended.title }))}
          </PressLink>
        )}
        {!mastered && (
          // Same URL, new history entry: the lesson page restarts on every navigation.
          <PressLink to={`/learn/${lessonId}`} variant="dark" size="lg">
            <RotateCcw className="size-5" aria-hidden="true" />
            {t(ui.practiceAgain)}
          </PressLink>
        )}
        <PressLink to="/learn" variant="plain" size="lg">
          {t(ui.backToLessons)}
        </PressLink>
      </div>
    </section>
  )
}
