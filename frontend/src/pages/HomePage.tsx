import { Lock, Play } from 'lucide-react'
import { Link } from 'react-router'

import { recommendLesson } from '@/agent/recommend'
import { Hodhod } from '@/components/Hodhod'
import { MasteryBadge } from '@/components/MasteryBadge'
import { pressClasses } from '@/components/pressClasses'
import { subjects } from '@/data/concepts'
import { lessonOrder, lessons } from '@/data/lessons'
import type { Lesson, StudentState, SubjectId } from '@/domain/types'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useActiveStudent } from '@/store/appContext'

const subjectStyle: Record<SubjectId, { tab: string; emoji: string }> = {
  math: { tab: 'bg-mango', emoji: '🍕' },
  social: { tab: 'bg-nile', emoji: '🌊' },
}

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
        'flex flex-wrap items-center gap-4 rounded-2xl border-2 px-4 py-4 sm:flex-nowrap',
        suggested ? 'border-mango bg-mango-wash' : 'border-ink/10 bg-sheet',
        !ready && 'opacity-70',
      )}
    >
      <div className="min-w-0 flex-1">
        {suggested && (
          <p className="mb-1 inline-flex items-center gap-1 text-base font-bold text-[#8a5a00]">
            <Hodhod className="size-6" />
            {t(ui.suggested)}
          </p>
        )}
        <h3 className="text-xl font-extrabold">{t(lesson.title)}</h3>
        <p className="text-base text-ink-soft">{t(lesson.blurb)}</p>
      </div>
      {ready ? (
        <>
          <MasteryBadge value={state.mastery[lesson.focusConceptId]} />
          <Link
            to={`/learn/${lesson.id}`}
            className={pressClasses(suggested ? 'mango' : 'nile', 'md')}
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

export function HomePage() {
  const { t } = useLocale()
  const active = useActiveStudent()
  if (!active) return null
  const { profile, state } = active
  const suggestion = recommendLesson(state)

  return (
    <div>
      <h1 className="text-4xl font-extrabold sm:text-5xl">
        {t(formatText(ui.homeGreeting, { name: profile.nickname }))}
      </h1>
      <p className="mt-2 text-xl text-ink-soft">
        {t(ui.homeIntro)} <span className="font-bold text-ink">{t(ui.grade4)}</span>
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {(['math', 'social'] as const).map((subjectId) => (
          <section
            key={subjectId}
            aria-labelledby={`subject-${subjectId}`}
            className="sheet relative overflow-hidden p-5 pt-8 sm:p-6 sm:pt-9"
          >
            {/* Coloured tab like a subject divider in a school binder */}
            <span
              className={cn('absolute inset-x-0 top-0 h-3', subjectStyle[subjectId].tab)}
              aria-hidden="true"
            />
            <h2
              id={`subject-${subjectId}`}
              className="flex items-center gap-2 text-2xl font-extrabold"
            >
              <span aria-hidden="true">{subjectStyle[subjectId].emoji}</span>
              {t(subjects[subjectId].title)}
            </h2>
            <ul className="mt-4 space-y-3">
              {lessonOrder
                .map((id) => lessons[id])
                .filter((lesson) => lesson.subject === subjectId)
                .map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    state={state}
                    suggested={lesson.id === suggestion.id}
                  />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
