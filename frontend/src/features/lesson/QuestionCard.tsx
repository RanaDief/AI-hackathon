import { Check, X } from 'lucide-react'

import { SpeakButton } from '@/components/SpeakButton'
import { FractionView, ItemVisualView } from '@/components/visuals'
import type { AssessmentItem, Choice } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'

interface QuestionCardProps {
  item: AssessmentItem
  /** Set once the child has answered; the card then shows the result and locks. */
  answered?: { choiceId: string; correct: boolean }
  /** Omitted once answered: the card is then read-only. */
  onAnswer?: (choiceId: string) => void
}

function ChoiceContent({ choice }: { choice: Choice }) {
  const { t } = useLocale()
  return choice.content.kind === 'fraction' ? (
    <FractionView value={choice.content.value} className="text-4xl" />
  ) : (
    <span>{t(choice.content.text)}</span>
  )
}

export function QuestionCard({ item, answered, onAnswer }: QuestionCardProps) {
  const { t } = useLocale()
  const isFraction = item.choices.every((choice) => choice.content.kind === 'fraction')

  return (
    <section aria-labelledby={`q-${item.id}`}>
      <p className="inline-flex rounded-full bg-mango px-3.5 py-1 text-base font-bold">
        {t(item.role === 'diagnostic' ? ui.questionDiagnostic : ui.questionCheck)}
      </p>
      <h2 id={`q-${item.id}`} className="mt-1 text-2xl leading-snug font-extrabold sm:text-3xl">
        {t(item.prompt)}
      </h2>
      <SpeakButton text={item.prompt} className="mt-3" />

      {item.visual && (
        <div className="mt-5 flex justify-center">
          <ItemVisualView visual={item.visual} />
        </div>
      )}

      <fieldset className="mt-6">
        <legend className="sr-only">{t(ui.chooseAnswer)}</legend>
        <div className={cn('grid gap-3', isFraction ? 'grid-cols-3' : 'grid-cols-1')}>
          {item.choices.map((choice) => {
            const chosen = answered?.choiceId === choice.id
            const state = chosen ? (answered.correct ? 'right' : 'wrong') : 'idle'
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onAnswer?.(choice.id)}
                disabled={answered !== undefined}
                aria-pressed={chosen}
                className={cn(
                  'relative flex min-h-16 items-center justify-center gap-3 rounded-[1.25rem] border-2 px-4 py-3',
                  'text-xl font-bold transition-[transform,border-color,background-color] duration-100',
                  'enabled:active:scale-[0.98]',
                  isFraction ? 'min-h-28' : 'justify-start text-start',
                  state === 'idle' &&
                    'border-ink/10 bg-sheet enabled:hover:border-brand enabled:hover:bg-brand-wash/50',
                  state === 'idle' && answered && 'opacity-60',
                  state === 'right' && 'border-leaf bg-leaf-wash text-leaf-ink',
                  state === 'wrong' && 'border-hibiscus bg-hibiscus-wash text-hibiscus',
                )}
              >
                {state === 'right' && <Check className="size-7 shrink-0" aria-hidden="true" />}
                {state === 'wrong' && <X className="size-7 shrink-0" aria-hidden="true" />}
                <ChoiceContent choice={choice} />
                {chosen && <span className="sr-only">{t(ui.yourAnswer)}</span>}
              </button>
            )
          })}
        </div>
      </fieldset>
    </section>
  )
}
