/**
 * Domain model for the learning platform. Content (lessons, items, activities, curriculum)
 * is plain data; the agent in `src/agent` reasons over these types.
 */

export type Locale = 'ar' | 'en'

/** A piece of copy in every supported locale. */
export type Text = Record<Locale, string>

export type SubjectId = 'math' | 'social'

export type ConceptId =
  | 'equal-parts'
  | 'fraction-meaning'
  | 'compare-fractions'
  | 'nile-flow'
  | 'nile-life'
  | 'map-directions'

export type MisconceptionId =
  | 'swap-num-den'
  | 'part-to-part'
  | 'unequal-parts'
  | 'nile-flows-south'
  | 'direction-confusion'
  | 'people-everywhere'
  | 'nile-only-travel'

export type Interest = 'football' | 'animals' | 'food'

export interface Subject {
  id: SubjectId
  title: Text
}

export interface Concept {
  id: ConceptId
  subject: SubjectId
  title: Text
  prerequisiteId?: ConceptId
}

export interface Misconception {
  id: MisconceptionId
  conceptId: ConceptId
  /** Short label for teachers and parents. */
  label: Text
  /** Friendly hint shown to the child right after the mistake. */
  kidHint: Text
  /** How the progress page describes it to the child. */
  kidNote: Text
  /** Words used to match curriculum excerpts during retrieval. */
  keywords: string[]
}

export interface Fraction {
  n: number
  d: number
}

export type ChoiceContent = { kind: 'fraction'; value: Fraction } | { kind: 'text'; text: Text }

export interface Choice {
  id: string
  content: ChoiceContent
  /** The misconception this distractor reveals; absent on the correct choice. */
  misconceptionId?: MisconceptionId
}

export type ItemVisual =
  | { type: 'pie'; parts: number; shaded: number }
  | { type: 'bar'; parts: number; shaded: number }
  | { type: 'compass' }

export interface AssessmentItem {
  id: string
  conceptId: ConceptId
  role: 'diagnostic' | 'check'
  difficulty: 1 | 2 | 3
  /** The interest this question is themed around, used for personalisation. */
  context?: Interest
  prompt: Text
  visual?: ItemVisual
  choices: Choice[]
  correctChoiceId: string
  reviewedByEducator: boolean
}

export type ActivityConfig =
  | { kind: 'pizza-builder'; target: Fraction; showLabels: boolean }
  | { kind: 'equal-parts-sort' }
  | { kind: 'nile-journey'; stops: NileStopId[]; showArrows: boolean }
  | { kind: 'nile-life-map'; zones: NileZoneId[]; villagesNeeded: number }

export type NileStopId = 'aswan' | 'luxor' | 'cairo' | 'delta'
export type NileZoneId = 'valley' | 'delta' | 'west-desert' | 'east-desert'

export interface Activity {
  id: string
  conceptId: ConceptId
  level: 'standard' | 'simplified'
  /** Misconceptions this activity is designed to repair. */
  targets: MisconceptionId[]
  title: Text
  /** Spoken / written explanation that introduces the activity. */
  narration: Text
  minAge: number
  reviewedByEducator: boolean
  config: ActivityConfig
}

export interface CurriculumChunk {
  id: string
  subject: SubjectId
  grade: number
  conceptIds: ConceptId[]
  objective: Text
  text: Text
  source: { book: Text; edition: string; page: number }
  keywords: string[]
}

export interface Lesson {
  id: string
  subject: SubjectId
  title: Text
  blurb: Text
  focusConceptId: ConceptId
  status: 'ready' | 'soon'
  diagnosticItemId?: string
  checkItemIds: string[]
  nextLessonId?: string
}

export type AvatarId = 'cat' | 'falcon' | 'camel'

export interface StudentProfile {
  id: string
  nickname: Text
  avatar: AvatarId
  interests: Interest[]
  grade: number
}

export type LearningEventType =
  'answered' | 'activity-done' | 'lesson-mastered' | 'lesson-needs-practice'

export interface LearningEvent {
  id: string
  at: string
  studentId: string
  lessonId: string
  type: LearningEventType
  conceptId: ConceptId
  correct?: boolean
  misconceptionId?: MisconceptionId
}

export interface StudentState {
  /** Mastery estimate per concept, 0..1. */
  mastery: Partial<Record<ConceptId, number>>
  /** How many times each misconception has been observed. */
  misconceptions: Partial<Record<MisconceptionId, number>>
  stars: number
  events: LearningEvent[]
}

export interface ReviewItem {
  id: string
  createdAt: string
  lessonId: string
  reason: Text
  detail: Text
  status: 'pending' | 'approved' | 'hidden'
}

export interface Consent {
  voice: boolean
  saveProgress: boolean
  shareWithTeacher: boolean
}
