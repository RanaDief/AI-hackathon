import { CheckCircle2, Sparkles, Star } from 'lucide-react'

import { MasteryBadge, MasteryBar } from '@/components/MasteryBadge'
import { concepts, misconceptions, subjects } from '@/data/concepts'
import { lessons } from '@/data/lessons'
import type { LearningEvent, MisconceptionId, SubjectId, Text } from '@/domain/types'
import { formatNumber, formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { useActiveStudent } from '@/store/appContext'

const RECENT_EVENTS = 8

function eventText(event: LearningEvent): Text {
  const lesson = lessons[event.lessonId]?.title ?? { ar: event.lessonId, en: event.lessonId }
  switch (event.type) {
    case 'answered':
      return formatText(event.correct ? ui.eventAnsweredRight : ui.eventAnsweredWrong, { lesson })
    case 'activity-done':
      return formatText(ui.eventActivity, { lesson })
    case 'lesson-mastered':
      return formatText(ui.eventMastered, { lesson })
    case 'lesson-needs-practice':
      return formatText(ui.eventPractice, { lesson })
  }
}

export function ProgressPage() {
  const { locale, t } = useLocale()
  const active = useActiveStudent()
  if (!active) return null
  const { state } = active

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
  })

  const noticed = (Object.entries(state.misconceptions) as [MisconceptionId, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])

  const recent = [...state.events].reverse().slice(0, RECENT_EVENTS)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{t(ui.progressTitle)}</h1>
        <p className="inline-flex items-center gap-2 rounded-2xl bg-mango-wash px-5 py-3">
          <Star className="size-8 fill-mango text-mango-deep" aria-hidden="true" />
          <span className="text-4xl font-extrabold tabular-nums">
            {formatNumber(state.stars, locale)}
          </span>
          <span className="text-lg font-bold">{t(ui.progressStars)}</span>
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {(['math', 'social'] as SubjectId[]).map((subjectId) => (
          <section key={subjectId} className="sheet p-5 sm:p-6" aria-labelledby={`p-${subjectId}`}>
            <h2 id={`p-${subjectId}`} className="text-2xl font-extrabold">
              {t(subjects[subjectId].title)}
            </h2>
            <ul className="mt-4 space-y-5">
              {Object.values(concepts)
                .filter((concept) => concept.subject === subjectId)
                .map((concept) => (
                  <li key={concept.id}>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-lg font-bold">{t(concept.title)}</span>
                      <MasteryBadge value={state.mastery[concept.id]} className="text-sm" />
                    </div>
                    <MasteryBar value={state.mastery[concept.id]} label={t(concept.title)} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section
          className="lined-page rounded-[var(--radius-sheet)] border-2 border-ink/10 py-5 ps-12 pe-5"
          aria-labelledby="noticed"
        >
          <h2 id="noticed" className="flex items-center gap-2 text-2xl font-extrabold">
            <Sparkles className="size-6 text-hibiscus" aria-hidden="true" />
            {t(ui.progressNoticed)}
          </h2>
          {noticed.length === 0 ? (
            <p className="mt-3 text-lg text-ink-soft">{t(ui.progressNothingNoticed)}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {noticed.map(([id]) => (
                <li key={id} className="text-lg leading-relaxed">
                  {t(misconceptions[id].kidNote)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="sheet p-5 sm:p-6" aria-labelledby="recent">
          <h2 id="recent" className="text-2xl font-extrabold">
            {t(ui.progressRecent)}
          </h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-lg text-ink-soft">{t(ui.progressNoActivity)}</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {recent.map((event) => (
                <li key={event.id} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-leaf" aria-hidden="true" />
                  <div>
                    <p className="text-lg">{t(eventText(event))}</p>
                    <p className="text-sm text-ink-soft">
                      <time dateTime={event.at}>{dateFormat.format(new Date(event.at))}</time>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
