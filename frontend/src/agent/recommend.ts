import { MASTERED_THRESHOLD } from '@/agent/mastery'
import { lessonOrder, lessons } from '@/data/lessons'
import type { Lesson, StudentState } from '@/domain/types'

/**
 * Which lesson Fahemny suggests on the home screen: unfinished practice first, then the first
 * lesson not yet mastered, in curriculum order.
 */
export function recommendLesson(state: StudentState): Lesson {
  const ready = lessonOrder.map((id) => lessons[id]).filter((lesson) => lesson.status === 'ready')
  const isMastered = (lesson: Lesson) =>
    (state.mastery[lesson.focusConceptId] ?? 0) >= MASTERED_THRESHOLD

  const lastFinish = [...state.events]
    .reverse()
    .find((event) => event.type === 'lesson-needs-practice' || event.type === 'lesson-mastered')
  if (lastFinish?.type === 'lesson-needs-practice') {
    const lesson = lessons[lastFinish.lessonId]
    if (lesson?.status === 'ready' && !isMastered(lesson)) return lesson
  }

  return ready.find((lesson) => !isMastered(lesson)) ?? ready[0]
}
