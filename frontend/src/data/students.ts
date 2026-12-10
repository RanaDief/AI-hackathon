import type { LearningEvent, ReviewItem, StudentProfile, StudentState } from '@/domain/types'

/**
 * Synthetic learner profiles (no real children). Their seeded history makes the progress
 * and grown-ups pages meaningful from the first click of the demo.
 */
export const students: StudentProfile[] = [
  {
    id: 'omar',
    nickname: { ar: 'عمر', en: 'Omar' },
    avatar: 'falcon',
    interests: ['football'],
    grade: 4,
  },
  {
    id: 'salma',
    nickname: { ar: 'سلمى', en: 'Salma' },
    avatar: 'cat',
    interests: ['animals'],
    grade: 4,
  },
  {
    id: 'mariam',
    nickname: { ar: 'مريم', en: 'Mariam' },
    avatar: 'camel',
    interests: ['food'],
    grade: 4,
  },
]

export function createSeedStates(): Record<string, StudentState> {
  let counter = 0
  const seedEvent = (event: Omit<LearningEvent, 'id'>): LearningEvent => {
    counter += 1
    return { id: `seed-${counter}`, ...event }
  }
  return {
    omar: {
      mastery: {
        'equal-parts': 0.7,
        'fraction-meaning': 0.3,
        'map-directions': 0.8,
        'nile-flow': 0.6,
      },
      misconceptions: { 'swap-num-den': 2 },
      stars: 14,
      events: [
        seedEvent({
          at: '2026-12-08T16:10:00.000Z',
          studentId: 'omar',
          lessonId: 'fractions-intro',
          type: 'answered',
          conceptId: 'fraction-meaning',
          correct: false,
          misconceptionId: 'swap-num-den',
        }),
        seedEvent({
          at: '2026-12-08T16:14:00.000Z',
          studentId: 'omar',
          lessonId: 'fractions-intro',
          type: 'lesson-needs-practice',
          conceptId: 'fraction-meaning',
        }),
        seedEvent({
          at: '2026-12-09T15:02:00.000Z',
          studentId: 'omar',
          lessonId: 'nile-journey',
          type: 'answered',
          conceptId: 'nile-flow',
          correct: true,
        }),
      ],
    },
    salma: {
      mastery: {
        'equal-parts': 0.9,
        'fraction-meaning': 0.85,
        'map-directions': 0.5,
        'nile-flow': 0.2,
      },
      misconceptions: { 'nile-flows-south': 1 },
      stars: 21,
      events: [
        seedEvent({
          at: '2026-12-07T17:20:00.000Z',
          studentId: 'salma',
          lessonId: 'fractions-intro',
          type: 'lesson-mastered',
          conceptId: 'fraction-meaning',
        }),
        seedEvent({
          at: '2026-12-09T17:05:00.000Z',
          studentId: 'salma',
          lessonId: 'nile-journey',
          type: 'answered',
          conceptId: 'nile-flow',
          correct: false,
          misconceptionId: 'nile-flows-south',
        }),
      ],
    },
    mariam: {
      mastery: {},
      misconceptions: {},
      stars: 0,
      events: [],
    },
  }
}

/** Content the verifier flagged for an educator in earlier (synthetic) sessions. */
export function createSeedReviewQueue(): ReviewItem[] {
  return [
    {
      id: 'review-1',
      createdAt: '2026-12-08T16:14:00.000Z',
      lessonId: 'fractions-intro',
      reason: {
        ar: 'عمر ما زال يبدّل البسط والمقام بعد ٣ محاولات',
        en: 'Omar still swaps numerator and denominator after 3 checks',
      },
      detail: {
        ar: 'أوقف فهّمني الدرس واقترح أن يراجع المعلم الفكرة مع عمر وجهًا لوجه.',
        en: 'Fahemny paused the lesson and suggests a teacher goes over it with Omar in person.',
      },
      status: 'pending',
    },
    {
      id: 'review-2',
      createdAt: '2026-12-06T12:00:00.000Z',
      lessonId: 'nile-life',
      reason: {
        ar: 'شرح مقترح لم يُعثر له على مصدر في الكتاب',
        en: 'Proposed explanation had no textbook source',
      },
      detail: {
        ar: 'شرح عن «فيضان النيل كل عام» لم يطابق أي صفحة في طبعة 2025/2026، فحُجب عن الطفل.',
        en: 'An explanation about "the yearly Nile flood" matched no page in the 2025/2026 edition, so it was withheld from the child.',
      },
      status: 'pending',
    },
  ]
}
