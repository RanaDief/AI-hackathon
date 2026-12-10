import type { Lesson } from '@/domain/types'

const lessonList: Lesson[] = [
  {
    id: 'fractions-intro',
    subject: 'math',
    title: { ar: 'الكسور: أجزاء من الكل', en: 'Fractions: parts of a whole' },
    blurb: { ar: 'بيتزا، شوكولاتة، وملعب كرة!', en: 'Pizza, chocolate and a football pitch!' },
    focusConceptId: 'fraction-meaning',
    status: 'ready',
    diagnosticItemId: 'frac-diag-pizza',
    checkItemIds: ['frac-check-football', 'frac-check-animals', 'frac-check-food'],
    nextLessonId: 'nile-journey',
  },
  {
    id: 'compare-fractions',
    subject: 'math',
    title: { ar: 'أيهما أكبر؟ مقارنة الكسور', en: 'Which is bigger? Comparing fractions' },
    blurb: { ar: 'قريبًا', en: 'Coming soon' },
    focusConceptId: 'compare-fractions',
    status: 'soon',
    checkItemIds: [],
  },
  {
    id: 'nile-journey',
    subject: 'social',
    title: { ar: 'رحلة نهر النيل', en: 'The journey of the Nile' },
    blurb: { ar: 'من أسوان إلى البحر المتوسط', en: 'From Aswan to the Mediterranean' },
    focusConceptId: 'nile-flow',
    status: 'ready',
    diagnosticItemId: 'nile-diag-direction',
    checkItemIds: ['nile-check-boat', 'nile-check-mouth', 'nile-check-football'],
    nextLessonId: 'nile-life',
  },
  {
    id: 'nile-life',
    subject: 'social',
    title: { ar: 'مصر هبة النيل', en: 'Egypt, the gift of the Nile' },
    blurb: { ar: 'أين يعيش الناس ولماذا؟', en: 'Where do people live, and why?' },
    focusConceptId: 'nile-life',
    status: 'ready',
    diagnosticItemId: 'life-diag-where',
    checkItemIds: ['life-check-wheat', 'life-check-farm', 'life-check-gift'],
    nextLessonId: 'fractions-intro',
  },
]

export const lessons: Record<string, Lesson> = Object.fromEntries(
  lessonList.map((lesson) => [lesson.id, lesson]),
)

export const lessonOrder = lessonList.map((lesson) => lesson.id)
