import type { RetrievedChunk, VerificationCheck } from '@/agent/types'
import type { Activity, AssessmentItem, Fraction } from '@/domain/types'

/** Age of a typical Grade 4 learner in Egypt. */
export const LEARNER_AGE = 9

export function fractionsEqual(a: Fraction, b: Fraction): boolean {
  return a.n * b.d === b.n * a.d
}

/**
 * Deterministic maths check for a fraction item (stands in for SymPy): the correct choice must
 * equal the shaded share of the picture and no distractor may also be correct.
 * Returns `undefined` when the item has nothing to check.
 */
export function checkItemMath(item: AssessmentItem): boolean | undefined {
  const visual = item.visual
  if (!visual || visual.type === 'compass') return undefined
  const expected: Fraction = { n: visual.shaded, d: visual.parts }
  const fractionChoices = item.choices.flatMap((choice) =>
    choice.content.kind === 'fraction' ? [{ id: choice.id, value: choice.content.value }] : [],
  )
  if (fractionChoices.length === 0) return undefined
  return fractionChoices.every(
    ({ id, value }) => fractionsEqual(value, expected) === (id === item.correctChoiceId),
  )
}

export function checkActivityMath(activity: Activity): boolean | undefined {
  if (activity.config.kind !== 'pizza-builder') return undefined
  const { n, d } = activity.config.target
  return Number.isInteger(n) && Number.isInteger(d) && n > 0 && n <= d && d >= 2 && d <= 8
}

const labels = {
  grounded: { ar: 'مدعوم بمصدر من المنهج', en: 'Grounded in a curriculum source' },
  math: { ar: 'الحساب صحيح', en: 'Maths checked' },
  age: { ar: 'مناسب لعمر ٩ سنوات', en: 'Suitable for age 9' },
  reviewed: { ar: 'راجعه معلم', en: 'Reviewed by an educator' },
}

/** Every piece of content passes these checks before a child sees it. */
export function verifyContent(
  content: { type: 'item'; item: AssessmentItem } | { type: 'activity'; activity: Activity },
  evidence: RetrievedChunk[],
): VerificationCheck[] {
  const checks: VerificationCheck[] = [
    { id: 'grounded', passed: evidence.length > 0, label: labels.grounded },
  ]

  const math =
    content.type === 'item' ? checkItemMath(content.item) : checkActivityMath(content.activity)
  if (math !== undefined) checks.push({ id: 'math', passed: math, label: labels.math })

  if (content.type === 'activity') {
    checks.push({ id: 'age', passed: content.activity.minAge <= LEARNER_AGE, label: labels.age })
  }

  const reviewed =
    content.type === 'item' ? content.item.reviewedByEducator : content.activity.reviewedByEducator
  checks.push({ id: 'reviewed', passed: reviewed, label: labels.reviewed })

  return checks
}
