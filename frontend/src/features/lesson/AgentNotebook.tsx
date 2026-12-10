import {
  BookOpen,
  Check,
  ChevronDown,
  Eye,
  NotebookPen,
  Route,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import type { RetrievedChunk, TraceStep, TraceStepKind, TutorTurn } from '@/agent/types'
import type { Text } from '@/domain/types'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'

const stepStyle: Record<TraceStepKind, { icon: LucideIcon; label: Text; tone: string }> = {
  observe: { icon: Eye, label: ui.stepObserve, tone: 'bg-nile-wash text-nile-ink' },
  diagnose: { icon: Stethoscope, label: ui.stepDiagnose, tone: 'bg-hibiscus-wash text-hibiscus' },
  update: { icon: TrendingUp, label: ui.stepUpdate, tone: 'bg-leaf-wash text-leaf-ink' },
  plan: { icon: Route, label: ui.stepPlan, tone: 'bg-mango-wash text-[#8a5a00]' },
  retrieve: { icon: BookOpen, label: ui.stepRetrieve, tone: 'bg-nile-wash text-nile-ink' },
  verify: { icon: ShieldCheck, label: ui.stepVerify, tone: 'bg-leaf-wash text-leaf-ink' },
}

const turnLabel: Record<TutorTurn['trigger'], Text> = {
  start: ui.turnStart,
  answer: ui.turnAnswer,
  activity: ui.turnActivity,
}

function Evidence({ item }: { item: RetrievedChunk }) {
  const { locale, t } = useLocale()
  const { chunk } = item
  return (
    <figure className="mt-2 rounded-xl border border-ink/10 bg-white/80 p-3 text-sm">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 font-bold">
        <span>{t(chunk.objective)}</span>
        <span className="text-xs font-semibold text-nile-ink">
          {t(formatText(ui.relevance, { score: Math.round(item.score * 100) }))}
        </span>
      </figcaption>
      <blockquote className="mt-1 leading-relaxed text-ink-soft">{t(chunk.text)}</blockquote>
      <p className="mt-1.5 text-xs text-ink-soft">
        {t(
          formatText(ui.source, {
            book: chunk.source.book,
            edition: chunk.source.edition,
            page: chunk.source.page,
          }),
        )}
        {locale === 'ar' ? '، ' : ', '}
        <em>{t(ui.demoExcerpt)}</em>
      </p>
    </figure>
  )
}

function Step({ step }: { step: TraceStep }) {
  const { t } = useLocale()
  const style = stepStyle[step.kind]
  const Icon = style.icon
  return (
    <li className="flex gap-3">
      <span
        className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full', style.tone)}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{t(style.label)}</p>
        <p className="text-base leading-relaxed">{t(step.summary)}</p>
        {step.evidence?.map((item) => (
          <Evidence key={item.chunk.id} item={item} />
        ))}
        {step.checks && step.checks.length > 0 && (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {step.checks.map((check) => (
              <li
                key={check.id}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
                  check.passed ? 'bg-leaf-wash text-leaf-ink' : 'bg-hibiscus-wash text-hibiscus',
                )}
              >
                {check.passed ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <X className="size-3.5" aria-hidden="true" />
                )}
                {t(check.label)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

/**
 * "Hodhod's notebook": the agent's reasoning trace for each turn, newest first. This is what
 * makes the autonomous loop visible to teachers, parents and reviewers.
 */
export function AgentNotebook({ turns }: { turns: TutorTurn[] }) {
  const { t } = useLocale()
  const [open, setOpen] = useState(true)
  const newestFirst = [...turns].reverse()

  return (
    <aside
      className="lined-page overflow-hidden rounded-[var(--radius-sheet)] border-2 border-ink/10"
      aria-labelledby="notebook-title"
    >
      <div className="flex items-center justify-between gap-3 border-b-2 border-ink/10 bg-sheet/70 px-5 py-3">
        <div className="flex items-center gap-2">
          <NotebookPen className="size-6 text-hibiscus" aria-hidden="true" />
          <h2 id="notebook-title" className="text-xl font-extrabold">
            {t(ui.notebookTitle)}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="notebook-body"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-bold whitespace-nowrap text-ink-soft hover:bg-paper"
        >
          {t(open ? ui.notebookHide : ui.notebookShow)}
          <ChevronDown
            className={cn('size-4 transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <div id="notebook-body" className="max-h-[70vh] overflow-y-auto ps-12 pe-5 py-4">
          <p className="text-sm text-ink-soft">{t(ui.notebookIntro)}</p>
          <ol className="mt-3 space-y-5">
            {newestFirst.map((turn, index) => (
              <li key={turn.id} className={cn(index === 0 && 'animate-pop')}>
                <p className="mb-2 text-xs font-bold text-hibiscus">{t(turnLabel[turn.trigger])}</p>
                <ol className={cn('space-y-3', index > 0 && 'opacity-70')}>
                  {turn.trace.map((step, stepIndex) => (
                    <Step key={`${turn.id}-${stepIndex}`} step={step} />
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </div>
      )}
    </aside>
  )
}
