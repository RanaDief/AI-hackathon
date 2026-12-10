import { Star } from 'lucide-react'

import type { MascotMood } from '@/components/Mascot'
import { PressButton } from '@/components/PressButton'
import { activities } from '@/data/activities'
import { subjects } from '@/data/concepts'
import { items } from '@/data/items'
import type { Lesson, StudentProfile, StudentState } from '@/domain/types'
import { ActivityView } from '@/features/lesson/ActivityView'
import { AgentNotebook } from '@/features/lesson/AgentNotebook'
import { FinishCard } from '@/features/lesson/FinishCard'
import { TutorBubble } from '@/features/lesson/TutorBubble'
import { QuestionCard } from '@/features/lesson/QuestionCard'
import { useLessonSession } from '@/features/lesson/useLessonSession'
import { formatNumber, formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'

interface LessonSessionProps {
  lesson: Lesson
  student: StudentProfile
  studentState: StudentState
}

export function LessonSession({ lesson, student, studentState }: LessonSessionProps) {
  const { locale, t } = useLocale()
  const session = useLessonSession(lesson, student, studentState)
  const { currentTurn, phase, answered } = session
  const decision = currentTurn.decision

  const mood: MascotMood =
    (phase === 'feedback' && currentTurn.correct) ||
    (decision.action === 'finish' && decision.outcome === 'mastered')
      ? 'cheer'
      : phase === 'feedback'
        ? 'thinking'
        : 'happy'

  const continueLabel =
    decision.action === 'teach'
      ? formatText(ui.continueToActivity, { title: activities[decision.activityId].title })
      : decision.action === 'check'
        ? ui.continueToQuestion
        : ui.continueToResult

  let content
  if (phase === 'feedback' && answered) {
    content = (
      <>
        <QuestionCard item={items[answered.itemId]} answered={answered} />
        <div className="mt-8 flex justify-center">
          <PressButton variant="primary" size="lg" onClick={session.proceed} autoFocus>
            {t(continueLabel)}
          </PressButton>
        </div>
      </>
    )
  } else if (decision.action === 'check') {
    content = (
      <QuestionCard key={decision.itemId} item={items[decision.itemId]} onAnswer={session.answer} />
    )
  } else if (decision.action === 'teach') {
    content = (
      <ActivityView
        key={decision.activityId}
        activity={activities[decision.activityId]}
        onComplete={session.finishActivity}
      />
    )
  } else {
    content = (
      <FinishCard decision={decision} lessonId={lesson.id} starsEarned={session.starsEarned} />
    )
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
      <div className="min-w-0">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex rounded-full bg-mango-wash px-3 py-0.5 text-base font-bold text-mango-ink">
              {t(subjects[lesson.subject].title)}
            </p>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{t(lesson.title)}</h1>
          </div>
          <p
            className="inline-flex items-center gap-1.5 rounded-full bg-sheet px-4 py-1.5 text-lg font-bold shadow-[var(--shadow-card)]"
            aria-label={t(formatText(ui.sessionStars, { count: session.starsEarned }))}
          >
            <Star className="size-5 fill-mango text-mango-deep" aria-hidden="true" />
            {formatNumber(session.starsEarned, locale)}
          </p>
        </header>

        <TutorBubble message={currentTurn.message} mood={mood} />

        <div className="sheet mt-4 p-5 sm:p-8">{content}</div>
      </div>

      <div className="xl:sticky xl:top-8">
        <AgentNotebook turns={session.turns} />
      </div>
    </div>
  )
}
