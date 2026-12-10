import type {
  ConceptId,
  CurriculumChunk,
  Lesson,
  MisconceptionId,
  StudentProfile,
  StudentState,
  Text,
} from '@/domain/types'

/** One thing that happened in a lesson session, in order. */
export type SessionEntry =
  | {
      kind: 'attempt'
      itemId: string
      role: 'diagnostic' | 'check'
      choiceId: string
      correct: boolean
      misconceptionId?: MisconceptionId
    }
  | { kind: 'activity'; activityId: string }

export interface TutorContext {
  lesson: Lesson
  student: StudentProfile
  studentState: StudentState
  /** Everything that already happened in this session, oldest first. */
  history: SessionEntry[]
}

export type Decision =
  | {
      action: 'teach'
      activityId: string
      strategy: 'reteach' | 'simplify' | 'prerequisite'
      reason: Text
    }
  | { action: 'check'; itemId: string; role: 'diagnostic' | 'check'; reason: Text }
  | {
      action: 'finish'
      outcome: 'mastered' | 'needs-practice'
      recommendedLessonId?: string
      flagForTeacher: boolean
      reason: Text
    }

export interface RetrievedChunk {
  chunk: CurriculumChunk
  /** Relevance between 0 and 1. */
  score: number
}

export interface VerificationCheck {
  id: 'grounded' | 'math' | 'age' | 'reviewed'
  passed: boolean
  label: Text
}

export type TraceStepKind = 'observe' | 'diagnose' | 'retrieve' | 'plan' | 'verify' | 'update'

export interface TraceStep {
  kind: TraceStepKind
  summary: Text
  evidence?: RetrievedChunk[]
  checks?: VerificationCheck[]
}

/** The state change one tutor turn asks the student model to apply. */
export interface StudentUpdate {
  conceptId: ConceptId
  masteryBefore: number
  masteryAfter: number
  misconceptionId?: MisconceptionId
  stars: number
}

/** The result of one pass through the agent loop. */
export interface TutorTurn {
  id: string
  trigger: 'start' | 'answer' | 'activity'
  correct?: boolean
  misconceptionId?: MisconceptionId
  /** What Fahemny says to the child. */
  message: Text
  trace: TraceStep[]
  decision: Decision
  update: StudentUpdate
}
