import {
  ArrowLeft,
  Calculator,
  Lock,
  Map,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router'

import { MASTERED_THRESHOLD } from '@/agent/mastery'
import { recommendLesson } from '@/agent/recommend'
import { Avatar } from '@/components/Avatar'
import { Mascot } from '@/components/Mascot'
import { MasteryBadge } from '@/components/MasteryBadge'
import { pressClasses } from '@/components/pressClasses'
import { concepts, subjects } from '@/data/concepts'
import { lessonOrder, lessons } from '@/data/lessons'
import type { Lesson, StudentState, SubjectId } from '@/domain/types'
import { formatNumber, formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useActiveStudent } from '@/store/appContext'

const subjectStyle: Record<SubjectId, { card: string; icon: typeof Map }> = {
  math: { card: 'bg-lavender-deep', icon: Calculator },
  social: { card: 'bg-butter', icon: Map },
}

const isMastered = (state: StudentState, lesson: Lesson) =>
  (state.mastery[lesson.focusConceptId] ?? 0) >= MASTERED_THRESHOLD

function LessonRow({
  lesson,
  state,
  suggested,
}: {
  lesson: Lesson
  state: StudentState
  suggested: boolean
}) {
  const { t } = useLocale()
  const ready = lesson.status === 'ready'
  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-[1.25rem] bg-white/75 px-4 py-3.5',
        suggested && 'ring-3 ring-brand',
        !ready && 'opacity-70',
      )}
    >
      <div className="min-w-[12rem] flex-1">
        <h3 className="text-xl font-extrabold">{t(lesson.title)}</h3>
        <p className="text-base text-ink-soft">{t(lesson.blurb)}</p>
      </div>
      {ready ? (
        <>
          <MasteryBadge value={state.mastery[lesson.focusConceptId]} />
          <Link
            to={`/learn/${lesson.id}`}
            className={pressClasses(suggested ? 'primary' : 'dark', 'md')}
            aria-label={`${t(ui.playLesson)}: ${t(lesson.title)}`}
          >
            <Play className="size-5 fill-current rtl:-scale-x-100" aria-hidden="true" />
            {t(ui.playLesson)}
          </Link>
        </>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-base font-bold text-ink-soft">
          <Lock className="size-5" aria-hidden="true" />
          {t(ui.comingSoon)}
        </span>
      )}
    </li>
  )
}

function Stat({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: typeof Star
  value: string
  label: string
  tone: string
}) {
  return (
    <li className="flex items-center gap-3">
      <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', tone)}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-2xl font-extrabold tabular-nums">{value}</span>
        <span className="text-base text-ink-soft">{label}</span>
      </span>
    </li>
  )
}

export function HomePage() {
  const { locale, t } = useLocale()
  const active = useActiveStudent()
  if (!active) return null
  const { profile, state } = active
  const suggestion = recommendLesson(state)

  const allConcepts = Object.values(concepts)
  const masteredCount = allConcepts.filter(
    (concept) => (state.mastery[concept.id] ?? 0) >= MASTERED_THRESHOLD,
  ).length
  const activitiesDone = state.events.filter((event) => event.type === 'activity-done').length

  return (
    <div>
      <header className="flex items-center gap-4">
        <Avatar id={profile.avatar} className="size-16 text-4xl" />
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">
            {t(formatText(ui.homeGreeting, { name: profile.nickname }))}
          </h1>
          <p className="mt-1 text-xl text-ink-soft">
            {t(ui.homeIntro)} <span className="font-bold text-ink">{t(ui.grade4)}</span>
          </p>
        </div>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="suggested-title"
          className="hero-gradient relative flex min-h-64 overflow-hidden rounded-[2rem] p-6 pb-36 text-white sm:p-8"
        >
          <span className="hero-ring -start-16 -top-16 size-48" aria-hidden="true" />
          <div className="relative z-10 max-w-md sm:max-w-[62%]">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-base font-bold">
              <Sparkles className="size-4" aria-hidden="true" />
              {t(ui.suggested)}
            </p>
            <h2
              id="suggested-title"
              className="mt-3 text-3xl leading-snug font-extrabold sm:text-4xl"
            >
              <mark>{t(suggestion.title)}</mark>
            </h2>
            <p className="mt-2 text-lg text-white/90">{t(suggestion.blurb)}</p>
            <Link
              to={`/learn/${suggestion.id}`}
              className="mt-5 inline-flex min-h-13 items-center gap-2 rounded-[1.1rem] bg-night px-5 text-lg font-bold text-white hover:bg-ink"
            >
              {t(ui.bannerCta)}
              <ArrowLeft className="size-5 ltr:rotate-180" aria-hidden="true" />
            </Link>
          </div>
          <Mascot
            className="absolute -end-2 -bottom-5 size-36 sm:size-48 xl:size-52"
            mood="happy"
          />
        </section>

        <section className="sheet p-6" aria-labelledby="stats-title">
          <h2 id="stats-title" className="text-xl font-extrabold">
            {t(ui.statsTitle)}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
            <Stat
              icon={Star}
              value={formatNumber(state.stars, locale)}
              label={t(ui.stars)}
              tone="bg-mango text-mango-ink"
            />
            <Stat
              icon={Trophy}
              value={`${formatNumber(masteredCount, locale)} / ${formatNumber(allConcepts.length, locale)}`}
              label={t(ui.statsMastered)}
              tone="bg-brand-wash text-brand-ink"
            />
            <Stat
              icon={Target}
              value={formatNumber(activitiesDone, locale)}
              label={t(ui.statsActivities)}
              tone="bg-mint-wash text-leaf-ink"
            />
          </ul>
        </section>
      </div>

      <h2 className="mt-10 text-2xl font-extrabold">{t(ui.mySubjects)}</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {(['math', 'social'] as const).map((subjectId) => {
          const subjectLessons = lessonOrder
            .map((id) => lessons[id])
            .filter((lesson) => lesson.subject === subjectId)
          const ready = subjectLessons.filter((lesson) => lesson.status === 'ready')
          const done = ready.filter((lesson) => isMastered(state, lesson)).length
          const percent = ready.length ? Math.round((done / ready.length) * 100) : 0
          const SubjectIcon = subjectStyle[subjectId].icon
          return (
            <section
              key={subjectId}
              aria-labelledby={`subject-${subjectId}`}
              className={cn('rounded-[2rem] p-5 sm:p-6', subjectStyle[subjectId].card)}
            >
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/60">
                  <SubjectIcon className="size-7" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`subject-${subjectId}`} className="text-2xl font-extrabold">
                    {t(subjects[subjectId].title)}
                  </h2>
                  <p className="text-base">
                    {t(formatText(ui.lessonsMastered, { done, total: ready.length }))}
                  </p>
                  <div
                    className="mt-2 h-2 w-3/4 overflow-hidden rounded-full bg-white/60"
                    aria-hidden="true"
                  >
                    <div className="h-full rounded-full bg-ink" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              </div>
              <ul className="mt-5 space-y-3">
                {subjectLessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    state={state}
                    suggested={lesson.id === suggestion.id}
                  />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
