import { STARS, updateMastery } from '@/agent/mastery'
import { planNext } from '@/agent/planner'
import { retrieve } from '@/agent/retrieve'
import type {
  Decision,
  RetrievedChunk,
  SessionEntry,
  StudentUpdate,
  TraceStep,
  TutorContext,
  TutorTurn,
} from '@/agent/types'
import { verifyContent } from '@/agent/verify'
import { activities } from '@/data/activities'
import { concepts, misconceptions } from '@/data/concepts'
import { curriculum } from '@/data/curriculum'
import { items } from '@/data/items'
import type { Choice, ConceptId, MisconceptionId, Text } from '@/domain/types'
import { formatText } from '@/i18n/format'

/**
 * The autonomous teaching loop: observe → diagnose → update → plan → retrieve → verify.
 * Each public function runs one pass and returns the turn (for the UI and the trace) plus the
 * session history including the new observation.
 */
export interface TutorResult {
  turn: TutorTurn
  history: SessionEntry[]
}

const copy = {
  observeStart: {
    ar: 'بدأت جلسة «{lesson}». إتقان {name} الحالي لـ«{concept}»: {mastery}٪.',
    en: 'Session "{lesson}" started. {name}\'s current mastery of "{concept}": {mastery}%.',
  },
  observeAnswer: {
    ar: 'إجابة {name}: «{answer}».',
    en: '{name} chose "{answer}".',
  },
  observeActivity: {
    ar: 'اكتمل نشاط «{activity}» مع {name}.',
    en: '{name} finished "{activity}".',
  },
  diagnoseCorrect: {
    ar: 'الإجابة صحيحة وتطابق مفتاح الإجابة.',
    en: 'Correct: matches the answer key.',
  },
  diagnoseMisconception: {
    ar: 'الإجابة خاطئة. الخطأ المرجّح: «{label}».',
    en: 'Incorrect. Likely misconception: "{label}".',
  },
  diagnoseUnknown: {
    ar: 'الإجابة خاطئة ولا يطابق الخطأ أي تصنيف معروف.',
    en: 'Incorrect, and the mistake matches no known label.',
  },
  update: {
    ar: 'إتقان «{concept}»: {before}٪ ← {after}٪. النجوم +{stars}.',
    en: 'Mastery of "{concept}": {before}% → {after}%. Stars +{stars}.',
  },
  retrieve: {
    ar: 'وجدت {count} مقتطف من المنهج يدعم الخطوة التالية.',
    en: 'Found {count} curriculum excerpt(s) supporting the next step.',
  },
  retrieveNone: {
    ar: 'لا حاجة إلى مصدر لإنهاء الجلسة.',
    en: 'No source needed to end the session.',
  },
  verifyPassed: {
    ar: 'اجتاز المحتوى كل الفحوص قبل عرضه.',
    en: 'Content passed every check before display.',
  },
  verifyFailed: {
    ar: 'فشل فحص واحد على الأقل، فحُجب المحتوى وأُرسل للمعلم.',
    en: 'At least one check failed, so the content was withheld and sent to a teacher.',
  },
  verifySkipped: { ar: 'لا يوجد محتوى جديد للفحص.', en: 'No new content to check.' },
  withheld: {
    ar: 'حجبت المحتوى التالي لأنه لم يجتز الفحص، وطلبت مراجعة المعلم.',
    en: 'Withheld the next content because it failed verification, and asked a teacher to review.',
  },
}

const messages = {
  hello: {
    ar: 'أهلًا يا {name}! أنا فهّمني. هيا نبدأ بسؤال صغير.',
    en: "Hi {name}! I'm Fahemny. Let's start with a little question.",
  },
  praise: [
    { ar: 'أحسنت يا {name}! إجابة رائعة.', en: 'Well done, {name}! Great answer.' },
    { ar: 'ممتاز! أنت تفهمها جيدًا.', en: 'Excellent! You really get it.' },
    { ar: 'صحيح! عقلك يلمع مثل الشمس.', en: 'Correct! Your brain is shining like the sun.' },
  ],
  tryAgain: {
    ar: 'ليست هذه المرة، ولا بأس. {hint}',
    en: 'Not this time, and that is okay. {hint}',
  },
  genericHint: {
    ar: 'لنَرَ الفكرة بطريقة أخرى.',
    en: "Let's look at the idea another way.",
  },
  activityDone: {
    ar: 'عمل رائع! الآن جرّب سؤالًا جديدًا.',
    en: 'Great work! Now try a new question.',
  },
}

function choiceLabel(choice: Choice): Text {
  if (choice.content.kind === 'text') return choice.content.text
  const { n, d } = choice.content.value
  // Left-to-right isolate keeps "3/8" readable inside Arabic sentences.
  return formatText({ ar: '\u2066{n}/{d}\u2069', en: '{n}/{d}' }, { n, d })
}

const percent = (value: number) => Math.round(value * 100)

/** Content the decision will show, with the curriculum evidence that grounds it. */
function groundAndVerify(decision: Decision, misconceptionId?: MisconceptionId) {
  if (decision.action === 'finish') {
    return { evidence: [] as RetrievedChunk[], checks: [], passed: true }
  }
  const content =
    decision.action === 'teach'
      ? ({ type: 'activity', activity: activities[decision.activityId] } as const)
      : ({ type: 'item', item: items[decision.itemId] } as const)
  const conceptId =
    content.type === 'activity' ? content.activity.conceptId : content.item.conceptId
  const evidence = retrieve(curriculum, { conceptIds: [conceptId], misconceptionId })
  const checks = verifyContent(content, evidence)
  return { evidence, checks, passed: checks.every((check) => check.passed) }
}

interface LoopInput {
  ctx: TutorContext
  history: SessionEntry[]
  trigger: TutorTurn['trigger']
  observe: TraceStep[]
  conceptId: ConceptId
  masteryAfter: number
  stars: number
  message: Text
  correct?: boolean
  /** Misconception observed in this pass (counted in the student model). */
  misconceptionId?: MisconceptionId
  /** Misconception the next content should address (guides retrieval). */
  focusMisconceptionId?: MisconceptionId
}

/** Shared tail of every pass: plan, retrieve, verify, then report the state update. */
function completeLoop(input: LoopInput): TutorResult {
  const { ctx, history, conceptId } = input
  const masteryBefore = ctx.studentState.mastery[conceptId] ?? 0
  let decision = planNext({ ...ctx, history })
  const grounding = groundAndVerify(decision, input.focusMisconceptionId)

  if (!grounding.passed) {
    decision = {
      action: 'finish',
      outcome: 'needs-practice',
      recommendedLessonId: ctx.lesson.id,
      flagForTeacher: true,
      reason: copy.withheld,
    }
  }

  let masteryAfter = input.masteryAfter
  let stars = input.stars
  if (decision.action === 'finish') {
    stars += STARS.finished
    if (decision.outcome === 'mastered')
      masteryAfter = updateMastery(masteryAfter, { type: 'mastered' })
  }

  const update: StudentUpdate = {
    conceptId,
    masteryBefore,
    masteryAfter,
    misconceptionId: input.misconceptionId,
    stars,
  }

  const updateStep: TraceStep = {
    kind: 'update',
    summary: formatText(copy.update, {
      concept: concepts[conceptId].title,
      before: percent(masteryBefore),
      after: percent(masteryAfter),
      stars,
    }),
  }

  const trace: TraceStep[] = [
    ...input.observe,
    ...(input.trigger === 'start' ? [] : [updateStep]),
    { kind: 'plan', summary: decision.reason },
    {
      kind: 'retrieve',
      summary:
        grounding.evidence.length > 0
          ? formatText(copy.retrieve, { count: grounding.evidence.length })
          : copy.retrieveNone,
      evidence: grounding.evidence,
    },
    {
      kind: 'verify',
      summary:
        grounding.checks.length === 0
          ? copy.verifySkipped
          : grounding.passed
            ? copy.verifyPassed
            : copy.verifyFailed,
      checks: grounding.checks,
    },
  ]

  return {
    history,
    turn: {
      id: `${input.trigger}-${history.length}`,
      trigger: input.trigger,
      correct: input.correct,
      misconceptionId: input.misconceptionId,
      message: input.message,
      trace,
      decision,
      update,
    },
  }
}

export function startSession(ctx: TutorContext): TutorResult {
  const conceptId = ctx.lesson.focusConceptId
  const mastery = ctx.studentState.mastery[conceptId] ?? 0
  return completeLoop({
    ctx,
    history: ctx.history,
    trigger: 'start',
    conceptId,
    masteryAfter: mastery,
    stars: 0,
    message: formatText(messages.hello, { name: ctx.student.nickname }),
    observe: [
      {
        kind: 'observe',
        summary: formatText(copy.observeStart, {
          lesson: ctx.lesson.title,
          name: ctx.student.nickname,
          concept: concepts[conceptId].title,
          mastery: percent(mastery),
        }),
      },
    ],
  })
}

export function submitAnswer(ctx: TutorContext, itemId: string, choiceId: string): TutorResult {
  const item = items[itemId]
  const choice = item.choices.find((c) => c.id === choiceId)
  if (!choice) throw new Error(`Unknown choice "${choiceId}" for item "${itemId}"`)

  const correct = choice.id === item.correctChoiceId
  const misconceptionId = correct ? undefined : choice.misconceptionId
  const role = item.role
  const history: SessionEntry[] = [
    ...ctx.history,
    { kind: 'attempt', itemId, role, choiceId, correct, misconceptionId },
  ]

  const before = ctx.studentState.mastery[item.conceptId] ?? 0
  const praise = messages.praise[history.length % messages.praise.length]
  const hint = misconceptionId ? misconceptions[misconceptionId].kidHint : messages.genericHint
  const message = correct
    ? formatText(praise, { name: ctx.student.nickname })
    : formatText(messages.tryAgain, { hint })

  return completeLoop({
    ctx,
    history,
    trigger: 'answer',
    conceptId: item.conceptId,
    masteryAfter: updateMastery(before, { type: 'answer', correct, role }),
    stars: correct ? STARS.correct : STARS.tried,
    message,
    correct,
    misconceptionId,
    focusMisconceptionId: misconceptionId,
    observe: [
      {
        kind: 'observe',
        summary: formatText(copy.observeAnswer, {
          name: ctx.student.nickname,
          answer: choiceLabel(choice),
        }),
      },
      {
        kind: 'diagnose',
        summary: correct
          ? copy.diagnoseCorrect
          : misconceptionId
            ? formatText(copy.diagnoseMisconception, {
                label: misconceptions[misconceptionId].label,
              })
            : copy.diagnoseUnknown,
      },
    ],
  })
}

export function completeActivity(ctx: TutorContext, activityId: string): TutorResult {
  const activity = activities[activityId]
  const history: SessionEntry[] = [...ctx.history, { kind: 'activity', activityId }]
  const before = ctx.studentState.mastery[activity.conceptId] ?? 0
  const lastMistake = [...ctx.history]
    .reverse()
    .find((entry) => entry.kind === 'attempt' && !entry.correct)

  return completeLoop({
    ctx,
    history,
    trigger: 'activity',
    conceptId: activity.conceptId,
    masteryAfter: updateMastery(before, { type: 'activity' }),
    stars: STARS.activity,
    message: messages.activityDone,
    focusMisconceptionId: lastMistake?.kind === 'attempt' ? lastMistake.misconceptionId : undefined,
    observe: [
      {
        kind: 'observe',
        summary: formatText(copy.observeActivity, {
          name: ctx.student.nickname,
          activity: activity.title,
        }),
      },
    ],
  })
}
