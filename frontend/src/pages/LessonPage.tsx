import { ChevronLeft } from 'lucide-react'
import { Link, Navigate, useLocation, useParams } from 'react-router'

import { lessons } from '@/data/lessons'
import { LessonSession } from '@/features/lesson/LessonSession'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { useActiveStudent } from '@/store/appContext'

export function LessonPage() {
  const { t } = useLocale()
  const { lessonId = '' } = useParams()
  const location = useLocation()
  const active = useActiveStudent()
  const lesson = lessons[lessonId]

  if (!active) return null
  if (!lesson || lesson.status !== 'ready') return <Navigate to="/learn" replace />

  return (
    <div>
      <Link
        to="/learn"
        className="mb-4 inline-flex min-h-11 items-center gap-1 rounded-full pe-3 text-lg font-bold text-ink-soft hover:text-ink"
      >
        <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
        {t(ui.backToLessons)}
      </Link>
      {/* A new navigation (even to the same lesson) starts a fresh session. */}
      <LessonSession
        key={location.key}
        lesson={lesson}
        student={active.profile}
        studentState={active.state}
      />
    </div>
  )
}
