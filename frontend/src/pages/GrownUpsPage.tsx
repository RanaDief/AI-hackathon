import { HeartHandshake, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'

import { PressButton } from '@/components/PressButton'
import { misconceptions } from '@/data/concepts'
import { lessons } from '@/data/lessons'
import type { Consent, MisconceptionId, Text } from '@/domain/types'
import { formatText } from '@/i18n/format'
import { useLocale } from '@/i18n/localeContext'
import { ui } from '@/i18n/strings'
import { cn } from '@/lib/cn'
import { useActiveStudent, useApp } from '@/store/appContext'

/** A simple "ask a grown-up" gate, common in children's apps. */
function GrownUpGate({ onPass }: { onPass: () => void }) {
  const { locale, t } = useLocale()
  const [{ a, b }] = useState(() => ({
    a: 6 + Math.floor(Math.random() * 4),
    b: 7 + Math.floor(Math.random() * 3),
  }))
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)
  const inputId = useId()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Accept Arabic-Indic digits too.
    const normalised = answer.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim()
    if (Number(normalised) === a * b) onPass()
    else setWrong(true)
  }

  return (
    <form onSubmit={submit} className="sheet mx-auto mt-6 max-w-md p-6 text-center sm:p-8">
      <span className="mx-auto grid size-16 place-items-center rounded-[1.4rem] bg-lavender text-brand-ink">
        <HeartHandshake className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-3 text-3xl font-extrabold">{t(ui.gateTitle)}</h1>
      <label htmlFor={inputId} className="mt-4 block text-xl font-bold">
        {t(formatText(ui.gateQuestion, { a, b }))}
      </label>
      <input
        id={inputId}
        inputMode="numeric"
        autoComplete="off"
        value={answer}
        onChange={(event) => {
          setAnswer(event.target.value)
          setWrong(false)
        }}
        aria-invalid={wrong}
        aria-describedby={wrong ? `${inputId}-error` : undefined}
        className="mt-3 h-14 w-40 rounded-2xl border-2 border-ink/10 bg-canvas text-center text-2xl font-bold focus:border-brand"
        lang={locale}
      />
      {wrong && (
        <p id={`${inputId}-error`} className="mt-2 text-base font-bold text-hibiscus">
          {t(ui.gateWrong)}
        </p>
      )}
      <PressButton type="submit" variant="dark" className="mt-5 w-40">
        {t(ui.gateSubmit)}
      </PressButton>
    </form>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
      <span className="text-lg">{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-full transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-ink',
          checked ? 'bg-brand' : 'bg-ink/20',
        )}
      >
        <span
          className={cn(
            'absolute top-1 size-6 rounded-full bg-white shadow transition-[inset-inline-start]',
            checked ? 'start-7' : 'start-1',
          )}
        />
      </span>
    </label>
  )
}

const consentRows: { key: keyof Consent; label: Text }[] = [
  { key: 'voice', label: ui.consentVoice },
  { key: 'saveProgress', label: ui.consentSave },
  { key: 'shareWithTeacher', label: ui.consentShare },
]

export function GrownUpsPage() {
  const { locale, t } = useLocale()
  const { state, dispatch } = useApp()
  const active = useActiveStudent()
  const [unlocked, setUnlocked] = useState(false)
  const [notice, setNotice] = useState<Text | null>(null)

  if (!unlocked) return <GrownUpGate onPass={() => setUnlocked(true)} />

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    dateStyle: 'medium',
  })
  const seen = active
    ? (Object.entries(active.state.misconceptions) as [MisconceptionId, number][]).filter(
        ([, n]) => n > 0,
      )
    : []

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] bg-lavender-deep p-6 sm:p-8">
        <span className="hero-ring -end-14 -top-14 size-44" aria-hidden="true" />
        <h1 className="relative text-4xl font-extrabold sm:text-5xl">{t(ui.grownUpsTitle)}</h1>
        <p className="relative mt-2 max-w-2xl text-xl">{t(ui.grownUpsIntro)}</p>
      </section>
      <p role="status" className="mt-3 min-h-7 text-lg font-bold text-leaf-ink">
        {notice && t(notice)}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
        <section className="sheet p-6" aria-labelledby="review">
          <h2 id="review" className="flex items-center gap-2 text-2xl font-extrabold">
            <span className="grid size-10 place-items-center rounded-xl bg-hibiscus-wash">
              <ShieldAlert className="size-5 text-hibiscus" aria-hidden="true" />
            </span>
            {t(ui.reviewTitle)}
          </h2>
          {state.reviews.length === 0 ? (
            <p className="mt-3 text-lg text-ink-soft">{t(ui.reviewEmpty)}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {state.reviews.map((review) => (
                <li key={review.id} className="rounded-[1.25rem] bg-canvas p-4">
                  <p className="text-sm text-ink-soft">
                    <time dateTime={review.createdAt}>
                      {dateFormat.format(new Date(review.createdAt))}
                    </time>
                    {lessons[review.lessonId] && <> | {t(lessons[review.lessonId].title)}</>}
                  </p>
                  <p className="mt-1 text-lg font-bold">{t(review.reason)}</p>
                  <p className="mt-1 text-base text-ink-soft">{t(review.detail)}</p>
                  {review.status === 'pending' ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <PressButton
                        variant="dark"
                        onClick={() =>
                          dispatch({
                            type: 'resolve-review',
                            reviewId: review.id,
                            status: 'approved',
                          })
                        }
                      >
                        {t(ui.reviewApprove)}
                      </PressButton>
                      <PressButton
                        variant="plain"
                        onClick={() =>
                          dispatch({
                            type: 'resolve-review',
                            reviewId: review.id,
                            status: 'hidden',
                          })
                        }
                      >
                        {t(ui.reviewHide)}
                      </PressButton>
                    </div>
                  ) : (
                    <p className="mt-3 inline-block rounded-full bg-sheet px-3 py-1 text-sm font-bold">
                      {t(review.status === 'approved' ? ui.reviewApproved : ui.reviewHidden)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="sheet p-6" aria-labelledby="consent">
            <h2 id="consent" className="text-2xl font-extrabold">
              {t(ui.consentTitle)}
            </h2>
            <div className="mt-3 divide-y divide-ink/10">
              {consentRows.map((row) => (
                <Toggle
                  key={row.key}
                  label={t(row.label)}
                  checked={state.consent[row.key]}
                  onChange={(value) =>
                    dispatch({ type: 'set-consent', consent: { [row.key]: value } })
                  }
                />
              ))}
            </div>
          </section>

          <section className="sheet p-6" aria-labelledby="data">
            {active ? (
              <>
                <h2 id="data" className="text-2xl font-extrabold">
                  {t(formatText(ui.dataTitle, { name: active.profile.nickname }))}
                </h2>
                <ul className="mt-3 list-disc space-y-1 ps-6 text-lg">
                  <li>{t(ui.dataNickname)}</li>
                  <li>{t(ui.dataMastery)}</li>
                  <li>{t(formatText(ui.dataAnswers, { count: active.state.events.length }))}</li>
                </ul>
                <h3 className="mt-5 text-lg font-extrabold">
                  {t(formatText(ui.misconceptionsTitle, { name: active.profile.nickname }))}
                </h3>
                {seen.length === 0 ? (
                  <p className="text-base text-ink-soft">{t(ui.misconceptionsEmpty)}</p>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {seen.map(([id, count]) => (
                      <li key={id} className="flex justify-between gap-3 text-base">
                        <span>{t(misconceptions[id].label)}</span>
                        <span className="font-bold tabular-nums">
                          {t(formatText(ui.timesSeen, { count }))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <PressButton
                  variant="plain"
                  className="mt-5 text-hibiscus"
                  onClick={() => {
                    dispatch({ type: 'delete-student-data', studentId: active.profile.id })
                    setNotice(ui.dataDeleted)
                  }}
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                  {t(formatText(ui.dataDelete, { name: active.profile.nickname }))}
                </PressButton>
              </>
            ) : (
              <p id="data" className="text-lg text-ink-soft">
                {t(ui.dataNoLearner)}
              </p>
            )}
          </section>

          <section className="sheet p-6" aria-labelledby="about">
            <h2 id="about" className="text-2xl font-extrabold">
              {t(ui.aboutDemoTitle)}
            </h2>
            <p className="mt-2 text-lg leading-relaxed">{t(ui.aboutDemoBody)}</p>
            <h3 className="mt-5 text-lg font-extrabold">{t(ui.resetTitle)}</h3>
            <p className="text-base text-ink-soft">{t(ui.resetBody)}</p>
            <PressButton
              variant="plain"
              className="mt-3"
              onClick={() => {
                dispatch({ type: 'reset' })
                setNotice(ui.resetDone)
              }}
            >
              <RotateCcw className="size-5" aria-hidden="true" />
              {t(ui.resetButton)}
            </PressButton>
          </section>
        </div>
      </div>
    </div>
  )
}
