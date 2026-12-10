import { ArrowLeft, Heart, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router'

import { Avatar } from '@/components/Avatar'
import { Mascot } from '@/components/Mascot'
import { students } from '@/data/students'
import type { Interest, Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useApp } from '@/store/appContext'

const interestText: Record<Interest, Text> = {
  football: ui.interestFootball,
  animals: ui.interestAnimals,
  food: ui.interestFood,
}

const cardTones = ['bg-lavender-deep', 'bg-butter', 'bg-mint-wash']

export function WelcomePage() {
  const { locale, t } = useLocale()
  const { state, dispatch } = useApp()
  const navigate = useNavigate()

  const choose = (studentId: string) => {
    dispatch({ type: 'select-student', studentId })
    navigate('/learn')
  }

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2.25rem] bg-lavender-deep px-6 py-8 sm:px-10 sm:py-12">
        <span className="hero-ring -start-16 -top-16 size-56" aria-hidden="true" />
        <span
          className="pointer-events-none absolute end-8 top-6 rotate-[-14deg] text-5xl font-extrabold text-white/40 select-none"
          aria-hidden="true"
        >
          ½ ✦ ٣+٤
        </span>
        <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-xl font-bold sm:text-2xl">{t(ui.welcomeKicker)}</p>
            <h1 className="mt-1 text-5xl leading-[1.3] font-extrabold sm:text-6xl">
              {t(ui.taglineLead)} <mark>{t(ui.appName)}</mark>
            </h1>
            <p className="mt-4 max-w-xl text-xl leading-relaxed">{t(ui.welcomeIntro)}</p>
            <a
              href="#who"
              className="mt-6 inline-flex min-h-14 items-center gap-3 rounded-[1.15rem] bg-night px-6 text-xl font-bold text-white shadow-[var(--shadow-lift)] hover:bg-ink"
            >
              {t(ui.welcomeCta)}
              <ArrowLeft className="size-5 ltr:rotate-180" aria-hidden="true" />
            </a>
          </div>
          <Mascot mood="cheer" className="animate-float mx-auto size-56 sm:size-72" />
        </div>
      </section>

      <section className="mt-10 scroll-mt-24" id="who" aria-labelledby="who-title">
        <h2 id="who-title" className="text-3xl font-extrabold">
          {t(ui.welcomeTitle)}
        </h2>
        <p className="mt-1 text-lg text-ink-soft">{t(ui.welcomeSubtitle)}</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-3">
          {students.map((student, index) => (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => choose(student.id)}
                aria-current={state.activeStudentId === student.id}
                className={cn(
                  'relative flex w-full flex-col items-start gap-3 overflow-hidden rounded-[1.75rem] p-5 text-start',
                  'transition-transform hover:-translate-y-1 active:translate-y-0',
                  'ring-brand ring-offset-2 ring-offset-canvas aria-[current=true]:ring-4',
                  cardTones[index % cardTones.length],
                )}
              >
                <Avatar
                  id={student.avatar}
                  toned={false}
                  className="size-20 bg-white/70 text-5xl"
                />
                <span className="text-3xl font-extrabold">{t(student.nickname)}</span>
                <span className="text-base font-semibold">{t(ui.grade4)}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-base">
                  <Heart className="size-4 fill-hibiscus text-hibiscus" aria-hidden="true" />
                  <span className="sr-only">{t(ui.loves)}</span>
                  {student.interests
                    .map((i) => t(interestText[i]))
                    .join(locale === 'ar' ? '، ' : ', ')}
                </span>
                <span
                  className="absolute end-5 bottom-5 grid size-11 place-items-center rounded-full bg-ink text-white"
                  aria-hidden="true"
                >
                  <ArrowLeft className="size-5 ltr:rotate-180" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-8 flex max-w-2xl items-start gap-2 rounded-2xl bg-sheet/70 p-4 text-base text-ink-soft">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden="true" />
          {t(ui.syntheticNote)}
        </p>
      </section>
    </div>
  )
}
