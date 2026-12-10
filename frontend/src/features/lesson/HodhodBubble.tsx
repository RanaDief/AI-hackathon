import { Hodhod, type HodhodMood } from '@/components/Hodhod'
import { SpeakButton } from '@/components/SpeakButton'
import type { Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'

/** Hodhod with a speech bubble: the tutor's voice in every lesson. */
export function HodhodBubble({ message, mood }: { message: Text; mood: HodhodMood }) {
  const { t } = useLocale()
  return (
    <div className="flex items-end gap-3">
      <Hodhod mood={mood} className="size-24 sm:size-28" />
      <div
        className="relative mb-6 flex-1 rounded-3xl rounded-es-md border-2 border-ink/15 bg-sheet px-5 py-4"
        aria-live="polite"
      >
        <p className="sr-only">{t(ui.hodhodSays)}</p>
        <p key={t(message)} className="animate-pop text-xl leading-relaxed font-semibold">
          {t(message)}
        </p>
        <SpeakButton text={message} className="mt-3" />
      </div>
    </div>
  )
}
