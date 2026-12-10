import { useCallback, useRef, useState } from 'react'

import { completeActivity, startSession, submitAnswer, type TutorResult } from '@/agent/tutor'
import type { SessionEntry, TutorContext, TutorTurn } from '@/agent/types'
import type { Lesson, StudentProfile, StudentState } from '@/domain/types'
import { useApp } from '@/store/appContext'

export interface AnsweredItem {
  itemId: string
  choiceId: string
  correct: boolean
}

interface SessionState {
  history: SessionEntry[]
  turns: TutorTurn[]
  /** `feedback`: show the result of the last answer before moving on. */
  phase: 'content' | 'feedback'
  answered?: AnsweredItem
}

/**
 * Runs one lesson session: feeds the child's actions to the tutor loop, records each turn in
 * the student model and exposes what to show next.
 */
export function useLessonSession(
  lesson: Lesson,
  student: StudentProfile,
  studentState: StudentState,
) {
  const { dispatch } = useApp()

  const [session, setSession] = useState<SessionState>(() => {
    const { turn, history } = startSession({ lesson, student, studentState, history: [] })
    return { history, turns: [turn], phase: 'content' }
  })

  // The latest session, updated synchronously in the handlers below, so a double tap cannot
  // submit the same answer twice before React re-renders.
  const latest = useRef(session)

  const apply = useCallback(
    (result: TutorResult, extra: Pick<SessionState, 'phase' | 'answered'>) => {
      dispatch({
        type: 'record-turn',
        studentId: student.id,
        lessonId: lesson.id,
        turn: result.turn,
        now: new Date().toISOString(),
      })
      const next: SessionState = {
        history: result.history,
        turns: [...latest.current.turns, result.turn],
        ...extra,
      }
      latest.current = next
      setSession(next)
    },
    [dispatch, lesson.id, student.id],
  )

  const context = (history: SessionEntry[]): TutorContext => ({
    lesson,
    student,
    studentState,
    history,
  })

  const currentTurn = session.turns[session.turns.length - 1]

  const answer = (choiceId: string) => {
    const { phase, turns, history } = latest.current
    const decision = turns[turns.length - 1].decision
    if (phase !== 'content' || decision.action !== 'check') return
    const result = submitAnswer(context(history), decision.itemId, choiceId)
    apply(result, {
      phase: 'feedback',
      answered: { itemId: decision.itemId, choiceId, correct: result.turn.correct === true },
    })
  }

  const finishActivity = () => {
    const { phase, turns, history } = latest.current
    const decision = turns[turns.length - 1].decision
    if (phase !== 'content' || decision.action !== 'teach') return
    apply(completeActivity(context(history), decision.activityId), { phase: 'content' })
  }

  const proceed = () => {
    const next: SessionState = { ...latest.current, phase: 'content', answered: undefined }
    latest.current = next
    setSession(next)
  }

  const starsEarned = session.turns.reduce((sum, turn) => sum + turn.update.stars, 0)

  return {
    turns: session.turns,
    currentTurn,
    phase: session.phase,
    answered: session.answered,
    starsEarned,
    answer,
    finishActivity,
    proceed,
  }
}
