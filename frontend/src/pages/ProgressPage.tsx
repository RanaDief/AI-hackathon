import { ArrowLeft, CheckCircle2, Lightbulb, Sparkles, Star, Target, Trophy } from 'lucide-react'
import { Link } from 'react-router'

import { MASTERED_THRESHOLD } from '@/agent/mastery'
import { recommendLesson } from '@/agent/recommend'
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

/** Overall progress as a ring, like the template's progress summary. */
function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const { locale } = useLocale()
  return (
    <div
      className="grid size-32 shrink-0 place-items-center rounded-full p-3"
      style={{ background: `conic-gradient(#8062e8 ${percent * 3.6}deg, #eceaf0 0deg)` }}
      role="img"
      aria-label={`${label}: ${percent}%`}
    >
      <span className="flex size-full flex-col items-center justify-center rounded-full bg-sheet">
        <span className="text-3xl font-extrabold tabular-nums">
          {formatNumber(percent, locale)}٪
        </span>
        <span className="text-sm text-ink-soft">{label}</span>
      </span>
    </div>
  )
}

export function ProgressPage() {
  const { locale, t } = useLocale()
  const active = useActiveStudent()
  if (!active) return null
  const { profile, state } = active

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
  })

  const allConcepts = Object.values(concepts)
  const overall = Math.round(
    (allConcepts.reduce((sum, concept) => sum + (state.mastery[concept.id] ?? 0), 0) /
      allConcepts.length) *
      100,
  )
  const masteredCount = allConcepts.filter(
    (concept) => (state.mastery[concept.id] ?? 0) >= MASTERED_THRESHOLD,
  ).length
  const activitiesDone = state.events.filter((event) => event.type === 'activity-done').length

  const noticed = (Object.entries(state.misconceptions) as [MisconceptionId, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])

  const recent = [...state.events].reverse().slice(0, RECENT_EVENTS)
  const suggestion = recommendLesson(state)

  const stats = [
    { icon: Star, value: formatNumber(state.stars, locale), label: ui.progressStars },
    {
      icon: Trophy,
      value: `${formatNumber(masteredCount, locale)} / ${formatNumber(allConcepts.length, locale)}`,
      label: ui.statsMastered,
    },
    { icon: Target, value: formatNumber(activitiesDone, locale), label: ui.statsActivities },
  ]

  return (
    <div>
      <h1 className="text-4xl font-extrabold sm:text-5xl">{t(ui.progressTitle)}</h1>
      <p className="mt-1 text-xl text-ink-soft">{t(ui.progressIntro)}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="sheet flex items-center gap-6 p-6" aria-labelledby="summary">
          <ProgressRing percent={overall} label={t(ui.progressOverall)} />
          <div>
            <h2 id="summary" className="text-2xl font-extrabold">
              {t(formatText(ui.progressCheer, { name: profile.nickname }))}
            </h2>
            <p className="mt-1 text-lg text-ink-soft">{t(ui.progressCheerBody)}</p>
          </div>
        </section>

        <ul className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <li
              key={stat.label.en}
              className="sheet flex flex-col items-center justify-center gap-1 p-4 text-center"
            >
              <stat.icon className="size-7 text-brand" aria-hidden="true" />
              <span className="text-2xl font-extrabold tabular-nums">{stat.value}</span>
              <span className="text-sm leading-tight text-ink-soft">{t(stat.label)}</span>
            </li>
          ))}
        </ul>
      </div>

      <h2 className="mt-10 text-2xl font-extrabold">{t(ui.progressMastery)}</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {(['math', 'social'] as SubjectId[]).map((subjectId) => (
          <section key={subjectId} className="sheet p-5 sm:p-6" aria-labelledby={`p-${subjectId}`}>
            <h3 id={`p-${subjectId}`} className="text-2xl font-extrabold">
              {t(subjects[subjectId].title)}
            </h3>
            <ul className="mt-4 space-y-5">
              {allConcepts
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

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section
            className="rounded-[var(--radius-sheet)] bg-mango-wash p-6"
            aria-labelledby="noticed"
          >
            <h2 id="noticed" className="flex items-center gap-2 text-2xl font-extrabold">
              <Sparkles className="size-6 text-mango-ink" aria-hidden="true" />
              {t(ui.progressNoticed)}
            </h2>
            {noticed.length === 0 ? (
              <p className="mt-3 text-lg">{t(ui.progressNothingNoticed)}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {noticed.map(([id]) => (
                  <li key={id} className="rounded-2xl bg-white/70 p-3 text-lg leading-relaxed">
                    {t(misconceptions[id].kidNote)}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className="flex items-center gap-4 rounded-[var(--radius-sheet)] bg-ink p-5 text-white"
            aria-labelledby="recommend"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orchid text-ink">
              <Lightbulb className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-white/70">{t(ui.progressRecommend)}</p>
              <h2 id="recommend" className="text-xl font-extrabold">
                {t(suggestion.title)}
              </h2>
            </div>
            <Link
              to={`/learn/${suggestion.id}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-mango px-4 font-bold text-ink hover:brightness-105"
            >
              {t(ui.playLesson)}
              <ArrowLeft className="size-5 ltr:rotate-180" aria-hidden="true" />
            </Link>
          </section>
        </div>

        <section className="sheet p-5 sm:p-6" aria-labelledby="recent">
          <h2 id="recent" className="text-2xl font-extrabold">
            {t(ui.progressRecent)}
          </h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-lg text-ink-soft">{t(ui.progressNoActivity)}</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {recent.map((event) => (
                <li key={event.id} className="flex items-start gap-3 rounded-2xl bg-canvas p-3">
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
