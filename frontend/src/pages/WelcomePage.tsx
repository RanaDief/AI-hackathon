import { Heart } from 'lucide-react'
import { useNavigate } from 'react-router'

import { Avatar } from '@/components/Avatar'
import { Hodhod } from '@/components/Hodhod'
import { students } from '@/data/students'
import type { Interest, Text } from '@/domain/types'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { useApp } from '@/store/appContext'

const interestText: Record<Interest, Text> = {
  football: ui.interestFootball,
  animals: ui.interestAnimals,
  food: ui.interestFood,
}

export function WelcomePage() {
  const { locale, t } = useLocale()
  const { state, dispatch } = useApp()
  const navigate = useNavigate()

  const choose = (studentId: string) => {
    dispatch({ type: 'select-student', studentId })
    navigate('/learn')
  }

  return (
    <div className="mx-auto max-w-4xl">
      <section className="flex flex-col items-center text-center">
        <Hodhod mood="cheer" className="size-44 sm:size-52" />
        <h1 className="mt-2 text-5xl font-extrabold sm:text-6xl">{t(ui.tagline)}</h1>
        <p className="mt-4 max-w-xl text-xl text-ink-soft">{t(ui.welcomeIntro)}</p>
      </section>

      <section className="mt-12" aria-labelledby="who">
        <h2 id="who" className="text-center text-3xl font-extrabold">
          {t(ui.welcomeTitle)}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {students.map((student) => (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => choose(student.id)}
                aria-current={state.activeStudentId === student.id}
                className="sheet flex w-full flex-col items-center gap-3 border-b-[6px] px-4 py-6 transition-transform hover:-translate-y-1 active:translate-y-0.5 aria-[current=true]:border-nile"
              >
                <Avatar id={student.avatar} className="size-24 text-6xl" />
                <span className="text-3xl font-extrabold">{t(student.nickname)}</span>
                <span className="inline-flex items-center gap-1.5 text-base text-ink-soft">
                  <Heart className="size-4 fill-hibiscus text-hibiscus" aria-hidden="true" />
                  <span className="sr-only">{t(ui.loves)}</span>
                  {student.interests
                    .map((i) => t(interestText[i]))
                    .join(locale === 'ar' ? '، ' : ', ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-xl text-center text-base text-ink-soft">
          {t(ui.syntheticNote)}
        </p>
      </section>
    </div>
  )
}
