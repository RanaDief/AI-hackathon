import { Check, Sparkles } from 'lucide-react'

import { PressButton } from '@/components/PressButton'
import type { Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'

export type ActivityStatus =
  { kind: 'idle' } | { kind: 'hint'; text: Text } | { kind: 'success'; text: Text }

interface ActivityFeedbackProps {
  status: ActivityStatus
  /** Shown while the activity is not solved yet. Omit for activities that check themselves. */
  onCheck?: () => void
  onDone: () => void
}

/** The hint / success line and the main action shared by every activity. */
export function ActivityFeedback({ status, onCheck, onDone }: ActivityFeedbackProps) {
  const { t } = useLocale()
  return (
    <div className="mt-6 flex flex-col items-center gap-4">
      <p
        aria-live="polite"
        className={cn(
          'min-h-8 max-w-prose text-center text-lg font-semibold',
          status.kind === 'hint' && 'text-hibiscus',
          status.kind === 'success' && 'text-leaf-ink',
        )}
      >
        {status.kind === 'success' && (
          <Sparkles className="me-1 inline size-5" aria-hidden="true" />
        )}
        {status.kind !== 'idle' && t(status.text)}
      </p>
      {status.kind === 'success' ? (
        <PressButton variant="primary" size="lg" onClick={onDone} className="animate-pop">
          <Check className="size-6" aria-hidden="true" />
          {t(ui.done)}
        </PressButton>
      ) : (
        onCheck && (
          <PressButton variant="dark" size="lg" onClick={onCheck}>
            {t(ui.checkMyWork)}
          </PressButton>
        )
      )}
    </div>
  )
}
