import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { isSpeechAvailable, speak, stopSpeaking } from '@/lib/speech'
import { useApp } from '@/store/appContext'

/** Reads the given text aloud. Hidden when speech is unavailable or voice consent is off. */
export function SpeakButton({ text, className }: { text: Text; className?: string }) {
  const { locale, t } = useLocale()
  const { state } = useApp()
  const [speaking, setSpeaking] = useState(false)

  // Stop reading when the text changes or the button leaves the screen.
  useEffect(() => stopSpeaking, [text])

  if (!state.consent.voice || !isSpeechAvailable()) return null

  const toggle = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    speak(t(text), locale, () => setSpeaking(false))
  }

  const Icon = speaking ? Square : Volume2
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-nile/40 bg-nile-wash px-3.5',
        'text-base font-bold text-nile-ink hover:border-nile',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
      {t(speaking ? ui.stopListening : ui.listen)}
    </button>
  )
}
