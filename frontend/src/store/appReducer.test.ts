import { recommendLesson } from '@/agent/recommend'
import { submitAnswer } from '@/agent/tutor'
import { lessons } from '@/data/lessons'
import { students } from '@/data/students'
import { appReducer, createInitialState, emptyStudentState } from '@/store/appReducer'

const omar = students.find((s) => s.id === 'omar')!
const now = '2026-12-10T10:00:00.000Z'

/** Omar answers the fractions diagnostic with the given choice. */
function answerTurn(choiceId: string) {
  return submitAnswer(
    {
      lesson: lessons['fractions-intro'],
      student: omar,
      studentState: emptyStudentState(),
      history: [],
    },
    'frac-diag-pizza',
    choiceId,
  ).turn
}

describe('appReducer', () => {
  it('applies a tutor turn to the student model', () => {
    const state = createInitialState()
    const turn = answerTurn('b')
    const next = appReducer(state, {
      type: 'record-turn',
      studentId: 'mariam',
      lessonId: 'fractions-intro',
      turn,
      now,
    })
    const mariam = next.students.mariam
    expect(mariam.misconceptions['swap-num-den']).toBe(1)
    expect(mariam.mastery['fraction-meaning']).toBe(turn.update.masteryAfter)
    expect(mariam.events).toEqual([
      expect.objectContaining({
        type: 'answered',
        correct: false,
        misconceptionId: 'swap-num-den',
        at: now,
      }),
    ])
    // Other learners are untouched.
    expect(next.students.omar).toBe(state.students.omar)
  })

  it('adds a review item when the tutor flags a teacher', () => {
    const state = createInitialState()
    const turn = {
      ...answerTurn('b'),
      decision: {
        action: 'finish' as const,
        outcome: 'needs-practice' as const,
        flagForTeacher: true,
        reason: { ar: 'سبب', en: 'reason' },
      },
    }
    const next = appReducer(state, {
      type: 'record-turn',
      studentId: 'omar',
      lessonId: 'fractions-intro',
      turn,
      now,
    })
    expect(next.reviews).toHaveLength(state.reviews.length + 1)
    expect(next.reviews[0]).toMatchObject({ status: 'pending', lessonId: 'fractions-intro' })
    expect(next.students.omar.events.at(-1)?.type).toBe('lesson-needs-practice')
  })

  it('resolves reviews, deletes a learner and resets the demo keeping consent', () => {
    let state = createInitialState()
    state = appReducer(state, { type: 'resolve-review', reviewId: 'review-1', status: 'approved' })
    expect(state.reviews.find((r) => r.id === 'review-1')?.status).toBe('approved')

    state = appReducer(state, { type: 'delete-student-data', studentId: 'omar' })
    expect(state.students.omar).toEqual(emptyStudentState())

    state = appReducer(state, { type: 'set-consent', consent: { voice: false } })
    state = appReducer(state, { type: 'reset' })
    expect(state.students.omar.stars).toBeGreaterThan(0)
    expect(state.consent.voice).toBe(false)
  })
})

describe('recommendLesson', () => {
  it('suggests unfinished practice first', () => {
    expect(recommendLesson(createInitialState().students.omar).id).toBe('fractions-intro')
  })

  it('otherwise suggests the first lesson not yet mastered', () => {
    expect(recommendLesson(createInitialState().students.salma).id).toBe('nile-journey')
    expect(recommendLesson(emptyStudentState()).id).toBe('fractions-intro')
  })
})
