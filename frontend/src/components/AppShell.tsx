import { BookOpen, ChartColumn, HeartHandshake, House, Languages, Star } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'

import { Avatar } from '@/components/Avatar'
import { Mascot } from '@/components/Mascot'
import type { Text } from '@/domain/types'
import { formatNumber } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useActiveStudent } from '@/store/appContext'

interface NavItem {
  to: string
  label: Text
  icon: typeof House
  end?: boolean
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.25rem] px-2 text-xs font-bold transition-colors',
    'lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-lg',
    isActive ? 'bg-orchid text-ink' : 'text-white/70 hover:bg-white/10 hover:text-white',
  )

/**
 * Website layout: a dark sidebar on the reading-start side on wide screens; on phones the same
 * pieces become a slim top bar and a floating bottom navigation, as in the mobile template.
 */
export function AppShell() {
  const { locale, setLocale, t } = useLocale()
  const active = useActiveStudent()

  const items: NavItem[] = active
    ? [
        { to: '/learn', label: ui.navLessons, icon: BookOpen, end: true },
        { to: '/progress', label: ui.navProgress, icon: ChartColumn },
        { to: '/grown-ups', label: ui.navGrownUps, icon: HeartHandshake },
      ]
    : [
        { to: '/', label: ui.navStart, icon: House, end: true },
        { to: '/grown-ups', label: ui.navGrownUps, icon: HeartHandshake },
      ]

  return (
    <div className="min-h-full lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sheet focus:px-4 focus:py-2"
      >
        {t({ ar: 'انتقل إلى المحتوى', en: 'Skip to content' })}
      </a>

      <header className="sticky top-0 z-40 bg-canvas/95 lg:h-dvh lg:bg-transparent lg:p-4">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:rounded-[2rem] lg:bg-ink lg:p-5 lg:text-white lg:shadow-[var(--shadow-lift)]">
          <Link
            to={active ? '/learn' : '/'}
            className="flex items-center gap-2 rounded-2xl pe-2 lg:rounded-[1.5rem] lg:bg-white/5 lg:p-3"
          >
            <span className="grid size-12 place-items-center overflow-hidden rounded-full bg-lavender lg:size-14">
              <Mascot className="mt-3 size-14 lg:size-16" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-2xl font-extrabold max-[380px]:sr-only">{t(ui.appName)}</span>
              <span className="hidden text-sm text-white/60 lg:block">{t(ui.appSubtitle)}</span>
            </span>
          </Link>

          <nav
            aria-label={t({ ar: 'القائمة', en: 'Main' })}
            className="fixed inset-x-3 bottom-3 z-40 flex gap-1 rounded-[1.75rem] bg-ink p-1.5 shadow-[var(--shadow-lift)] lg:static lg:mt-8 lg:flex-col lg:gap-1.5 lg:bg-transparent lg:p-0 lg:shadow-none"
          >
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                <item.icon className="size-6 lg:size-5" aria-hidden="true" />
                {t(item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-2 lg:ms-0 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-2.5">
            {active && (
              <Link
                to="/"
                title={t(ui.switchLearner)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sheet py-1 ps-1 pe-3 shadow-[var(--shadow-card)] hover:bg-brand-wash lg:rounded-[1.25rem] lg:bg-white/10 lg:p-2.5 lg:shadow-none lg:hover:bg-white/15"
              >
                <Avatar
                  id={active.profile.avatar}
                  className="size-9 text-xl lg:size-11 lg:text-2xl"
                />
                <span className="flex flex-col leading-tight">
                  <span className="font-bold">{t(active.profile.nickname)}</span>
                  <span className="hidden text-sm text-white/60 lg:block">
                    {t(ui.switchLearner)}
                  </span>
                </span>
                <span className="ms-auto inline-flex items-center gap-1 rounded-full bg-mango-wash px-2 text-base font-bold text-mango-ink lg:bg-mango lg:text-ink">
                  <Star className="size-4 fill-mango-deep text-mango-deep" aria-hidden="true" />
                  {formatNumber(active.state.stars, locale)}
                  <span className="sr-only">{t(ui.stars)}</span>
                </span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
              aria-label={t(ui.switchLanguageLabel)}
              lang={locale === 'ar' ? 'en' : 'ar'}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-sheet px-3 font-bold shadow-[var(--shadow-card)] hover:bg-brand-wash lg:rounded-[1.25rem] lg:bg-white/10 lg:shadow-none lg:hover:bg-white/15"
            >
              <Languages className="size-5" aria-hidden="true" />
              <span className="hidden sm:inline">{t(ui.switchLanguage)}</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-6xl px-4 pt-4 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12"
      >
        <Outlet />
      </main>
      <ScrollRestoration getKey={(location) => location.pathname} />
    </div>
  )
}
