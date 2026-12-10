import type { Decision, SessionEntry, TutorContext } from '@/agent/types'
import { activities } from '@/data/activities'
import { concepts, misconceptions } from '@/data/concepts'
import { items } from '@/data/items'
import { lessons } from '@/data/lessons'
import type {
  Activity,
  AssessmentItem,
  Lesson,
  MisconceptionId,
  StudentProfile,
  Text,
} from '@/domain/types'
import { formatText } from '@/i18n/format'

/** The session never asks more than this many check questions. */
export const MAX_CHECKS = 3
/** After this many wrong answers the tutor stops and refers the child to a teacher. */
export const MAX_WRONG = 3

const attemptsOf = (history: SessionEntry[]) =>
  history.flatMap((entry) => (entry.kind === 'attempt' ? [entry] : []))

const usedItemIds = (history: SessionEntry[]) => new Set(attemptsOf(history).map((a) => a.itemId))

const doneActivityIds = (history: SessionEntry[]) =>
  new Set(history.flatMap((entry) => (entry.kind === 'activity' ? [entry.activityId] : [])))

/**
 * Picks an unused check item, preferring the learner's interests (personalisation), then the
 * easiest one. Returns `undefined` when the lesson has run out of check items.
 */
export function pickCheckItem(
  lesson: Lesson,
  student: StudentProfile,
  history: SessionEntry[],
): AssessmentItem | undefined {
  const used = usedItemIds(history)
  const interestScore = (item: AssessmentItem) =>
    item.context && student.interests.includes(item.context) ? 1 : 0
  return lesson.checkItemIds
    .filter((id) => !used.has(id))
    .map((id) => items[id])
    .sort((a, b) => interestScore(b) - interestScore(a) || a.difficulty - b.difficulty)[0]
}

/** Activities the lesson may use: its focus concept and that concept's prerequisite. */
function candidateActivities(lesson: Lesson): Activity[] {
  const prerequisite = concepts[lesson.focusConceptId].prerequisiteId
  return Object.values(activities).filter(
    (activity) =>
      activity.conceptId === lesson.focusConceptId || activity.conceptId === prerequisite,
  )
}

/**
 * First mistake: reteach with the standard activity for the misconception.
 * Second mistake: a simplified activity, or a prerequisite one.
 */
export function pickActivity(
  lesson: Lesson,
  misconceptionId: MisconceptionId | undefined,
  level: Activity['level'],
  history: SessionEntry[],
): Activity | undefined {
  const done = doneActivityIds(history)
  const pool = candidateActivities(lesson).filter((a) => a.level === level && !done.has(a.id))
  const targeted = misconceptionId ? pool.filter((a) => a.targets.includes(misconceptionId)) : []
  return targeted[0] ?? pool[0]
}

const reasons = {
  start: {
    ar: 'أبدأ بسؤال تشخيصي قصير لقياس معرفة {name} بـ«{concept}».',
    en: 'Start with a short diagnostic question to see what {name} knows about "{concept}".',
  },
  confirm: {
    ar: 'إجابة صحيحة. أتأكد بسؤال في سياق مختلف{interest}.',
    en: 'Correct. Confirm with a question in a different context{interest}.',
  },
  afterActivity: {
    ar: 'انتهى النشاط. أختبر الفكرة نفسها في سياق جديد{interest}.',
    en: 'Activity done. Test the same idea in a new context{interest}.',
  },
  interest: { ar: ' من اهتمامات {name}', en: ' that {name} likes' },
  reteach: {
    ar: 'الخطأ يدل على «{misconception}». أختار نشاط «{activity}» لأنه يعالج هذا الخطأ تحديدًا.',
    en: 'The mistake points to "{misconception}". Choose "{activity}" because it targets exactly this.',
  },
  simplify: {
    ar: 'الالتباس مستمر. أبسّط النشاط: «{activity}».',
    en: 'Confusion persists. Simplify the activity: "{activity}".',
  },
  prerequisite: {
    ar: 'الالتباس مستمر. أرجع إلى المهارة السابقة «{concept}» بنشاط «{activity}».',
    en: 'Confusion persists. Revisit the prerequisite "{concept}" with "{activity}".',
  },
  mastered: {
    ar: 'إجابة {name} صحيحة في سياق جديد. أسجّل الإتقان وأقترح الدرس التالي.',
    en: '{name} answered correctly in a new context. Record mastery and recommend the next lesson.',
  },
  stop: {
    ar: 'ما زال الالتباس قائمًا لدى {name} بعد عدة محاولات. أتوقف هنا وأطلب مراجعة المعلم بدل الإطالة.',
    en: '{name} tried several times and is still unsure. Stop here and ask a teacher to review rather than drag on.',
  },
  outOfItems: {
    ar: 'لا توجد أسئلة جديدة لهذا الدرس. أحفظ التقدم ونكمل لاحقًا.',
    en: 'No new questions left for this lesson. Save progress and continue later.',
  },
  unknownMistake: { ar: 'خطأ غير مصنّف', en: 'an unclassified mistake' },
}

function interestNote(student: StudentProfile, item: AssessmentItem) {
  if (!item.context || !student.interests.includes(item.context)) return { ar: '', en: '' }
  return formatText(reasons.interest, { name: student.nickname })
}

function checkDecision(ctx: TutorContext, template: Text): Decision {
  const item = pickCheckItem(ctx.lesson, ctx.student, ctx.history)
  if (!item) return finish(ctx, 'needs-practice', reasons.outOfItems, false)
  return {
    action: 'check',
    itemId: item.id,
    role: 'check',
    reason: formatText(template, { interest: interestNote(ctx.student, item) }),
  }
}

function finish(
  ctx: TutorContext,
  outcome: 'mastered' | 'needs-practice',
  template: Text,
  flagForTeacher: boolean,
): Decision {
  const next = ctx.lesson.nextLessonId ? lessons[ctx.lesson.nextLessonId] : undefined
  return {
    action: 'finish',
    outcome,
    recommendedLessonId:
      outcome === 'mastered' && next?.status === 'ready' ? next.id : ctx.lesson.id,
    flagForTeacher,
    reason: formatText(template, { name: ctx.student.nickname }),
  }
}

/**
 * The planning step of the agent loop: chooses the next action from the session so far.
 * Pure, so it can be unit-tested and later moved behind the LangGraph orchestrator unchanged.
 */
export function planNext(ctx: TutorContext): Decision {
  const { lesson, student, history } = ctx
  const last = history.at(-1)

  if (!last) {
    if (!lesson.diagnosticItemId) return finish(ctx, 'needs-practice', reasons.outOfItems, false)
    return {
      action: 'check',
      itemId: lesson.diagnosticItemId,
      role: 'diagnostic',
      reason: formatText(reasons.start, {
        name: student.nickname,
        concept: concepts[lesson.focusConceptId].title,
      }),
    }
  }

  if (last.kind === 'activity') return checkDecision(ctx, reasons.afterActivity)

  if (last.correct) {
    return last.role === 'diagnostic'
      ? checkDecision(ctx, reasons.confirm)
      : finish(ctx, 'mastered', reasons.mastered, false)
  }

  const attempts = attemptsOf(history)
  const wrongCount = attempts.filter((a) => !a.correct).length
  const checkCount = attempts.filter((a) => a.role === 'check').length
  if (wrongCount >= MAX_WRONG || checkCount >= MAX_CHECKS) {
    return finish(ctx, 'needs-practice', reasons.stop, true)
  }

  const level = wrongCount === 1 ? 'standard' : 'simplified'
  const activity =
    pickActivity(lesson, last.misconceptionId, level, history) ??
    pickActivity(lesson, last.misconceptionId, 'simplified', history)
  if (!activity) return finish(ctx, 'needs-practice', reasons.stop, true)

  const misconceptionLabel = last.misconceptionId
    ? misconceptions[last.misconceptionId].label
    : reasons.unknownMistake
  const strategy =
    level === 'standard'
      ? 'reteach'
      : activity.conceptId === lesson.focusConceptId
        ? 'simplify'
        : 'prerequisite'

  return {
    action: 'teach',
    activityId: activity.id,
    strategy,
    reason: formatText(reasons[strategy], {
      misconception: misconceptionLabel,
      activity: activity.title,
      concept: concepts[activity.conceptId].title,
    }),
  }
}
