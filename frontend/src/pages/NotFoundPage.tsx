import { Mascot } from '@/components/Mascot'
import { PressLink } from '@/components/PressButton'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'

export function NotFoundPage() {
  const { t } = useLocale()
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <Mascot mood="thinking" className="size-36" />
      <h1 className="mt-4 text-4xl font-extrabold">{t(ui.notFoundTitle)}</h1>
      <p className="mt-2 text-xl text-ink-soft">{t(ui.notFoundBody)}</p>
      <PressLink to="/" className="mt-6">
        {t(ui.goHome)}
      </PressLink>
    </div>
  )
}
