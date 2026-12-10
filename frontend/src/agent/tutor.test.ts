import { completeActivity, startSession, submitAnswer, type TutorResult } from '@/agent/tutor'
import type { SessionEntry, TutorContext } from '@/agent/types'
import { lessons } from '@/data/lessons'
import { students } from '@/data/students'
import type { StudentState } from '@/domain/types'

const emptyState = (): StudentState => ({ mastery: {}, misconceptions: {}, stars: 0, events: [] })
const omar = students.find((s) => s.id === 'omar')!
const salma = students.find((s) => s.id === 'salma')!

function ctxFor(lessonId: string, history: SessionEntry[] = [], student = omar): TutorContext {
  return { lesson: lessons[lessonId], student, studentState: emptyState(), history }
}

/** Plays the session forward from a previous result. */
const next = (lessonId: string, previous: TutorResult, student = omar) =>
  ctxFor(lessonId, previous.history, student)

describe('tutor loop', () => {
  it('starts every lesson with its diagnostic item', () => {
    const { turn } = startSession(ctxFor('fractions-intro'))
    expect(turn.decision).toMatchObject({
      action: 'check',
      itemId: 'frac-diag-pizza',
      role: 'diagnostic',
    })
    expect(turn.trace.map((step) => step.kind)).toEqual(['observe', 'plan', 'retrieve', 'verify'])
  })

  it('confirms a correct diagnostic answer with a check item themed on the learner interest', () => {
    const result = submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'a')
    expect(result.turn.correct).toBe(true)
    expect(result.turn.decision).toMatchObject({ action: 'check', itemId: 'frac-check-football' })

    const salmaResult = submitAnswer(ctxFor('fractions-intro', [], salma), 'frac-diag-pizza', 'a')
    expect(salmaResult.turn.decision).toMatchObject({ itemId: 'frac-check-animals' })
  })

  it('records mastery and recommends the next lesson after a correct check', () => {
    const first = submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'a')
    const second = submitAnswer(next('fractions-intro', first), 'frac-check-football', 'b')
    expect(second.turn.decision).toMatchObject({
      action: 'finish',
      outcome: 'mastered',
      recommendedLessonId: 'nile-journey',
      flagForTeacher: false,
    })
    expect(second.turn.update.masteryAfter).toBeGreaterThanOrEqual(0.8)
  })

  it('diagnoses a swapped fraction and reteaches with the targeted activity', () => {
    const { turn } = submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'b')
    expect(turn.correct).toBe(false)
    expect(turn.misconceptionId).toBe('swap-num-den')
    expect(turn.decision).toMatchObject({
      action: 'teach',
      activityId: 'pizza-builder',
      strategy: 'reteach',
    })
    const retrieve = turn.trace.find((step) => step.kind === 'retrieve')!
    expect(retrieve.evidence?.[0].chunk.id).toBe('math-4-u5-p44')
  })

  it('simplifies when the same misconception persists after the activity', () => {
    const first = submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'b')
    const afterActivity = completeActivity(next('fractions-intro', first), 'pizza-builder')
    expect(afterActivity.turn.decision).toMatchObject({
      action: 'check',
      itemId: 'frac-check-football',
    })

    const second = submitAnswer(next('fractions-intro', afterActivity), 'frac-check-football', 'a')
    expect(second.turn.decision).toMatchObject({
      action: 'teach',
      activityId: 'pizza-builder-simple',
      strategy: 'simplify',
    })
  })

  it('revisits the prerequisite for a part-to-part mistake that persists', () => {
    const first = submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'c')
    const activity = completeActivity(next('fractions-intro', first), 'pizza-builder')
    const second = submitAnswer(next('fractions-intro', activity), 'frac-check-football', 'c')
    expect(second.turn.decision).toMatchObject({
      action: 'teach',
      activityId: 'equal-parts-sort',
      strategy: 'prerequisite',
    })
  })

  it('stops and flags a teacher after three wrong answers', () => {
    let result = submitAnswer(ctxFor('nile-journey'), 'nile-diag-direction', 'a')
    result = completeActivity(next('nile-journey', result), 'nile-journey')
    result = submitAnswer(next('nile-journey', result), 'nile-check-boat', 'b')
    expect(result.turn.decision).toMatchObject({ action: 'teach', strategy: 'prerequisite' })
    result = completeActivity(next('nile-journey', result), 'nile-journey-simple')
    result = submitAnswer(next('nile-journey', result), 'nile-check-mouth', 'b')
    expect(result.turn.decision).toMatchObject({
      action: 'finish',
      outcome: 'needs-practice',
      flagForTeacher: true,
      recommendedLessonId: 'nile-journey',
    })
  })

  it('rejects a choice that does not belong to the item', () => {
    expect(() => submitAnswer(ctxFor('fractions-intro'), 'frac-diag-pizza', 'z')).toThrow()
  })
})
