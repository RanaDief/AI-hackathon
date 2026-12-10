import type { TutorTurn } from '@/agent/types'
import { concepts } from '@/data/concepts'
import { lessons } from '@/data/lessons'
import { createSeedReviewQueue, createSeedStates, students } from '@/data/students'
import type {
  Consent,
  LearningEvent,
  LearningEventType,
  ReviewItem,
  StudentState,
} from '@/domain/types'
import { formatText } from '@/i18n/format'

export interface AppState {
  activeStudentId: string | null
  students: Record<string, StudentState>
  consent: Consent
  reviews: ReviewItem[]
}

export type AppAction =
  | { type: 'select-student'; studentId: string | null }
  | { type: 'record-turn'; studentId: string; lessonId: string; turn: TutorTurn; now: string }
  | { type: 'set-consent'; consent: Partial<Consent> }
  | { type: 'resolve-review'; reviewId: string; status: 'approved' | 'hidden' }
  | { type: 'delete-student-data'; studentId: string }
  | { type: 'reset' }

/** Keeps stored history small; older events are not needed by any screen. */
const MAX_EVENTS = 200

export const emptyStudentState = (): StudentState => ({
  mastery: {},
  misconceptions: {},
  stars: 0,
  events: [],
})

export function createInitialState(): AppState {
  return {
    activeStudentId: null,
    students: createSeedStates(),
    consent: { voice: true, saveProgress: true, shareWithTeacher: false },
    reviews: createSeedReviewQueue(),
  }
}

const flagReason = {
  ar: 'مطلوب دعم لـ{name} في «{concept}» بعد عدة محاولات',
  en: '{name} needs help with "{concept}" after several tries',
}

/** Applies one tutor turn to the student model and the event log. */
function recordTurn(
  state: AppState,
  action: Extract<AppAction, { type: 'record-turn' }>,
): AppState {
  const { studentId, lessonId, turn, now } = action
  const current = state.students[studentId] ?? emptyStudentState()
  const { update, decision } = turn

  const newEvents: LearningEvent[] = []
  const addEvent = (type: LearningEventType, extra: Partial<LearningEvent> = {}) =>
    newEvents.push({
      id: `${studentId}-${now}-${type}`,
      at: now,
      studentId,
      lessonId,
      type,
      conceptId: update.conceptId,
      ...extra,
    })

  if (turn.trigger === 'answer') {
    addEvent('answered', { correct: turn.correct, misconceptionId: turn.misconceptionId })
  }
  if (turn.trigger === 'activity') addEvent('activity-done')
  if (decision.action === 'finish') {
    addEvent(decision.outcome === 'mastered' ? 'lesson-mastered' : 'lesson-needs-practice')
  }

  const misconceptions = { ...current.misconceptions }
  if (update.misconceptionId) {
    misconceptions[update.misconceptionId] = (misconceptions[update.misconceptionId] ?? 0) + 1
  }

  const next: StudentState = {
    mastery:
      turn.trigger === 'start'
        ? current.mastery
        : { ...current.mastery, [update.conceptId]: update.masteryAfter },
    misconceptions,
    stars: current.stars + update.stars,
    events: [...current.events, ...newEvents].slice(-MAX_EVENTS),
  }

  let reviews = state.reviews
  if (decision.action === 'finish' && decision.flagForTeacher) {
    const student = students.find((s) => s.id === studentId)
    const lesson = lessons[lessonId]
    reviews = [
      {
        id: `review-${studentId}-${now}`,
        createdAt: now,
        lessonId,
        reason: formatText(flagReason, {
          name: student?.nickname ?? studentId,
          concept: concepts[lesson.focusConceptId].title,
        }),
        detail: decision.reason,
        status: 'pending',
      },
      ...reviews,
    ]
  }

  return { ...state, students: { ...state.students, [studentId]: next }, reviews }
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'select-student':
      return { ...state, activeStudentId: action.studentId }
    case 'record-turn':
      return recordTurn(state, action)
    case 'set-consent':
      return { ...state, consent: { ...state.consent, ...action.consent } }
    case 'resolve-review':
      return {
        ...state,
        reviews: state.reviews.map((review) =>
          review.id === action.reviewId ? { ...review, status: action.status } : review,
        ),
      }
    case 'delete-student-data':
      return {
        ...state,
        students: { ...state.students, [action.studentId]: emptyStudentState() },
      }
    case 'reset':
      return { ...createInitialState(), consent: state.consent }
  }
}
