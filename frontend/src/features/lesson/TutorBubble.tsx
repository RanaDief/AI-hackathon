import { Mascot, type MascotMood } from '@/components/Mascot'
import { SpeakButton } from '@/components/SpeakButton'
import type { Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'

/** Fahemny's coach card: the tutor's voice in every lesson. */
export function TutorBubble({ message, mood }: { message: Text; mood: MascotMood }) {
  const { t } = useLocale()
  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-[1.75rem] p-4 sm:p-5',
        mood === 'thinking'
          ? 'bg-brand-wash ring-1 ring-lavender'
          : 'bg-sheet shadow-[var(--shadow-card)]',
      )}
      aria-live="polite"
    >
      <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-lavender sm:size-24">
        <Mascot mood={mood} className="mt-4 size-24 sm:size-28" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-extrabold text-brand-ink">{t(ui.tutorSays)}</p>
        <p key={t(message)} className="animate-pop mt-0.5 text-xl leading-relaxed font-semibold">
          {t(message)}
        </p>
        <SpeakButton text={message} className="mt-3" />
      </div>
    </div>
  )
}
