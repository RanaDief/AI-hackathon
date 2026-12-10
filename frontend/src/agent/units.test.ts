import { masteryLevel, updateMastery } from '@/agent/mastery'
import { retrieve } from '@/agent/retrieve'
import { checkItemMath, fractionsEqual, verifyContent } from '@/agent/verify'
import { activities } from '@/data/activities'
import { concepts, misconceptions } from '@/data/concepts'
import { curriculum } from '@/data/curriculum'
import { items } from '@/data/items'
import { lessons } from '@/data/lessons'
import type { AssessmentItem } from '@/domain/types'

describe('mastery model', () => {
  it('rises on correct answers, falls on mistakes and stays within 0..1', () => {
    expect(updateMastery(0.3, { type: 'answer', correct: true, role: 'diagnostic' })).toBe(0.55)
    expect(updateMastery(0.95, { type: 'answer', correct: true, role: 'check' })).toBe(1)
    expect(updateMastery(0.05, { type: 'answer', correct: false, role: 'check' })).toBe(0)
    expect(updateMastery(0.4, { type: 'mastered' })).toBe(0.8)
    expect(updateMastery(0.9, { type: 'mastered' })).toBe(0.9)
  })

  it('maps values to levels', () => {
    expect(masteryLevel(undefined)).toBe('new')
    expect(masteryLevel(0.5)).toBe('growing')
    expect(masteryLevel(0.8)).toBe('mastered')
  })
})

describe('retrieval', () => {
  it('ranks the chunk matching the misconception first', () => {
    const results = retrieve(curriculum, {
      conceptIds: ['fraction-meaning'],
      misconceptionId: 'part-to-part',
    })
    expect(results[0].chunk.id).toBe('math-4-u5-p45')
    expect(results[0].score).toBeGreaterThan(results[1].score)
  })

  it('returns nothing for a concept without sources', () => {
    expect(retrieve([], { conceptIds: ['nile-flow'] })).toEqual([])
  })
})

describe('verification', () => {
  it('compares fractions exactly', () => {
    expect(fractionsEqual({ n: 2, d: 4 }, { n: 1, d: 2 })).toBe(true)
    expect(fractionsEqual({ n: 3, d: 8 }, { n: 8, d: 3 })).toBe(false)
  })

  it('catches an item whose answer key disagrees with its picture', () => {
    const broken: AssessmentItem = { ...items['frac-diag-pizza'], correctChoiceId: 'b' }
    expect(checkItemMath(broken)).toBe(false)
    const checks = verifyContent({ type: 'item', item: broken }, [])
    expect(checks.filter((check) => !check.passed).map((check) => check.id)).toEqual([
      'grounded',
      'math',
    ])
  })
})

describe('demo content integrity', () => {
  it.each(Object.values(items))('item $id is consistent and verifiable', (item) => {
    expect(item.choices.some((choice) => choice.id === item.correctChoiceId)).toBe(true)
    const correct = item.choices.find((choice) => choice.id === item.correctChoiceId)!
    expect(correct.misconceptionId).toBeUndefined()
    for (const choice of item.choices) {
      if (choice.id !== item.correctChoiceId) expect(choice.misconceptionId).toBeDefined()
    }
    const evidence = retrieve(curriculum, { conceptIds: [item.conceptId] })
    expect(verifyContent({ type: 'item', item }, evidence).every((check) => check.passed)).toBe(
      true,
    )
  })

  it.each(Object.values(activities))('activity $id passes verification', (activity) => {
    const evidence = retrieve(curriculum, { conceptIds: [activity.conceptId] })
    const checks = verifyContent({ type: 'activity', activity }, evidence)
    expect(checks.every((check) => check.passed)).toBe(true)
    activity.targets.forEach((id) => expect(misconceptions[id]).toBeDefined())
  })

  it.each(Object.values(lessons).filter((l) => l.status === 'ready'))(
    'lesson $id references real content',
    (lesson) => {
      expect(items[lesson.diagnosticItemId!].role).toBe('diagnostic')
      lesson.checkItemIds.forEach((id) => expect(items[id].role).toBe('check'))
      expect(concepts[lesson.focusConceptId]).toBeDefined()
    },
  )
})
