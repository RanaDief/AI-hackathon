/**
 * Rule-based mastery model (the proposal's MVP choice; Bayesian knowledge tracing may
 * replace it later). Mastery is a number between 0 and 1 per concept.
 */

export const MASTERED_THRESHOLD = 0.8

export type MasteryEvent =
  | { type: 'answer'; correct: boolean; role: 'diagnostic' | 'check' }
  | { type: 'activity' }
  | { type: 'mastered' }

const round = (value: number) => Math.round(value * 100) / 100
const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function updateMastery(current: number, event: MasteryEvent): number {
  switch (event.type) {
    case 'answer':
      if (!event.correct) return round(clamp(current - 0.1))
      return round(clamp(current + (event.role === 'diagnostic' ? 0.25 : 0.2)))
    case 'activity':
      return round(clamp(current + 0.05))
    case 'mastered':
      return Math.max(current, MASTERED_THRESHOLD)
  }
}

export type MasteryLevel = 'new' | 'growing' | 'mastered'

export function masteryLevel(value: number | undefined): MasteryLevel {
  if (value === undefined || value < 0.4) return 'new'
  if (value < MASTERED_THRESHOLD) return 'growing'
  return 'mastered'
}

/** Stars reward effort as well as correctness. */
export const STARS = { correct: 2, tried: 0, activity: 1, finished: 3 } as const
