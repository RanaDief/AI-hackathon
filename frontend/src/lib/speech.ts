import type { Locale } from '@/domain/types'

/**
 * Read-aloud through the browser's speech synthesis. Stands in for Azure Arabic TTS in the
 * demo; when no voice is available the Listen button simply does not appear.
 */
export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

const LANG: Record<Locale, string> = { ar: 'ar-EG', en: 'en-US' }

export function speak(text: string, locale: Locale, onEnd?: () => void): void {
  if (!isSpeechAvailable()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LANG[locale]
  utterance.rate = 0.9
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale))
  if (voice) utterance.voice = voice
  if (onEnd) {
    utterance.onend = onEnd
    utterance.onerror = onEnd
  }
  synth.speak(utterance)
}

export function stopSpeaking(): void {
  if (isSpeechAvailable()) window.speechSynthesis.cancel()
}
