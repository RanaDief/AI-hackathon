import { Languages, Star } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'

import { Avatar } from '@/components/Avatar'
import { Hodhod } from '@/components/Hodhod'
import { formatNumber } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useActiveStudent } from '@/store/appContext'

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex min-h-11 items-center rounded-full px-4 text-lg font-bold transition-colors',
    isActive ? 'bg-ink text-white' : 'text-ink hover:bg-ink/5',
  )

export function AppShell() {
  const { locale, setLocale, t } = useLocale()
  const active = useActiveStudent()

  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sheet focus:px-4 focus:py-2"
      >
        {t({ ar: 'انتقل إلى المحتوى', en: 'Skip to content' })}
      </a>
      <header className="sticky top-0 z-40 border-b-2 border-ink/10 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <Link to={active ? '/learn' : '/'} className="flex items-center gap-1 rounded-full pe-2">
            <Hodhod className="size-12" />
            <span className="text-2xl font-extrabold">{t(ui.appName)}</span>
          </Link>

          <nav
            aria-label={t({ ar: 'القائمة', en: 'Main' })}
            className="order-last flex w-full gap-1 sm:order-none sm:w-auto"
          >
            {active && (
              <>
                <NavLink to="/learn" end className={navClass}>
                  {t(ui.navLessons)}
                </NavLink>
                <NavLink to="/progress" className={navClass}>
                  {t(ui.navProgress)}
                </NavLink>
              </>
            )}
            <NavLink to="/grown-ups" className={navClass}>
              {t(ui.navGrownUps)}
            </NavLink>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
              aria-label={t(ui.switchLanguageLabel)}
              lang={locale === 'ar' ? 'en' : 'ar'}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink/15 bg-sheet px-3 font-bold hover:border-ink/40"
            >
              <Languages className="size-5" aria-hidden="true" />
              {t(ui.switchLanguage)}
            </button>
            {active && (
              <Link
                to="/"
                title={t(ui.switchLearner)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink/15 bg-sheet py-1 ps-1 pe-3 hover:border-ink/40"
              >
                <Avatar id={active.profile.avatar} className="size-9 text-xl" />
                <span className="font-bold">{t(active.profile.nickname)}</span>
                <span className="inline-flex items-center gap-0.5 text-base font-bold text-ink-soft">
                  <Star className="size-4 fill-mango text-mango-deep" aria-hidden="true" />
                  {formatNumber(active.state.stars, locale)}
                  <span className="sr-only">{t(ui.stars)}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}
